import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CliError } from '../src/errors.js';
import { elements } from '../src/resolve.js';
import {
  RULES,
  attr,
  blankComments,
  collectFiles,
  enabledRules,
  formatReport,
  ignored,
  isClickHandler,
  openTags,
  readAttrs,
  scanText,
  validate,
} from '../src/validate.js';

const templates = fileURLToPath(new URL('../templates/', import.meta.url));
const shipped = new Set(elements(JSON.parse(readFileSync(join(templates, 'custom-elements.json'), 'utf8'))).map((e) => e.tag));

/** Rule ids found in `text` (every rule enabled). */
const rules = (text, file = 'x.html') => scanText(text, file).map((f) => f.rule);

let root;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'focsd-validate-'));
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('readAttrs and openTags', () => {
  it('reads quoted, bare, braced and ${} values, and spreads', () => {
    const s = ` a="1 > 2" b=x c={() => go(">")} @click=\${() => this.x()} d {...rest}>`;
    const read = readAttrs(s, 0);
    expect(read?.spread).toBe(true);
    expect(read?.attrs.map((a) => a.name)).toEqual(['a', 'b', 'c', '@click', 'd']);
    expect(read?.attrs[0]).toEqual({ name: 'a', value: '1 > 2', dynamic: false });
    expect(read?.attrs[2]?.dynamic).toBe(true);
    expect(read?.end).toBe(s.length);
  });

  it('reads Svelte shorthand attributes as names', () => {
    expect(readAttrs(' {onclick}>', 0)?.attrs[0]?.name).toBe('onclick');
  });

  it('gives up on text that is not a tag', () => {
    expect(readAttrs(' a="never closed', 0)).toBeNull();
    expect(readAttrs(' b` + x', 0)).toBeNull();
  });

  it('finds lowercase tags only, and comparisons are not tags', () => {
    const tags = openTags('<div a="1"><Button onClick={x} /> if (a < b && c > d) {}<span>');
    expect(tags.map((t) => t.name)).toEqual(['div', 'span']);
  });

  it('attr finds bound forms', () => {
    const [tag] = openTags('<div :role="r" [attr.href]="h">');
    expect(attr(tag, 'role')?.name).toBe(':role');
    expect(attr(tag, 'href')?.name).toBe('[attr.href]');
  });
});

describe('isClickHandler', () => {
  it('knows every framework spelling', () => {
    for (const n of [
      'onclick',
      'onClick',
      'onClick$',
      '@click',
      '@click.prevent',
      'v-on:click',
      'x-on:click',
      'on:click',
      'on:click|preventDefault',
      '(click)',
    ])
      expect(isClickHandler(n), n).toBe(true);

    for (const n of ['onclickoutside', '@clicked', 'data-click', 'onmousedown']) expect(isClickHandler(n), n).toBe(false);
  });
});

describe('focsd/clickable-div', () => {
  it('flags a div or span with a click handler and no role, in every framework', () => {
    expect(rules('<div onclick="go()">x</div>')).toEqual(['focsd/clickable-div']);
    expect(rules('<span onClick={() => go()}>x</span>', 'a.jsx')).toEqual(['focsd/clickable-div']);
    expect(rules('html`<div @click=${this.go}>x</div>`', 'a.js')).toEqual(['focsd/clickable-div']);
    expect(rules('<div @click="go">x</div>', 'a.vue')).toEqual(['focsd/clickable-div']);
    expect(rules('<div on:click={go}>x</div>', 'a.svelte')).toEqual(['focsd/clickable-div']);
    expect(rules('<div (click)="go()">x</div>', 'a.html')).toEqual(['focsd/clickable-div']);
  });

  it('leaves alone a role, a spread, a backdrop, stop-only and focus-only handlers, and real buttons', () => {
    expect(rules('<div role="button" tabindex="0" onclick="go()">')).toEqual([]);
    expect(rules('<div {...props} onClick={go}>', 'a.jsx')).toEqual([]);
    expect(rules('<div className="modal-backdrop" onClick={close} />', 'a.jsx')).toEqual([]);
    expect(rules('<div onClick={(e) => e.stopPropagation()}>', 'a.jsx')).toEqual([]);
    expect(rules('<div @click.stop>', 'a.vue')).toEqual([]);
    expect(rules('html`<span part="label" @click=${() => this.input?.focus()}>`', 'a.js')).toEqual([]);
    expect(rules('<button onclick="go()">x</button><p onclick="go()">x</p>')).toEqual([]);
  });

  it('ignores commented-out markup', () => {
    expect(rules('<!-- <div onclick="go()"> -->')).toEqual([]);
    expect(rules('{/* <div onClick={go}> */}', 'a.jsx')).toEqual([]);
  });

  it('reports the line and column of the tag', () => {
    const [f] = scanText('<main>\n  <div\n    onclick="go()">x</div>', 'a.html');
    expect(f).toMatchObject({ file: 'a.html', line: 2, column: 3, rule: 'focsd/clickable-div', suggest: 'focsd-button' });
  });
});

describe('focsd/custom-dialog', () => {
  it('flags a modal or dialog container without role="dialog"', () => {
    expect(rules('<div class="modal">')).toEqual(['focsd/custom-dialog']);
    expect(rules('<div className="confirm-modal open">', 'a.jsx')).toEqual(['focsd/custom-dialog']);
    expect(rules('<section id="settingsDialog">')).toEqual(['focsd/custom-dialog']);
    expect(rules('<div className={styles.modal}>', 'a.jsx')).toEqual(['focsd/custom-dialog']);
  });

  it('leaves alone role="dialog", dynamic roles, dialog parts, native dialogs and Focsd', () => {
    expect(rules('<div class="modal" role="dialog" aria-modal="true">')).toEqual([]);
    expect(rules('<div class="modal" role="alertdialog">')).toEqual([]);
    expect(rules('<div class="modal" :role="r">')).toEqual([]);
    expect(rules('<div class="modal-body"><div class="modal-header"><div class="modal-dialog">')).toEqual([]);
    expect(rules('<dialog class="modal"><focsd-dialog class="dialog">')).toEqual([]);
    expect(rules('<body class="modal-open"><div class="dialogue">')).toEqual([]);
  });
});

describe('focsd/anchor-button', () => {
  it('flags <a> with a click handler and no href, href="#" or a javascript: URL', () => {
    expect(rules('<a onClick={go}>Go</a>', 'a.jsx')).toEqual(['focsd/anchor-button']);
    expect(rules('<a href="#" onclick="go()">Go</a>')).toEqual(['focsd/anchor-button']);
    expect(rules('<a href="javascript:void(0)" @click="go">Go</a>', 'a.vue')).toEqual(['focsd/anchor-button']);
  });

  it('leaves alone real links, bound hrefs and anchors without handlers', () => {
    expect(rules('<a href="/docs" onclick="track()">Docs</a>')).toEqual([]);
    expect(rules('<a href={url} onClick={track}>', 'a.jsx')).toEqual([]);
    expect(rules('<a :href="url" @click="track">', 'a.vue')).toEqual([]);
    expect(rules('<a name="top"></a><a href="#">top</a>')).toEqual([]);
  });
});

describe('focsd/range-pair', () => {
  it('flags two nearby range inputs once', () => {
    const text = '<input type="range" min="0">\n<input type="range" max="9">';
    expect(rules(text)).toEqual(['focsd/range-pair']);
  });

  it('leaves alone a single range input and two far apart', () => {
    expect(rules('<input type="range">')).toEqual([]);
    expect(rules(`<input type="range">${'\n'.repeat(20)}<input type="range">`)).toEqual([]);
  });

  it('is enabled only when this version ships its element', () => {
    expect(enabledRules(shipped).includes('focsd/range-pair')).toBe(shipped.has('focsd-range-slider'));
  });
});

describe('ignore comments', () => {
  it('focsd-validate-ignore on the line above silences every rule, or the ones it names', () => {
    expect(rules('<!-- focsd-validate-ignore -->\n<div onclick="go()">')).toEqual([]);
    expect(rules('// focsd-validate-ignore focsd/custom-dialog\n<div onclick="go()">', 'a.js')).toEqual(['focsd/clickable-div']);
    expect(rules('{/* focsd-validate-ignore focsd/clickable-div */}\n<div onClick={go}>', 'a.jsx')).toEqual([]);
    expect(rules('<!-- focsd-validate-ignore -->\n\n<div onclick="go()">')).toEqual(['focsd/clickable-div']);
  });

  it('an eslint-disable for the matching a11y lint rule counts', () => {
    const lines = ['// eslint-disable-next-line jsx-a11y/click-events-have-key-events', '<div onClick={go}>'];
    expect(ignored(lines, 2, 'focsd/clickable-div')).toBe(true);
    expect(ignored(lines, 2, 'focsd/custom-dialog')).toBe(false);
    expect(ignored(['jsx-a11y/click-events-have-key-events', 'x'], 2, 'focsd/clickable-div')).toBe(false);
  });

  it('blankComments keeps positions', () => {
    const text = 'a<!-- x\ny -->b';
    expect(blankComments(text)).toHaveLength(text.length);
    expect(blankComments(text).split('\n')).toHaveLength(2);
  });
});

describe('rules', () => {
  it('every rule suggests a focsd- tag, and every always-on suggestion ships', () => {
    for (const rule of Object.values(RULES)) expect(rule.suggest).toMatch(/^focsd-/);

    for (const id of ['focsd/clickable-div', 'focsd/custom-dialog', 'focsd/anchor-button']) expect(enabledRules(shipped)).toContain(id);
  });

  it('scanText runs only the rules it is given', () => {
    expect(scanText('<div onclick="go()">', 'a.html', { rules: ['focsd/custom-dialog'] })).toEqual([]);
  });
});

describe('collectFiles and validate', () => {
  const put = (rel, text) => {
    mkdirSync(join(root, rel, '..'), { recursive: true });
    writeFileSync(join(root, rel), text);
  };

  it('walks folders, skipping node_modules, dist, .git, .focsd, .min.js, symlinks and other types', () => {
    put('src/a.jsx', '');
    put('src/b.vue', '');
    put('src/c.css', '');
    put('src/d.min.js', '');
    put('node_modules/x/a.html', '');
    put('dist/a.html', '');
    put('.git/a.html', '');
    put('.focsd/a.html', '');
    symlinkSync(join(root, 'src'), join(root, 'link'));
    const files = collectFiles(root, []).map((f) => f.slice(root.length + 1));
    expect(files).toEqual(['src/a.jsx', 'src/b.vue']);
  });

  it('scans a file named outright, and refuses a missing path', () => {
    put('notes.txt', '<div onclick="go()">');
    expect(validate(root, ['notes.txt']).findings).toHaveLength(1);
    expect(() => collectFiles(root, ['missing'])).toThrow(CliError);
  });

  it('reports findings with paths relative to the folder, and a clean summary', () => {
    put('src/a.html', '<div onclick="go()">');
    put('src/b.html', '<focsd-button>Go</focsd-button>');
    const result = validate(root, ['src']);
    expect(result.scanned).toBe(2);
    expect(result.findings[0]).toMatchObject({ file: 'src/a.html', line: 1, rule: 'focsd/clickable-div' });
    const report = formatReport(result);
    expect(report[0]).toMatch(/^src\/a\.html:1:1 {2}focsd\/clickable-div {2}.+ Use <focsd-button>\.$/);
    expect(report.at(-1)).toContain('1 finding(s) in 1 file(s), 2 scanned');
    expect(formatReport({ scanned: 3, findings: [], unreadable: [] })).toEqual(['✓ No hand-rolled UI found (3 file(s) scanned).']);
  });
});
