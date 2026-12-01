import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { INLINE_ICONS, TABLER_NAMES, generateTablerPaths, svgToPath, tablerPath } from '../scripts/build-icons.mjs';

describe('Tabler default icons', () => {
  it('joins every <path> and drops the transparent bounding box', () => {
    const source = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M18 6l-12 12" />
      <path d="M6 6l12 12" />
    </svg>`;

    expect(svgToPath(source)).toBe('M18 6l-12 12M6 6l12 12');
  });

  it('makes a leading relative moveto absolute and drops spaces the syntax does not need', () => {
    expect(svgToPath('<svg><path d="m6 9 6 6 6 -6" /></svg>')).toBe('M6 9l6 6 6-6');
    expect(svgToPath('<svg><path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" /></svg>')).toBe('M3 12a9 9 0 1 0 18 0a9 9 0 0 0-18 0');
  });

  it('rejects elements other than <path>, unknown names and brand logos', () => {
    expect(() => svgToPath('<svg><circle cx="12" cy="12" r="9" /></svg>')).toThrow(/unsupported Tabler element <circle>/);
    expect(() => tablerPath('no-such-icon')).toThrow(/no outline icon "no-such-icon"/);
    expect(() => tablerPath('brand-github')).toThrow(/brand logo/);
  });

  it('covers every system icon name', () => {
    const paths = generateTablerPaths();
    expect(Object.keys(paths).toSorted()).toEqual(Object.keys(TABLER_NAMES).toSorted());
    expect(paths.x).toBe('M18 6l-12 12M6 6l12 12');
  });

  it('the committed file matches the installed Tabler version and keeps its license notice', () => {
    const committed = readFileSync(new URL('../src/internal/tabler-paths.js', import.meta.url), 'utf8');
    const paths = generateTablerPaths();

    for (const [name, d] of Object.entries(paths)) expect(committed).toContain(`${JSON.stringify(name)}: ${JSON.stringify(d)}`);
    expect(committed).toContain('MIT License');
    expect(committed).toContain('Paweł Kuna');
  });

  it('every inline copy matches the Tabler icon it names', () => {
    for (const [file, icons] of Object.entries(INLINE_ICONS)) {
      const source = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');

      for (const name of Object.values(icons)) {
        const d = tablerPath(name);
        expect(source.includes(`'${d}'`) || source.includes(`"${d}"`), `${file}: ${name}`).toBe(true);
      }

      expect(source, file).toContain('LICENSE-tabler.txt');
    }
  });

  it('is the default library', async () => {
    const { iconPaths } = await import('../src/internal/icons.js');
    expect(iconPaths).toEqual(generateTablerPaths());
  });
});
