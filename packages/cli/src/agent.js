/**
 * `init --agent` (alias `--ai`): the files that point AI coding agents at Focsd.
 *
 * - `.claude/skills/focsd/SKILL.md`: the full guide (the shipped AGENTS.md text) plus an element
 *   index generated from the shipped custom elements manifest, so counts and tags match this version.
 * - `AGENTS.md`: a short Focsd section.
 * - `CLAUDE.md`: one pointer line.
 *
 * Each lives between marker comments. A missing file is created; a file without the markers gets
 * the block appended (SKILL.md excepted: a skill someone wrote is left alone); a file with them
 * gets only the block replaced. Nothing outside the markers is ever changed.
 */
import { lstatSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CliError } from './errors.js';
import { inside } from './paths.js';
import { loadTemplates, writeText } from './project.js';
import { eolOf, toLf, withEol } from './text.js';

export const START = '<!-- focsd:start -->';
export const END = '<!-- focsd:end -->';
const NOTE = '<!-- Managed by `npx focsd init --agent`: running it again replaces this block. Keep your own notes outside it. -->';

export const SKILL_PATH = '.claude/skills/focsd/SKILL.md';

/** The MCP connect lines printed after the files. */
const MCP_LINES = Object.freeze([
  'Connect the Focsd MCP server (optional):',
  '  Claude Code: claude mcp add focsd -- npx -y @focsd-dev/mcp',
  '  stdio: npx -y @focsd-dev/mcp',
  '  HTTP:  npx -y @focsd-dev/mcp --http --port 3333',
  '         claude mcp add --transport http focsd http://127.0.0.1:3333/mcp',
  '  Cursor, Windsurf, Claude Desktop: { "mcpServers": { "focsd": { "command": "npx", "args": ["-y", "@focsd-dev/mcp"] } } }',
]);

/**
 * Hand-rolled patterns and the element to use instead. A row is shown only when this version
 * ships its element, so the skill never names a tag that does not exist.
 * @type {[string, string][]}
 */
const INSTEAD = [
  ['a `<div>`/`<span>` with a click handler, or `<a>` without `href`', 'focsd-button'],
  ['an icon-only button', 'focsd-icon-button'],
  ['a `.modal` / `.dialog` overlay', 'focsd-dialog'],
  ['a confirm-before-destroy prompt', 'focsd-alert-dialog'],
  ['a slide-in side panel', 'focsd-drawer'],
  ['a dropdown of actions', 'focsd-menu'],
  ['a styled `<select>` or custom listbox', 'focsd-select'],
  ['a type-to-filter dropdown', 'focsd-combobox'],
  ['tab buttons that swap panels', 'focsd-tabs'],
  ['expand/collapse sections', 'focsd-accordion'],
  ['a hover/focus hint', 'focsd-tooltip'],
  ['a floating panel anchored to a trigger', 'focsd-popover'],
  ['an on/off toggle', 'focsd-switch'],
  ['a range input', 'focsd-slider'],
  ['a two-thumb min/max range', 'focsd-range-slider'],
  ['a date input with a calendar', 'focsd-date-picker'],
  ['temporary status messages', 'focsd-toaster'],
];

/**
 * @typedef {{ tag: string, summary: string }} IndexEntry
 * @typedef {'create' | 'append' | 'update' | 'unchanged' | 'skip'} Action
 * @typedef {{ path: string, action: Action, reason?: string, lines?: number, write?: () => void }} Plan
 */

/**
 * The first sentence of an element's description, trimmed for a one-line index.
 * @param {unknown} description
 */
export function summarize(description) {
  const text = String(description ?? '')
    .replaceAll(/\s+/g, ' ')
    .trim();

  const sentence = text.match(/^.*?[.;](?=\s|$)/)?.[0] ?? text;
  const clean = sentence.replace(/[.;]$/, '');

  return clean.length > 110 ? `${clean.slice(0, 109).trimEnd()}…` : clean;
}

/**
 * Every element in a manifest, sorted by tag.
 * @param {{ modules?: { declarations?: { tagName?: string, description?: string, summary?: string }[] }[] }} manifest
 * @returns {IndexEntry[]}
 */
export function elementIndex(manifest) {
  /** @type {Map<string, string>} */
  const seen = new Map();

  for (const m of manifest.modules ?? [])
    for (const d of m.declarations ?? []) if (d.tagName && !seen.has(d.tagName)) seen.set(d.tagName, summarize(d.summary || d.description));

  return [...seen].map(([tag, summary]) => ({ tag, summary })).toSorted((a, b) => a.tag.localeCompare(b.tag));
}

/**
 * Wrap text in the markers.
 * @param {string} body
 */
const block = (body) => `${START}\n${NOTE}\n${body.trim()}\n${END}`;

/**
 * The sections of the shipped consumer AGENTS.md (from its first \`## \`): its title and intro are
 * dropped, the skill has its own.
 * @param {string} agents
 */
const guideBody = (agents) => {
  const lf = toLf(agents);
  const at = lf.indexOf('\n## ');

  return at < 0 ? lf : lf.slice(at + 1);
};

/**
 * The skill file text.
 * @param {{ skillTemplate: string, agents: string, index: IndexEntry[], version: string, site: string }} input
 */
function skillText({ skillTemplate, agents, index, version, site }) {
  const front = toLf(skillTemplate).match(/^---\n[\s\S]*?\n---\n/)?.[0];

  if (!front) throw new CliError('The shipped SKILL.md has no front matter. Reinstall focsd.');
  const tags = new Set(index.map((e) => e.tag));
  const instead = INSTEAD.flatMap(([what, tag]) => (tags.has(tag) ? [`| ${what} | \`<${tag}>\` |`] : []));

  const body = `# Focsd ${version}

Accessible web components: ${index.length} \`focsd-*\` elements in \`@focsd-dev/components\`. Before you build a control, check whether Focsd has it; focus, keyboard and ARIA are built in.

## Use a Focsd element instead of

| Hand-rolled | Use |
| --- | --- |
${instead.join('\n')}

Run \`npx focsd validate\` to find hand-rolled UI that duplicates a Focsd element.

## Brand presets

Besides \`data-focsd-theme\`, a preset re-brands color, type and radius: import \`@focsd-dev/tokens/presets.css\` (or one file from \`@focsd-dev/tokens/presets/\`) after \`tokens.css\`, then set \`data-focsd-brand="<preset>"\` on \`<html>\`. The preset names are in \`@focsd-dev/tokens/presets.json\`.

${guideBody(agents)}
## Element index

One line per element; the contract is at \`${site}/components/<tag>.md\`. Import one with \`import '@focsd-dev/components/<tag>.js';\` (a part such as \`focsd-tab\` comes with its parent's module).

${index.map((e) => `- \`${e.tag}\`${e.summary ? `: ${e.summary}` : ''}`).join('\n')}
`;

  return `${front}\n${block(body)}\n`;
}

/**
 * The AGENTS.md section.
 * @param {{ version: string, site: string, count: number }} input
 */
export function agentsSection({ version, site, count }) {
  return block(`## Focsd UI components

This project uses Focsd ${version}: ${count} accessible web components (\`focsd-*\` tags, \`@focsd-dev/*\` packages).

- Use a Focsd element instead of hand-rolling UI: \`<focsd-button>\`, not a clickable \`<div>\`; \`<focsd-dialog>\`, not a \`.modal\` div.
- Import once: \`import '@focsd-dev/tokens/tokens.css';\`, then \`import '@focsd-dev/components/focsd-button.js';\` per element (or \`'@focsd-dev/components'\` for all).
- Theme with \`--focsd-*\` tokens, \`data-focsd-theme\` and \`data-focsd-brand\` presets; never style inside shadow roots.
- Read an element's contract before writing its markup: ${site}/components/<tag>.md. Index: ${site}/llms.txt. Full guide: ${site}/AGENTS.md.
- Skill: \`${SKILL_PATH}\`. MCP server: \`claude mcp add focsd -- npx -y @focsd-dev/mcp\`.
- \`npx focsd validate\` flags hand-rolled UI that duplicates a Focsd element.`);
}

/** The CLAUDE.md pointer. */
export const claudeSection = () =>
  block(`Focsd UI components: follow the "Focsd UI components" section of AGENTS.md and the skill at \`${SKILL_PATH}\`.`);

/**
 * Where the markers are in `text`: both once and in order, none, or broken.
 * @param {string} text
 * @returns {{ kind: 'none' } | { kind: 'broken' } | { kind: 'ok', from: number, to: number }}
 */
export function findBlock(text) {
  const starts = text.split(START).length - 1;
  const ends = text.split(END).length - 1;

  if (starts === 0 && ends === 0) return { kind: 'none' };
  const from = text.indexOf(START);
  const to = text.indexOf(END);

  if (starts !== 1 || ends !== 1 || to < from) return { kind: 'broken' };

  return { kind: 'ok', from, to: to + END.length };
}

/**
 * The new text of a file given its current text (null when absent) and the block.
 * `appendable`: whether a file without markers gets the block appended (otherwise it is skipped).
 * @param {string | null} current
 * @param {string} wanted the whole file when created (block, or front matter plus block)
 * @param {string} section the block alone
 * @param {boolean} appendable
 * @returns {{ action: Action, text?: string, reason?: string }}
 */
export function merge(current, wanted, section, appendable) {
  if (current === null) return { action: 'create', text: wanted };
  const eol = eolOf(current);
  const lf = toLf(current);
  const found = findBlock(lf);

  if (found.kind === 'broken') return { action: 'skip', reason: `its ${START} / ${END} markers are unmatched; fix them by hand` };

  if (found.kind === 'none') {
    if (!appendable) return { action: 'skip', reason: 'exists without Focsd markers; it is yours' };
    const gap = lf === '' ? '' : lf.endsWith('\n\n') ? '' : lf.endsWith('\n') ? '\n' : '\n\n';

    return { action: 'append', text: withEol(`${lf}${gap}${section}\n`, eol) };
  }

  const next = `${lf.slice(0, found.from)}${section}${lf.slice(found.to)}`;

  return next === lf ? { action: 'unchanged' } : { action: 'update', text: withEol(next, eol) };
}

/**
 * The current text at `root/path`: null when nothing is there, or a reason to skip when it is not
 * a plain file (a symlink, even a dangling one, or a folder is never written through).
 * @param {string} root
 * @param {string} path
 * @returns {{ text: string | null } | { reason: string }}
 */
function readCurrent(root, path) {
  const full = join(root, path);

  try {
    const stat = lstatSync(full);

    if (stat.isSymbolicLink()) return { reason: 'is a symlink' };

    if (!stat.isFile()) return { reason: 'is not a file' };
  } catch (error) {
    if (/** @type {NodeJS.ErrnoException} */ (error).code === 'ENOENT') return { text: null };

    throw error;
  }

  return { text: readFileSync(full, 'utf8') };
}

/**
 * What `init --agent` would do to each file. Every target is checked to stay inside the project
 * before anything is written, so a bad path fails without a partial write.
 * @param {string} root
 * @param {{ templates: string }} options
 * @returns {Plan[]}
 */
export function planAgent(root, { templates }) {
  const t = loadTemplates(templates);
  const site = String(JSON.parse(t.read('components.package.json')).homepage ?? 'https://focsd.dev').replace(/\/$/, '');
  const index = elementIndex(t.manifest);
  const agents = agentsSection({ version: t.version, site, count: index.length });
  const claude = claudeSection();
  const skill = skillText({ skillTemplate: t.read('SKILL.md'), agents: t.read('AGENTS.md'), index, version: t.version, site });
  const skillSection = skill.slice(skill.indexOf(START)).trimEnd();

  const files = [
    { path: 'AGENTS.md', wanted: `${agents}\n`, section: agents, appendable: true },
    { path: 'CLAUDE.md', wanted: `${claude}\n`, section: claude, appendable: true },
    { path: SKILL_PATH, wanted: skill, section: skillSection, appendable: false },
  ];

  return files.map(({ path, wanted, section, appendable }) => {
    const current = readCurrent(root, path);

    if ('reason' in current) return { path, action: /** @type {Action} */ ('skip'), reason: current.reason };
    const target = inside(root, path);
    const result = merge(current.text, wanted, section, appendable);
    const { text } = result;

    /** @type {Plan} */
    const plan = { path, action: result.action };

    if (result.reason) plan.reason = result.reason;

    if (text !== undefined) {
      plan.lines = section.split('\n').length;
      plan.write = () => writeText(target, text);
    }

    return plan;
  });
}

/** @type {Record<Action, [string, string]>} what each action says: done, and planned (--dry-run) */
const SAY = {
  create: ['✓ created', 'would create'],
  append: ['✓ added the Focsd section to', 'would add the Focsd section to'],
  update: ['✓ updated the Focsd section in', 'would update the Focsd section in'],
  unchanged: ['unchanged', 'unchanged'],
  skip: ['skipped', 'would skip'],
};

/**
 * `init --agent`: plan, write unless `dryRun`, and return the lines to print.
 * @param {string} root
 * @param {{ templates: string, dir?: string, install?: boolean, dryRun?: boolean }} options
 * @returns {string[]}
 */
export function agentInit(root, { templates, dir, install, dryRun = false }) {
  if (dir !== undefined || install) throw new CliError('--agent cannot be combined with --dir or --install.');
  const plans = planAgent(root, { templates });

  if (!dryRun) for (const p of plans) p.write?.();

  const say = (/** @type {Plan} */ p) => {
    const verb = SAY[p.action][dryRun ? 1 : 0];
    const extra = p.reason ? ` (${p.reason})` : dryRun && p.lines ? ` (${p.lines} lines)` : '';

    return `${verb} ${p.path}${extra}`;
  };

  return [...plans.map(say), ...(dryRun ? ['Dry run: nothing was written.'] : []), ...MCP_LINES];
}
