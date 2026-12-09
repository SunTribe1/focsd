import { appendFileSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { parse } from 'yaml';
import { expectAxeClean } from './fixtures/axe.js';
import { expect, test } from './fixtures/test.js';

// Phase 2: A2UI's renderer conformance suite against @focsd-dev/a2ui, in real browsers.
//
// The YAML is A2UI's own, vendored unchanged at a pinned commit (packages/a2ui/conformance/SOURCE;
// bump it with `pnpm --filter @focsd-dev/a2ui sync:conformance <sha>`). The page side
// (src/a2ui-conformance/harness.js) is a port of A2UI's Lit harness; accessibility expectations
// are checked here from the browser's accessibility tree, and axe runs for real.
//
// Scope: the v1.0 suites. A2UI's v0.9 adapter suite and v0.9.1 e2e scenarios are not vendored,
// because the Focsd catalog implements the v1.0 basic catalog only.

const ROOT = new URL('../../../packages/a2ui/conformance/', import.meta.url);
const load = (path) => parse(readFileSync(new URL(path, ROOT), 'utf8'));

const SUITES = {
  adapter: load('core/adapter_conformance.yaml'),
  accessibility: load('core/accessibility.yaml'),
  markdown: load('adapter/markdown_subset.yaml'),
  e2e: readdirSync(new URL('e2e/', ROOT))
    .filter((file) => file.endsWith('.yaml'))
    .flatMap((file) => load(`e2e/${file}`).map((scenario) => ({ ...scenario, file }))),
};

/**
 * Reasoned skips, keyed "<case>" or "<case>/<key>", as in A2UI's harness. Every entry must match
 * a case, so a skip cannot outlive the reason for it. Empty: Focsd passes every v1.0 case.
 * @type {Record<string, string>}
 */
const UNSUPPORTED = {};
const matchedSkips = new Set();

function skipReason(caseName, steps = []) {
  const keys = [
    caseName,
    ...steps.flatMap((step) =>
      [step.op, ...Object.keys(step), ...Object.keys(step.assertions ?? {})].flatMap((k) => (k ? [`${caseName}/${k}`] : [])),
    ),
  ];

  const hit = keys.find((key) => Object.hasOwn(UNSUPPORTED, key));

  if (hit) matchedSkips.add(hit);

  return hit ? UNSUPPORTED[hit] : undefined;
}

// Keys this harness understands. A new expectation after a suite bump fails loudly instead of
// being silently ignored.
const KNOWN_STEP_KEYS = new Set([
  'description',
  'op',
  'messages',
  'targetNode',
  'inputValue',
  'userActivation',
  'expectViewTree',
  'expectAccessibilityTree',
  'expectDataModel',
  'expectActions',
  'expectErrors',
  'expectOutbound',
  'expectSameViewIdentity',
  'expectNewViewIdentity',
  'expectDisposedNodes',
  'expectSurfaceRemoved',
  'expectThemeAbsent',
  'expectActiveSubscriptions',
]);

const KNOWN_A11Y_NODE_KEYS = new Set(['label', 'description', 'live', 'hidden', 'role', 'checked']);
const MARKDOWN_KINDS = new Set(['emphasis', 'strong', 'heading', 'list_item', 'code', 'image', 'link', 'html']);

/** Optional run manifest, in A2UI's format (one JSON line per case). */
function record(suite, name, status, reason) {
  const dir = process.env.A2UI_CONFORMANCE_MANIFEST_DIR;

  if (!dir) return;
  const outcome = { harness: 'focsd', suite, case: name, status };

  if (reason) outcome.reason = reason;

  mkdirSync(dir, { recursive: true });
  appendFileSync(join(dir, `focsd-${process.pid}.jsonl`), `${JSON.stringify(outcome)}\n`);
}

const open = async (page) => {
  await page.goto('/a2ui-conformance.html');
  await page.waitForFunction(() => window.conformance);
};

/** Roles of controls whose accessible name and description the suite checks. */
const CONTROL_ROLES = new Set([
  'button',
  'textbox',
  'checkbox',
  'radiogroup',
  'radio',
  'slider',
  'combobox',
  'spinbutton',
  'switch',
  'tablist',
  'listbox',
]);

/** The first control role inside a component, from the accessibility tree. */
async function controlRole(host) {
  const snapshot = await host.ariaSnapshot();

  for (const line of snapshot.split('\n')) {
    const role = /^\s*- ([a-z]+)/.exec(line)?.[1];

    if (role && CONTROL_ROLES.has(role)) return role;
  }

  return undefined;
}

/**
 * One `accessibilityTree` entry. Names, descriptions and states come from the browser's
 * accessibility tree; `live` and `hidden` are the attributes A2UI plumbs onto the component host.
 * A component with no control (Text) is checked the way A2UI's harness does: by the ARIA
 * attribute it carries, since the name of a non-interactive element is not exposed.
 */
async function expectAccessibilityNode(page, componentId, expected) {
  for (const key of Object.keys(expected)) expect(KNOWN_A11Y_NODE_KEYS, `unknown accessibility key "${key}"`).toContain(key);
  const host = page.locator(`[data-a2ui-id="${componentId}"]`).first();
  await expect(host, `component "${componentId}" is rendered`).toBeAttached();
  await expectHostAttributes(host, componentId, expected);

  const { label, description, checked } = expected;

  if (label === undefined && description === undefined && checked === undefined && expected.role === undefined) return;
  const role = await controlRole(host);

  if (expected.role !== undefined) expect(role, `${componentId} role`).toBe(expected.role);
  await (role
    ? expectControl(host.getByRole(role, { includeHidden: true }).first(), componentId, expected)
    : expectOwnAria(page, componentId, expected));
}

/** `hidden` and `live`: the attributes A2UI plumbs onto the component host. */
async function expectHostAttributes(host, componentId, { hidden, live }) {
  if (hidden !== undefined) await expect(host, `${componentId} aria-hidden`).toHaveAttribute('aria-hidden', String(hidden));

  if (live !== undefined) await expect(host, `${componentId} aria-live`).toHaveAttribute('aria-live', live);
}

/** A control's name, description and checked state, from the browser's accessibility tree. */
async function expectControl(control, componentId, { label, description, checked }) {
  if (label !== undefined) await expect(control, `${componentId} accessible name`).toHaveAccessibleName(label);

  if (description !== undefined) await expect(control, `${componentId} accessible description`).toHaveAccessibleDescription(description);

  if (checked !== undefined) await (checked ? expect(control).toBeChecked() : expect(control).not.toBeChecked());
}

/** A component with no control: the ARIA attributes it carries itself. */
async function expectOwnAria(page, componentId, { label, description }) {
  const own = (attribute) => page.evaluate(([id, attr]) => window.conformance.ownAttribute(id, attr), [componentId, attribute]);

  if (label !== undefined) expect(await own('aria-label'), `${componentId} aria-label`).toBe(label);

  if (description !== undefined) expect(await own('aria-description'), `${componentId} aria-description`).toBe(description);
}

async function expectAxeRules(page, rules) {
  if (!rules) return;
  const results = await new AxeBuilder({ page }).include('#surfaces').withRules(rules).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

/** Run a case body, recording the outcome; a reasoned skip is recorded and skipped. */
async function runCase(suite, name, steps, body) {
  const reason = skipReason(name, steps);

  if (reason) {
    record(suite, name, 'skipped', reason);
    test.skip(true, reason);
  }

  try {
    await body();
    record(suite, name, 'passed');
  } catch (error) {
    record(suite, name, 'failed', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

test.describe('A2UI conformance: adapter (core/adapter_conformance.yaml)', () => {
  for (const testCase of SUITES.adapter) {
    test(testCase.name, async ({ page }) => {
      await runCase('core/adapter_conformance.yaml', testCase.name, testCase.steps, async () => {
        await open(page);
        await page.evaluate((spec) => window.conformance.start(spec), {
          protocolVersion: testCase.protocolVersion,
          strictMode: testCase.strictMode,
          catalogs: testCase.catalogs,
        });

        for (const [index, step] of testCase.steps.entries()) {
          for (const key of Object.keys(step)) expect(KNOWN_STEP_KEYS, `step ${index}: unknown key "${key}"`).toContain(key);

          await test.step(`step ${index}: ${step.op}${step.targetNode ? ` ${step.targetNode}` : ''}`, async () => {
            await page.evaluate((s) => window.conformance.runStep(s), step);

            for (const [id, expected] of Object.entries(step.expectAccessibilityTree ?? {}))
              await expectAccessibilityNode(page, id, expected);
          });
        }
      });
    });
  }
});

test.describe('A2UI conformance: accessibility (core/accessibility.yaml)', () => {
  for (const testCase of SUITES.accessibility) {
    const steps = testCase.steps ?? [{ messages: testCase.messages ?? [], assertions: testCase.assertions ?? {} }];

    test(testCase.name, async ({ page }) => {
      await runCase('core/accessibility.yaml', testCase.name, steps, async () => {
        await open(page);
        await page.evaluate((spec) => window.conformance.start(spec), { protocolVersion: testCase.protocolVersion });

        for (const [index, step] of steps.entries()) {
          await test.step(`step ${index}`, async () => {
            await page.evaluate((messages) => window.conformance.processAccessibilityMessages(messages), step.messages);

            for (const [id, expected] of Object.entries(step.assertions.accessibilityTree ?? {}))
              await expectAccessibilityNode(page, id, expected);
            await expectAxeRules(page, step.assertions.axeCore);
            // Beyond the suite: the whole surface passes Focsd's WCAG 2.2 AA axe run too.
            await expectAxeClean(page);
          });
        }
      });
    });
  }
});

test.describe('A2UI conformance: Markdown subset (adapter/markdown_subset.yaml)', () => {
  for (const testCase of SUITES.markdown) {
    test(testCase.name, async ({ page }) => {
      await runCase('adapter/markdown_subset.yaml', testCase.name, [], async () => {
        await open(page);
        const result = await page.evaluate((markdown) => window.conformance.renderMarkdown(markdown), testCase.markdown);
        expect(result.visibleText).toBe(testCase.expectVisibleText);

        for (const kind of [...testCase.expectPresent, ...testCase.expectAbsent])
          expect(MARKDOWN_KINDS, `unknown kind "${kind}"`).toContain(kind);

        for (const kind of testCase.expectPresent) expect(result.present[kind], `${kind} is rendered`).toBe(true);

        for (const kind of testCase.expectAbsent) expect(result.present[kind], `${kind} is not rendered`).toBe(false);
      });
    });
  }
});

test.describe('A2UI conformance: e2e scenarios (e2e/*.yaml)', () => {
  for (const scenario of SUITES.e2e) {
    test(`${scenario.file} › ${scenario.name}`, async ({ page }) => {
      await runCase(`e2e/${scenario.file}`, scenario.name, [], async () => {
        await open(page);
        expect(await page.evaluate((s) => window.conformance.runScenario(s), scenario), 'turns checked').toBe(scenario.turns.length);
      });
    });
  }
});

test('every reasoned skip still matches a case', () => {
  for (const testCase of SUITES.adapter) skipReason(testCase.name, testCase.steps);

  for (const testCase of SUITES.accessibility) skipReason(testCase.name, testCase.steps ?? [{ assertions: testCase.assertions ?? {} }]);

  for (const name of [...SUITES.markdown, ...SUITES.e2e].map((c) => c.name)) skipReason(name);
  expect(Object.keys(UNSUPPORTED).filter((key) => !matchedSkips.has(key))).toEqual([]);
});
