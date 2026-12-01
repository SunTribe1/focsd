/**
 * `focsd validate [paths…]`: find hand-rolled UI that duplicates a Focsd element, in markup of any
 * framework (HTML, Lit templates, JSX, Vue, Svelte, Astro). Light parsing only: opening tags and
 * their attributes, read with quotes and `{…}` / `${…}` groups balanced. The rules are kept narrow
 * so a finding is almost always real; `focsd-validate-ignore` on the line above silences one.
 */
import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { extname, join, relative, resolve, sep } from 'node:path';
import { CliError } from './errors.js';

/** File types that hold markup. */
const EXTENSIONS = Object.freeze(['.html', '.htm', '.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro']);

/** Folders never scanned. */
const SKIP_DIRS = Object.freeze(['node_modules', 'dist', '.git', '.focsd']);

/** Larger files are generated or minified: skipped. */
const MAX_BYTES = 1024 * 1024;

/** How far (in lines) two range inputs may be apart to count as a pair. */
const PAIR_LINES = 10;

const IGNORE = 'focsd-validate-ignore';

/**
 * @typedef {{ name: string, value: string | null, dynamic: boolean }} Attr
 *   `value`: the literal text (quotes dropped), or the inside of a `{…}` / `${…}` group;
 *   `dynamic`: the value is an expression, not a literal.
 * @typedef {{ name: string, attrs: Attr[], spread: boolean, index: number }} Tag
 * @typedef {{ id: string, suggest: string, title: string }} Rule
 * @typedef {{ file: string, line: number, column: number, rule: string, message: string, suggest: string }} Finding
 */

/** @type {Record<string, Rule>} */
export const RULES = Object.freeze({
  'focsd/clickable-div': {
    id: 'focsd/clickable-div',
    suggest: 'focsd-button',
    title: '<div> or <span> with a click handler and no role',
  },
  'focsd/custom-dialog': {
    id: 'focsd/custom-dialog',
    suggest: 'focsd-dialog',
    title: 'Element styled as a modal or dialog without role="dialog"',
  },
  'focsd/anchor-button': {
    id: 'focsd/anchor-button',
    suggest: 'focsd-button',
    title: '<a> without a real href, used as a button',
  },
  'focsd/range-pair': {
    id: 'focsd/range-pair',
    suggest: 'focsd-range-slider',
    title: 'Two <input type="range"> side by side (a min/max pair)',
  },
});

/**
 * The index just past the `{…}` group that opens at `i`, quotes inside honored; -1 when unclosed.
 * @param {string} s
 * @param {number} i
 */
function skipGroup(s, i) {
  let depth = 0;

  for (let j = i; j < s.length; j += 1) {
    const c = s[j];

    if (c === '"' || c === "'" || c === '`') {
      const close = s.indexOf(c, j + 1);

      if (close < 0) return -1;
      j = close;
    } else if (c === '{') depth += 1;
    else if (c === '}') {
      depth -= 1;

      if (depth === 0) return j + 1;
    }
  }

  return -1;
}

/**
 * An attribute value starting at `i` (just after `=`): its end, literal text and kind.
 * @param {string} s
 * @param {number} i
 * @returns {{ end: number, value: string, dynamic: boolean } | null}
 */
function readValue(s, i) {
  const c = s[i];

  if (c === '"' || c === "'") {
    const close = s.indexOf(c, i + 1);

    if (close < 0) return null;
    const value = s.slice(i + 1, close);

    return { end: close + 1, value, dynamic: value.includes('${') || /^\{.*\}$/s.test(value) };
  }

  if (c === '{' || (c === '$' && s[i + 1] === '{')) {
    const open = c === '$' ? i + 1 : i;
    const end = skipGroup(s, open);

    return end < 0 ? null : { end, value: s.slice(open + 1, end - 1).trim(), dynamic: true };
  }

  const m = /^[^\s>]*/.exec(s.slice(i));
  const value = m?.[0] ?? '';

  return { end: i + value.length, value, dynamic: false };
}

/**
 * Advance past whitespace from `j`.
 * @param {string} s
 * @param {number} j
 */
function skipSpace(s, j) {
  let k = j;

  while (/\s/.test(s[k] ?? '')) k += 1;

  return k;
}

/**
 * A `{...props}` spread or Svelte `{onclick}` shorthand starting at `j` (`{` or `${`); null when
 * the group does not close.
 * @param {string} s
 * @param {number} j
 * @returns {{ attr: Attr | null, spread: boolean, end: number } | null}
 */
function readBraceAttr(s, j) {
  const open = s[j] === '$' ? j + 1 : j;
  const end = skipGroup(s, open);

  if (end < 0) return null;
  const inner = s.slice(open + 1, end - 1).trim();

  if (inner.startsWith('...')) return { attr: null, spread: true, end };

  return { attr: { name: inner, value: inner, dynamic: true }, spread: false, end };
}

/**
 * A named attribute (`name`, `name=value`) starting at `j`; null when it is not one.
 * @param {string} s
 * @param {number} j
 * @returns {{ attr: Attr, end: number } | null}
 */
function readNamedAttr(s, j) {
  const name = /^[^\s=/>"'`{]+/.exec(s.slice(j))?.[0];

  if (!name) return null;
  const k = skipSpace(s, j + name.length);

  if (s[k] !== '=') return { attr: { name, value: null, dynamic: false }, end: k };
  const v = readValue(s, skipSpace(s, k + 1));

  if (!v) return null;

  // Vue `:x` / `v-bind:x` and Angular `[x]` bind an expression even when quoted
  return { attr: { name, value: v.value, dynamic: v.dynamic || /^(?::|v-bind:|\[)/.test(name) }, end: v.end };
}

/**
 * The attributes of an opening tag, from just after its name; null when the tag does not close
 * (it was not markup after all). `end` is the index just past `>`.
 * @param {string} s
 * @param {number} i
 * @returns {{ attrs: Attr[], spread: boolean, end: number } | null}
 */
export function readAttrs(s, i) {
  /** @type {Attr[]} */
  const attrs = [];
  let spread = false;
  let j = i;
  const limit = Math.min(s.length, i + 4000);

  while (j < limit) {
    const c = s[j] ?? '';

    if (c === '>') return { attrs, spread, end: j + 1 };

    if (c === '`') return null; // the end of a template literal: this was not a tag

    if (/\s|\//.test(c)) {
      j += 1;
      continue;
    }

    const read = c === '{' || (c === '$' && s[j + 1] === '{') ? readBraceAttr(s, j) : readNamedAttr(s, j);

    if (!read) return null;

    if ('spread' in read && read.spread) spread = true;

    if (read.attr) attrs.push(read.attr);
    j = read.end;
  }

  return null;
}

/**
 * Comments that hold no live markup (`<!-- … -->`, JSX `{/* … *\/}`), blanked with their line
 * breaks kept so positions do not move.
 * @param {string} text
 */
export function blankComments(text) {
  const blank = (/** @type {string} */ m) => m.replaceAll(/[^\n]/g, ' ');

  return text.replaceAll(/<!--[\s\S]*?-->/g, blank).replaceAll(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, blank);
}

/**
 * Every opening tag of a lowercase (native) element in `text`.
 * @param {string} text
 * @returns {Tag[]}
 */
export function openTags(text) {
  /** @type {Tag[]} */
  const tags = [];
  const re = /<([a-z][a-z0-9]*)(?=[\s/>])/g;

  for (let m = re.exec(text); m; m = re.exec(text)) {
    const read = readAttrs(text, m.index + m[0].length);

    if (read) {
      tags.push({ name: m[1] ?? '', attrs: read.attrs, spread: read.spread, index: m.index });
      re.lastIndex = read.end;
    }
  }

  return tags;
}

/**
 * An attribute by name, bound forms included (`:role`, `v-bind:role`, `[attr.role]`, `[role]`).
 * @param {Tag} tag
 * @param {string} name
 */
export function attr(tag, name) {
  const forms = new Set([name, `:${name}`, `v-bind:${name}`, `[${name}]`, `[attr.${name}]`]);

  return tag.attrs.find((a) => forms.has(a.name.toLowerCase()));
}

/**
 * True for a click handler attribute in any framework: onclick / onClick (HTML, React, Svelte 5,
 * Solid), onClick$ (Qwik), @click (Lit, Vue, Alpine), v-on:click, x-on:click, on:click (Svelte),
 * (click) (Angular).
 * @param {string} name
 */
export function isClickHandler(name) {
  const n = name.toLowerCase();

  return (
    n === 'onclick' ||
    n === 'onclick$' ||
    n === '(click)' ||
    /^(?:@|v-on:|x-on:)click(?:\.[\w.]+)?$/.test(n) ||
    /^on:click(?:\|[\w|]+)?$/.test(n)
  );
}

/** @param {string | null} value */
const words = (value) => (value ?? '').split(/[^A-Za-z0-9_-]+/).filter(Boolean);

/**
 * The class and id words of a tag (`class`, `className`, `:class`, `id`…).
 * @param {Tag} tag
 */
function nameWords(tag) {
  return ['class', 'classname', 'id'].flatMap((n) => words(attr(tag, n)?.value ?? null));
}

/** A word naming a modal or dialog container (`modal`, `confirm-dialog`, `EditModal`), not one of its parts. */
const DIALOG_WORD = /^(?:(?:[A-Za-z0-9]+[-_])*(?:modal|dialog)|[A-Za-z0-9]*(?:Modal|Dialog))$/i;

/** Bootstrap's inner wrapper inside `.modal`: reported once, on the outer element. */
const DIALOG_PARTS = new Set(['modal-dialog']);

/** Click-outside-to-close layers: a mouse convenience next to Escape, not a control. */
const BACKDROP_WORD = /backdrop|overlay|scrim|underlay/i;

/**
 * A handler that only stops propagation (on a dialog's panel) or moves focus (a label that focuses
 * its control, like a native <label>): not an action.
 */
const STOP_ONLY = /^\(?\s*\w*\s*\)?\s*=>\s*\{?\s*[\w.?#]+?\??\.(?:stopPropagation|focus)\(\)\s*;?\s*\}?$/;

/**
 * Lint rules whose disable comment on the line above already marks the same element as reviewed
 * (eslint-plugin-jsx-a11y, eslint-plugin-lit-a11y, eslint-plugin-vuejs-accessibility).
 * @type {Record<string, RegExp>}
 */
const LINT_EQUIVALENT = {
  'focsd/clickable-div': /click-events-have-key-events|no-static-element-interactions/,
  'focsd/anchor-button': /anchor-is-valid|anchor-has-content/,
};

/** @param {Tag} tag */
const clickHandlers = (tag) => tag.attrs.filter((a) => isClickHandler(a.name));

/** @typedef {{ rule: string, message: string }} Hit */

/**
 * Whether a tag's click handlers do something beyond stopping the event: `@click.stop` /
 * `on:click|stopPropagation` with no handler, or `(e) => e.stopPropagation()`, only stop it.
 * @param {Tag} tag
 */
const actsOnClick = (tag) => clickHandlers(tag).some((a) => (a.value === null ? !/stop/i.test(a.name) : !STOP_ONLY.test(a.value)));

/**
 * A clickable <div>/<span> with no role (backdrop layers excepted).
 * @param {Tag} tag
 * @returns {Hit | null}
 */
function clickableDiv(tag) {
  if (tag.name !== 'div' && tag.name !== 'span') return null;

  if (attr(tag, 'role') || nameWords(tag).some((w) => BACKDROP_WORD.test(w))) return null;

  return {
    rule: 'focsd/clickable-div',
    message: `<${tag.name}> has a click handler but no role: keyboard and screen reader users cannot reach or use it.`,
  };
}

/**
 * A clickable <a> with no href, `#`, or a `javascript:` URL.
 * @param {Tag} tag
 * @returns {Hit | null}
 */
function anchorButton(tag) {
  if (tag.name !== 'a') return null;
  const href = attr(tag, 'href');

  if (!href) return { rule: 'focsd/anchor-button', message: '<a> without href is not focusable; it is acting as a button.' };
  const literal = href.dynamic ? null : (href.value ?? '').trim();

  if (literal === '#' || /^javascript:/i.test(literal ?? ''))
    return { rule: 'focsd/anchor-button', message: `<a href="${literal}"> with a click handler is a button dressed as a link.` };

  return null;
}

const DIALOG_HOSTS = new Set(['div', 'section', 'aside', 'article']);

/**
 * A container named like a dialog without role="dialog" (or alertdialog, or a bound role).
 * @param {Tag} tag
 * @returns {Hit | null}
 */
function customDialog(tag) {
  if (!DIALOG_HOSTS.has(tag.name)) return null;
  const hit = nameWords(tag).find((w) => DIALOG_WORD.test(w) && !DIALOG_PARTS.has(w.toLowerCase()));
  const role = attr(tag, 'role');

  if (!hit || (role && (role.dynamic || /^(?:alert)?dialog$/i.test((role.value ?? '').trim())))) return null;

  return {
    rule: 'focsd/custom-dialog',
    message: `"${hit}" looks like a hand-rolled dialog without role="dialog": no focus trap, Escape or labelling.`,
  };
}

/**
 * The rule a tag breaks, if any (the range pair is found across tags, see rangePairs).
 * @param {Tag} tag
 * @returns {Hit | null}
 */
function checkTag(tag) {
  if (tag.spread) return null; // `{...props}` may carry role or href: cannot tell

  if (actsOnClick(tag)) {
    const hit = clickableDiv(tag) ?? anchorButton(tag);

    if (hit) return hit;
  }

  return customDialog(tag);
}

/**
 * Index of the start of each line.
 * @param {string} text
 */
function lineStarts(text) {
  const starts = [0];

  for (let i = text.indexOf('\n'); i >= 0; i = text.indexOf('\n', i + 1)) starts.push(i + 1);

  return starts;
}

/**
 * 1-based line and column of `index`.
 * @param {number[]} starts
 * @param {number} index
 */
function position(starts, index) {
  let lo = 0;
  let hi = starts.length - 1;

  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;

    if ((starts[mid] ?? 0) <= index) lo = mid;
    else hi = mid - 1;
  }

  return { line: lo + 1, column: index - (starts[lo] ?? 0) + 1 };
}

/**
 * Whether the line above `line` silences `rule`: `focsd-validate-ignore` alone silences every rule,
 * followed by rule ids only those. An eslint-disable comment for the equivalent a11y lint rule
 * counts too (see LINT_EQUIVALENT).
 * @param {string[]} lines
 * @param {number} line 1-based
 * @param {string} rule
 */
export function ignored(lines, line, rule) {
  const above = lines[line - 2] ?? '';
  const at = above.indexOf(IGNORE);

  if (at < 0) return LINT_EQUIVALENT[rule]?.test(above) === true && /eslint-disable/.test(above);
  const ids = above.slice(at + IGNORE.length).match(/focsd\/[\w-]+/g);

  return !ids || ids.includes(rule);
}

/**
 * Pairs of `<input type="range">` within PAIR_LINES lines of each other: each pair once.
 * @param {Tag[]} tags
 * @param {number[]} starts
 */
function rangePairs(tags, starts) {
  const ranges = tags.filter((t) => t.name === 'input' && !t.spread && /^range$/i.test(attr(t, 'type')?.value?.trim() ?? ''));
  /** @type {Tag[]} */
  const firsts = [];

  for (let i = 0; i + 1 < ranges.length; i += 1) {
    const [a, b] = [ranges[i], ranges[i + 1]];

    if (a && b && position(starts, b.index).line - position(starts, a.index).line <= PAIR_LINES) {
      firsts.push(a);
      i += 1;
    }
  }

  return firsts;
}

/**
 * Findings in one file's text.
 * @param {string} text
 * @param {string} file the path shown
 * @param {{ rules?: string[] }} [options] the enabled rule ids (default: all)
 * @returns {Finding[]}
 */
export function scanText(text, file, { rules = Object.keys(RULES) } = {}) {
  const starts = lineStarts(text);
  const lines = text.split('\n');
  const tags = openTags(blankComments(text));
  /** @type {Finding[]} */
  const findings = [];

  /**
   * @param {number} index
   * @param {string} rule
   * @param {string} message
   */
  const report = (index, rule, message) => {
    const { line, column } = position(starts, index);

    if (rules.includes(rule) && !ignored(lines, line, rule))
      findings.push({ file, line, column, rule, message, suggest: RULES[rule]?.suggest ?? '' });
  };

  for (const tag of tags) {
    const hit = checkTag(tag);

    if (hit) report(tag.index, hit.rule, hit.message);
  }

  for (const tag of rangePairs(tags, starts))
    report(tag.index, 'focsd/range-pair', 'Two range inputs side by side: a hand-rolled min/max range with two unlinked thumbs.');

  return findings.toSorted((a, b) => a.line - b.line || a.column - b.column);
}

/**
 * The files to scan under `paths` (files or folders), sorted, each once. A folder is walked,
 * skipping SKIP_DIRS, symlinks, `.min.js` and other file types; a file named outright is scanned
 * whatever its type.
 * @param {string} cwd
 * @param {string[]} paths
 * @returns {string[]} absolute paths
 */
export function collectFiles(cwd, paths) {
  /** @type {Set<string>} */
  const found = new Set();

  /** @param {string} dir */
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);

      if (entry.isDirectory() && !SKIP_DIRS.includes(entry.name)) walk(full);
      else if (entry.isFile() && EXTENSIONS.includes(extname(entry.name)) && !entry.name.endsWith('.min.js')) found.add(full);
    }
  };

  for (const path of paths.length ? paths : ['.']) {
    const full = resolve(cwd, path);
    let stat;

    try {
      stat = lstatSync(full);
    } catch {
      throw new CliError(`"${path}" does not exist.`);
    }

    if (stat.isDirectory()) walk(full);
    else if (stat.isFile()) found.add(full);
  }

  return [...found].toSorted();
}

/**
 * Rules whose suggested element this version ships (a rule never suggests a missing tag).
 * @param {Set<string>} tags
 */
export const enabledRules = (tags) =>
  Object.values(RULES)
    .filter((r) => tags.has(r.suggest))
    .map((r) => r.id);

/**
 * Scan `paths` under `cwd`.
 * @param {string} cwd
 * @param {string[]} paths
 * @param {{ rules?: string[] }} [options]
 * @returns {{ scanned: number, findings: Finding[], unreadable: string[] }}
 */
export function validate(cwd, paths, options = {}) {
  const files = collectFiles(cwd, paths);
  /** @type {Finding[]} */
  const findings = [];
  /** @type {string[]} */
  const unreadable = [];
  let scanned = 0;

  for (const full of files) {
    const shown = relative(cwd, full).split(sep).join('/') || full;

    try {
      if (lstatSync(full).size > MAX_BYTES) continue;
      findings.push(...scanText(readFileSync(full, 'utf8'), shown, options));
      scanned += 1;
    } catch {
      unreadable.push(shown);
    }
  }

  return { scanned, findings, unreadable };
}

/**
 * Human-readable report lines.
 * @param {{ scanned: number, findings: Finding[], unreadable: string[] }} result
 * @returns {string[]}
 */
export function formatReport({ scanned, findings, unreadable }) {
  const lines = findings.map((f) => `${f.file}:${f.line}:${f.column}  ${f.rule}  ${f.message} Use <${f.suggest}>.`);

  for (const file of unreadable) lines.push(`! could not read ${file}`);
  const files = new Set(findings.map((f) => f.file)).size;

  if (!findings.length) return [...lines, `✓ No hand-rolled UI found (${scanned} file(s) scanned).`];

  return [
    ...lines,
    '',
    `${findings.length} finding(s) in ${files} file(s), ${scanned} scanned. Silence one with a \`${IGNORE}\` comment on the line above.`,
  ];
}
