/**
 * Generates src/internal/tabler-paths.js: the default icon set, drawn from Tabler Icons (MIT,
 * outline set, 24×24, 2px stroke, round caps and joins). Each icon becomes one path `d` string under
 * our system icon name, so the default library has no runtime dependency and stays tree-shakable.
 * Run after upgrading `@tabler/icons`:
 *   node scripts/build-icons.mjs
 *
 * `TABLER_NAMES` maps each system icon name (the public names apps pass to `icon=` and
 * `setSystemIcons`) to the Tabler icon drawn for it. `INLINE_ICONS` lists the Tabler icons copied
 * inline elsewhere (icons a component draws that the system set lacks); the test checks every copy
 * still matches this script's output.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Our system icon name → Tabler outline icon name. */
export const TABLER_NAMES = {
  check: 'check',
  x: 'x',
  'chevron-down': 'chevron-down',
  'chevron-up': 'chevron-up',
  'chevron-left': 'chevron-left',
  'chevron-right': 'chevron-right',
  plus: 'plus',
  minus: 'minus',
  pipette: 'color-picker',
  search: 'search',
  info: 'info-circle',
  'alert-circle': 'alert-circle',
  'alert-triangle': 'alert-triangle',
  external: 'external-link',
  menu: 'menu-2',
  more: 'dots',
  copy: 'copy',
  eye: 'eye',
  'eye-off': 'eye-off',
  calendar: 'calendar',
  upload: 'upload',
  trash: 'trash',
  edit: 'pencil',
  'arrow-up': 'arrow-up',
  'arrow-down': 'arrow-down',
  'arrow-left': 'arrow-left',
  'arrow-right': 'arrow-right',
  star: 'star',
  move: 'arrows-move',
  grip: 'grip-vertical',
  // Navigation and app sections (review items 107 and 150).
  home: 'home',
  inbox: 'inbox',
  user: 'user',
  users: 'users',
  package: 'package',
  settings: 'settings',
};

/**
 * Tabler icons copied inline, by file (relative to `packages/`) → key in that file → Tabler name.
 * Copy the generated path for a key with `tablerPath(name)`.
 */
export const INLINE_ICONS = {
  'primitives/src/display/stat-base.js': { up: 'arrow-up', down: 'arrow-down', flat: 'minus' },
  'primitives/src/overlays/notification-center-base.js': { bell: 'bell' },
  'primitives/src/display/theme-toggle-base.js': { light: 'sun', dark: 'moon', system: 'device-desktop', contrast: 'contrast' },
  'ai/src/input-icons.js': { attach: 'paperclip', file: 'file', image: 'photo', stop: 'player-stop' },
  'ai/src/message-actions.js': { retry: 'reload', up: 'thumb-up', down: 'thumb-down' },
  'editor/src/toolbar.js': {
    bold: 'bold',
    italic: 'italic',
    underline: 'underline',
    strike: 'strikethrough',
    code: 'code',
    'heading-2': 'h-2',
    'heading-3': 'h-3',
    'bullet-list': 'list',
    'numbered-list': 'list-numbers',
    quote: 'blockquote',
    link: 'link',
    undo: 'arrow-back-up',
    redo: 'arrow-forward-up',
  },
};

/** A leading relative moveto becomes absolute (its implicit pairs stay relative), so paths can be joined. */
function absoluteStart(d) {
  const m = /^\s*m\s*(-?\d*\.?\d+)[\s,]*(-?\d*\.?\d+)\s*(.*)$/s.exec(d);

  if (!m) return d.trim();
  const [, x, y, rest] = m;

  if (!rest) return `M${x} ${y}`;

  return /^[-\d.]/.test(rest) ? `M${x} ${y}l${rest}` : `M${x} ${y}${rest}`;
}

/** Shorter path data, same shape: no space before a minus sign or after a command letter. */
const compact = (d) =>
  d
    .replaceAll(/\s+/g, ' ')
    .replaceAll(/ ?([a-zA-Z]) ?/g, '$1')
    .replaceAll(' -', '-')
    .trim();

/** Tabler's transparent 24×24 bounding box, drawn with `stroke="none"`: not part of the glyph. */
const isBoundingBox = (attrs) => /\bstroke="none"/.test(attrs);

/**
 * One outline SVG's drawing as a single path `d` string. Tabler's outline set draws everything with
 * `<path>`; anything else is an error, so a format change in an upgrade cannot slip through.
 * @param {string} source SVG markup.
 */
export function svgToPath(source) {
  const body = source.replace(/^[\s\S]*?<svg\b[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const parts = [];

  for (const [, tag, attrs] of body.matchAll(/<([a-z]+)\b([^>]*?)\/?>/g)) {
    if (tag !== 'path') throw new Error(`build-icons: unsupported Tabler element <${tag}>`);

    if (isBoundingBox(attrs)) continue;
    const d = /\sd="([^"]*)"/.exec(attrs)?.[1];

    if (!d) throw new Error('build-icons: a Tabler <path> without d');
    parts.push(absoluteStart(compact(d)));
  }

  return parts.join('');
}

const require = createRequire(import.meta.url);
const tablerRoot = () => dirname(require.resolve('@tabler/icons/package.json'));

/**
 * A Tabler outline icon as one path `d` string. Tabler's `brand-*` icons draw third-party logos and
 * trademarks, so they are refused: only generic icons ship.
 * @param {string} name
 */
export function tablerPath(name) {
  if (name.startsWith('brand-')) throw new Error(`build-icons: "${name}" is a brand logo; use a generic icon`);
  let source;

  try {
    source = readFileSync(join(tablerRoot(), 'icons/outline', `${name}.svg`), 'utf8');
  } catch {
    throw new Error(`build-icons: Tabler has no outline icon "${name}"`);
  }

  return svgToPath(source);
}

/** Every system icon as one path `d` string, from the installed `@tabler/icons` package. */
export function generateTablerPaths() {
  return Object.fromEntries(Object.entries(TABLER_NAMES).map(([name, tablerName]) => [name, tablerPath(tablerName)]));
}

const here = dirname(fileURLToPath(import.meta.url));

/** The file's source, with Tabler's license notice. */
export function tablerPathsSource() {
  const { version } = JSON.parse(readFileSync(join(tablerRoot(), 'package.json'), 'utf8'));
  const license = readFileSync(join(tablerRoot(), 'LICENSE'), 'utf8').trim();
  const paths = generateTablerPaths();

  const body = Object.entries(paths)
    .map(([name, d]) => `  ${JSON.stringify(name)}: ${JSON.stringify(d)},`)
    .join('\n');

  return `// Generated by scripts/build-icons.mjs from @tabler/icons@${version}. Do not edit.
/*
Tabler Icons (https://tabler.io/icons), outline set.

${license}
*/

/** The default icon set: Tabler icons (24×24, 2px stroke, round caps and joins), by system icon name. */
export const tablerPaths = {
${body}
};
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(join(here, '../src/internal/tabler-paths.js'), tablerPathsSource());
  console.log('✓ wrote src/internal/tabler-paths.js');

  for (const [file, icons] of Object.entries(INLINE_ICONS)) {
    console.log(`\n${file}:`);

    for (const [key, name] of Object.entries(icons)) console.log(`  ${key} (${name}): ${tablerPath(name)}`);
  }
}
