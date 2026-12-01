// The autoloader's static loader map (src/autoloader.js) lists every element module and nothing else.
// Regenerate it with `pnpm --filter @focsd-dev/components generate:autoloader`.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const src = new URL('../src/', import.meta.url);
const autoloader = readFileSync(new URL('autoloader.js', src), 'utf8');
const manifest = JSON.parse(readFileSync(new URL('../custom-elements.json', import.meta.url), 'utf8'));

/** Each map row: `'focsd-x': () => import('./focsd-x.js'),`. */
const ROW = /^ {2}'(focsd-[a-z-]+)': \(\) => import\('\.\/([a-z-]+\.js)'\),$/gm;
const rows = [...autoloader.matchAll(ROW)].map(([, tag = '', file = '']) => ({ tag, file }));

/** Every custom element in the package manifest. */
const manifestTags = [
  ...new Set(manifest.modules.flatMap((m) => m.declarations ?? []).flatMap((d) => (d.customElement && d.tagName ? [d.tagName] : []))),
].toSorted();

const DEFINE = /^defineElement\('(focsd-[a-z-]+)', \w+\);$/m;

/** src/focsd-*.js files that define their own tag (element modules), and the rest (grouped bundles). */
const files = readdirSync(src).filter((f) => /^focsd-.*\.js$/.test(f));
const elementFiles = files.filter((f) => readFileSync(new URL(f, src), 'utf8').match(DEFINE)?.[1] === f.replace(/\.js$/, ''));

describe('autoloader map', () => {
  it('is a static map with one row per tag, each importing its own module', () => {
    expect(rows.length).toBeGreaterThan(100);
    expect(rows.filter(({ tag, file }) => file !== `${tag}.js`)).toEqual([]);
    expect(new Set(rows.map(({ tag }) => tag)).size).toBe(rows.length);
    expect(autoloader).not.toMatch(/import\(`/);
  });

  it('lists every element module and nothing extra (run generate:autoloader when this fails)', () => {
    expect(rows.map(({ file }) => file).toSorted()).toEqual(elementFiles.toSorted());
  });

  it('covers every element in the manifest', () => {
    expect(rows.map(({ tag }) => tag).toSorted()).toEqual(manifestTags);
  });

  it('imports only modules that exist', () => {
    expect(rows.filter(({ file }) => !existsSync(new URL(file, src)))).toEqual([]);
  });

  it('leaves out the grouped bundles, which define nothing themselves', () => {
    const bundles = files.filter((f) => !elementFiles.includes(f));

    expect(bundles.length).toBeGreaterThan(0);
    expect(rows.filter(({ file }) => bundles.includes(file))).toEqual([]);
  });
});
