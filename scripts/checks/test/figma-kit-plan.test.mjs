import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';
import { COMPONENTS, variablesUsed } from '../../../tools/figma-kit/components/index.mjs';
import { commandTable, figmaValue, planVariables, pluginMenu } from '../../../tools/figma-kit/plan.mjs';

const color = (hex, components) => ({ $type: 'color', $value: { colorSpace: 'srgb', components, alpha: 1, hex } });
const px = (value) => ({ $type: 'dimension', $value: { value, unit: 'px' } });

const files = {
  'theme.light.tokens.json': { color: { ink: color('#000000', [0, 0, 0]) }, dimension: { 'focus-width': px(2) } },
  'theme.dark.tokens.json': { color: { ink: color('#ffffff', [1, 1, 1]) }, dimension: { 'focus-width': px(2) } },
  'density.default.tokens.json': { dimension: { 'control-height': px(36) } },
  'density.compact.tokens.json': { dimension: { 'control-height': px(28) } },
  'base.tokens.json': {
    fontFamily: { 'font-sans': { $type: 'fontFamily', $value: 'Atkinson Hyperlegible Next' } },
    duration: { 'duration-quick': { $type: 'duration', $value: { value: 0.12, unit: 's' } } },
    number: { 'weight-bold': { $type: 'number', $value: 700 } },
  },
  'notes.json': { anything: {} },
};

describe('figma-kit plan', () => {
  it('converts each token type to the value Figma takes', () => {
    assert.deepEqual(figmaValue(color('#ffffff', [1, 1, 1])), { r: 1, g: 1, b: 1, a: 1 });
    assert.equal(figmaValue(px(36)), 36);
    assert.equal(figmaValue({ $type: 'number', $value: 700 }), 700);
    assert.throws(() => figmaValue({ $type: 'shadow', $value: {} }), /Unsupported/);
  });

  it('groups files into collections with modes in a fixed order, skipping modes with no file', () => {
    const plan = planVariables(files);

    assert.deepEqual(
      plan.map((c) => [c.name, c.modes]),
      [
        ['Theme', ['light', 'dark']],
        ['Density', ['default', 'compact']],
        ['Base', ['base']],
      ],
    );
  });

  it('gives every variable a type, a CSS code syntax and a value per mode', () => {
    const theme = planVariables(files)[0];
    const ink = theme.variables.find((v) => v.name === 'color/ink');

    assert.deepEqual(ink, {
      name: 'color/ink',
      type: 'COLOR',
      codeSyntax: 'var(--focsd-ink)',
      values: { light: { r: 0, g: 0, b: 0, a: 1 }, dark: { r: 1, g: 1, b: 1, a: 1 } },
    });
    const base = planVariables(files)[2];

    assert.deepEqual(
      base.variables.map((v) => [v.name, v.type]),
      [
        ['fontFamily/font-sans', 'STRING'],
        ['duration/duration-quick', 'FLOAT'],
        ['number/weight-bold', 'FLOAT'],
      ],
    );
  });

  it('fails when a token is missing from one mode', () => {
    const broken = { ...files, 'theme.dark.tokens.json': { color: { ink: color('#ffffff', [1, 1, 1]) } } };

    assert.throws(() => planVariables(broken), /focus-width has no value in every mode/);
  });
});

describe('figma-kit commands', () => {
  it('has a sync command and a switch command for every mode of a multi-mode collection', () => {
    const table = commandTable();

    assert.deepEqual(table.sync, { kind: 'sync' });
    assert.deepEqual(table['Theme:dark'], { kind: 'switch', collection: 'Theme', mode: 'dark' });
    assert.deepEqual(table['Density:compact'], { kind: 'switch', collection: 'Density', mode: 'compact' });
    assert.equal(table['Base:base'], undefined);
    assert.deepEqual(table.components, { kind: 'components' });
    assert.equal(Object.keys(table).length, 8);
  });

  it('keeps manifest.json menu in step with the commands', () => {
    const manifest = JSON.parse(readFileSync(new URL('../../../tools/figma-kit/manifest.json', import.meta.url), 'utf8'));
    const commands = new Set(Object.keys(commandTable()));

    assert.deepEqual(manifest.menu, pluginMenu());
    assert.deepEqual(new Set(manifest.menu.flatMap((item) => (item.command ? [item.command] : []))), commands);
  });
});

describe('figma-kit components', () => {
  const tokensDir = new URL('../../../packages/tokens/dist/figma/', import.meta.url);

  const tokenFiles = Object.fromEntries(
    readdirSync(tokensDir).map((file) => [file, JSON.parse(readFileSync(new URL(file, tokensDir), 'utf8'))]),
  );

  const known = new Set(planVariables(tokenFiles).flatMap((c) => c.variables.map((v) => v.name)));

  it('binds only variables the plan creates', () => {
    for (const component of COMPONENTS)
      for (const variant of component.variants) {
        const unknown = variablesUsed(variant.tree).filter((name) => !known.has(name));

        assert.deepEqual(unknown, [], `${component.name} ${JSON.stringify(variant.props)}`);
      }
  });

  it('has one variant per combination of its properties, each named once', () => {
    for (const component of COMPONENTS) {
      const expected = Object.values(component.properties).reduce((count, values) => count * values.length, 1);
      const names = new Set(component.variants.map((v) => JSON.stringify(v.props)));

      assert.equal(component.variants.length, expected, component.name);
      assert.equal(names.size, expected, component.name);
    }
  });

  it('uses only components drawn earlier as instances', () => {
    const instances = (node) => [...(node.type === 'instance' ? [node.component] : []), ...(node.children ?? []).flatMap(instances)];

    for (const [index, component] of COMPONENTS.entries()) {
      const earlier = new Set(COMPONENTS.slice(0, index).map((c) => c.name));
      const used = component.variants.flatMap((variant) => instances(variant.tree));

      assert.deepEqual(
        used.filter((name) => !earlier.has(name)),
        [],
        component.name,
      );
    }
  });

  it('labels every property value on the sheet', () => {
    for (const component of COMPONENTS.filter((c) => c.guide))
      for (const [property, values] of Object.entries(component.properties))
        assert.deepEqual(Object.keys(component.guide[property] ?? {}), values, `${component.name} ${property}`);
  });
});
