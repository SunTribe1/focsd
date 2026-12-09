/**
 * focsd-file-changes as Figma variants. Mirrors packages/ai/src/file-changes.js: a title row with the
 * file count and line totals, then one button per changed file with a status letter, the path (folders
 * muted), the added and removed counts and a five-block change bar.
 */
import { border, FOCUS_RING, font, FONTS, stateLabels, text } from './shared.mjs';
import { describeAi, mono } from './ai-parts.mjs';

const STATES = ['default', 'hover', 'focus', 'selected'];

/** A typical width; the element fills its container in code. */
const WIDTH = 440;

/** The status letter's square: 1.4em of the small text. */
const LETTER_SIZE = 20;

/** The change bar: five 0.6em squares (8px) with 2px gaps and 2px corners. */
const BLOCK = { count: 5, size: 8, gap: 2, radius: 2 };

/** The list's 2px gap between files. */
const LIST_GAP = 2;

/** Per status: letter and tone colors [edge and letter, tint]. */
const STATUS = {
  added: ['A', 'color/positive', 'color/positive-tint'],
  modified: ['M', 'color/caution', 'color/caution-tint'],
  deleted: ['D', 'color/critical', 'color/critical-tint'],
  renamed: ['R', 'color/info', 'color/info-tint'],
};

/** The files: folders, file name, status, additions, deletions, text property. */
const FILES = [
  ['src/components/', 'run-list.ts', 'added', 31, 0, 'File 1'],
  ['src/lib/', 'runs.ts', 'modified', 24, 9, 'File 2'],
  ['src/legacy/', 'poller.js', 'deleted', 0, 12, 'File 3'],
  ['docs/', 'runs.md', 'renamed', 3, 0, 'File 4'],
];

const TOTALS = { add: 58, del: 21 };

const SMALL_MONO = mono('small');

/** The title: body size in the subheading weight. */
const TITLE_FONT = font('body', 'subheading', 'body');

/** "+n" and "−n" in the positive and critical colors. */
const counts = (add, del) => [
  text(`+${add}`, { name: 'added', font: SMALL_MONO, fill: 'color/positive' }),
  text(`−${del}`, { name: 'deleted', font: SMALL_MONO, fill: 'color/critical' }),
];

/** The change bar: green for the share of added lines, red for removed ones. */
function changeBar(add, del) {
  const added = Math.round((BLOCK.count * add) / (add + del));

  return {
    type: 'frame',
    name: 'bar',
    gap: BLOCK.gap,
    children: Array.from({ length: BLOCK.count }, (_, i) => ({
      type: 'frame',
      name: i < added ? 'block added' : 'block deleted',
      width: BLOCK.size,
      height: BLOCK.size,
      radius: BLOCK.radius,
      fill: i < added ? 'color/positive' : 'color/critical',
    })),
  };
}

/**
 * One file's button.
 * @param {(string | number)[]} file
 * @param {string} state the row's state
 */
function fileRow([dir, name, status, add, del, textProperty], state) {
  const [letter, tone, tint] = STATUS[status];

  return {
    type: 'frame',
    name: 'file',
    gap: 'dimension/space-3',
    padX: 'dimension/space-2',
    minHeight: 'dimension/control-height',
    radius: 'dimension/radius-control',
    // Hover and the chosen file share one tint.
    fill: state === 'hover' || state === 'selected' ? 'color/surface-sunk' : null,
    rings: state === 'focus' ? FOCUS_RING : [],
    fillWidth: true,
    children: [
      {
        type: 'frame',
        name: 'status',
        width: LETTER_SIZE,
        height: LETTER_SIZE,
        radius: 'dimension/radius-tag',
        fill: tint,
        stroke: border(tone),
        children: [text(letter, { name: 'letter', font: mono('small', 'label'), fill: tone })],
      },
      {
        type: 'frame',
        name: 'path',
        align: 'MIN',
        grow: true,
        children: [
          text(dir, { name: 'dir', font: SMALL_MONO, fill: 'color/ink-muted' }),
          text(name, { name: 'name', textProperty, font: SMALL_MONO }),
        ],
      },
      { type: 'frame', name: 'counts', gap: 'dimension/space-1', children: counts(add, del) },
      changeBar(add, del),
    ],
  };
}

/** The title, file count and totals. */
const header = {
  type: 'frame',
  name: 'header',
  gap: 'dimension/space-2',
  padding: { top: 'dimension/space-1', right: 'dimension/space-2', bottom: 'dimension/space-2', left: 'dimension/space-2' },
  fillWidth: true,
  children: [
    text('Review changes', { name: 'title', textProperty: 'Title', font: TITLE_FONT }),
    // The count takes the free space, which pushes the totals to the end.
    text(`${FILES.length} files`, { name: 'count', font: FONTS.small, fill: 'color/ink-muted', grow: true }),
    { type: 'frame', name: 'totals', gap: 'dimension/space-1', children: counts(TOTALS.add, TOTALS.del) },
  ],
};

/**
 * The layer tree of one variant: the state applies to the second file.
 * @param {string} state
 */
function tree(state) {
  return {
    type: 'frame',
    name: 'file changes',
    direction: 'VERTICAL',
    width: WIDTH,
    padX: 'dimension/space-3',
    padY: 'dimension/space-3',
    radius: 'dimension/radius-surface',
    fill: 'color/surface',
    stroke: border('color/edge-quiet'),
    children: [
      header,
      {
        type: 'frame',
        name: 'list',
        direction: 'VERTICAL',
        gap: LIST_GAP,
        fillWidth: true,
        children: FILES.map((file, i) => fileRow(file, i === 1 ? state : 'default')),
      },
    ],
  };
}

export const fileChanges = {
  name: 'File changes',
  tag: 'focsd-file-changes',
  description: describeAi({
    tag: 'focsd-file-changes',
    summary: 'the files an agent changed, with status, path and line counts; pick one to review it.',
    markup:
      '<focsd-file-changes files=\'[{"path":"src/lib/runs.ts","status":"modified","additions":24,"deletions":9}]\'></focsd-file-changes>',
    mapping:
      'Each row → one entry in files (path, status added|modified|deleted|renamed, additions, deletions); the count, totals and bar are computed. Title → heading attribute (default "Review changes"). State=selected → selected attribute set to that path.',
  }),
  properties: { State: STATES },
  guide: {
    intro: 'State shows how a file row reacts; it is drawn on the second file. In mockups, use State=default.',
    State: { ...stateLabels(STATES), selected: 'Selected: the file being reviewed' },
  },
  variants: STATES.map((state) => ({ props: { State: state }, tree: tree(state) })),
};
