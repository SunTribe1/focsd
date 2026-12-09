/**
 * focsd-tool-call as Figma variants. Mirrors packages/ai/src/tool-call.js: a bordered disclosure
 * whose button shows the tool name in mono, the status as an icon plus a word, and a chevron. Open,
 * it shows the input and (once there is one) the output as JSON on the sunk surface.
 */
import { border, FONTS, grid, icon, text } from './shared.mjs';
import { describeAi, mono } from './ai-parts.mjs';

const STATUSES = ['running', 'done', 'error'];
const OPEN = ['closed', 'open'];

/** A typical width; the element fills its container in code. */
const WIDTH = 400;

/** The code width: WIDTH less the panel's space-3 padding and the pre's space-2 padding on each side. */
const CODE_WIDTH = 360;

/** The icons are 1em of the small text. */
const ICON_SIZE = 14;

/** The panel's bottom: space-3 padding plus the last pre's space-2 margin. */
const PANEL_BOTTOM = 20;

/** The running ring: 0.9em of the small text, a 2px border with one quarter left open. */
const RING_SIZE = 13;

const RING = {
  type: 'svg',
  name: 'ring',
  color: 'color/ink-muted',
  svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${RING_SIZE}" height="${RING_SIZE}" viewBox="0 0 13 13" fill="none" stroke="#000" stroke-width="2"><path d="M6.5 1.5A5 5 0 1 1 1.5 6.5"/></svg>`,
};

/** Per status: [word, status color, icon color, icon name or null for the ring]. */
const STATUS = {
  running: ['running', 'color/ink-muted', 'color/ink-muted', null],
  done: ['done', 'color/ink-muted', 'color/positive', 'check'],
  error: ['failed', 'color/critical', 'color/critical', 'alert-circle'],
};

const SMALL_LABEL = FONTS.label;
const CODE_FONT = mono('small');

/**
 * The disclosure button.
 * @param {string} status
 * @param {string} open
 */
function summary(status, open) {
  const [word, ink, iconInk, iconName] = STATUS[status];

  return {
    type: 'frame',
    name: 'summary',
    gap: 'dimension/space-2',
    padX: 'dimension/space-3',
    minHeight: 'dimension/control-height',
    radius: 'dimension/radius-control',
    fillWidth: true,
    children: [
      // The name takes the free space, which pushes the status to the end.
      text('search_docs', { name: 'name', textProperty: 'Tool name', font: mono('small', 'label'), grow: true }),
      {
        type: 'frame',
        name: 'status',
        gap: 'dimension/space-1',
        children: [iconName ? icon(iconName, iconInk, ICON_SIZE) : RING, text(word, { name: 'word', font: FONTS.small, fill: ink })],
      },
      icon(open === 'open' ? 'chevron-up' : 'chevron-down', 'color/ink', ICON_SIZE),
    ],
  };
}

/**
 * A labeled JSON block.
 * @param {string} label
 * @param {string} value
 */
const block = (label, value, textProperty = label) => ({
  type: 'frame',
  name: label.toLowerCase(),
  direction: 'VERTICAL',
  gap: 'dimension/space-1',
  children: [
    text(label, { name: 'label', font: SMALL_LABEL, fill: 'color/ink-muted' }),
    {
      type: 'frame',
      name: 'pre',
      padX: 'dimension/space-2',
      padY: 'dimension/space-2',
      radius: 'dimension/radius-control',
      fill: 'color/surface-sunk',
      children: [text(value, { name: 'code', textProperty, font: CODE_FONT, width: CODE_WIDTH })],
    },
  ],
});

/**
 * The input and, unless it is still running, the output.
 * @param {string} status
 */
const panel = (status) => ({
  type: 'frame',
  name: 'panel',
  direction: 'VERTICAL',
  // gap space-1 plus the pre's space-2 margin.
  gap: 'dimension/space-3',
  padding: { right: 'dimension/space-3', bottom: PANEL_BOTTOM, left: 'dimension/space-3' },
  children: [
    block('Input', '{\n  "query": "focus ring"\n}'),
    ...(status === 'running'
      ? []
      : [status === 'error' ? block('Output', '"Search index unavailable"', 'Error output') : block('Output', '{\n  "results": 3\n}')]),
  ],
});

/**
 * The layer tree of one variant.
 * @param {string} status
 * @param {string} open
 */
function tree(status, open) {
  return {
    type: 'frame',
    name: 'tool call',
    direction: 'VERTICAL',
    width: WIDTH,
    radius: 'dimension/radius-control',
    stroke: border('color/edge-quiet'),
    children: [summary(status, open), ...(open === 'open' ? [panel(status)] : [])],
  };
}

export const toolCall = {
  name: 'Tool call',
  tag: 'focsd-tool-call',
  description: describeAi({
    tag: 'focsd-tool-call',
    summary: 'a disclosure for one tool the model called, with its status, input and output.',
    markup: '<focsd-tool-call name="search_docs" status="done"></focsd-tool-call>',
    mapping:
      'Status → status attribute (running is the default; the ring spins in code). Open → open attribute. Tool name → name. Input, Output and Error output → the input and output properties, shown as JSON.',
  }),
  properties: { Status: STATUSES, Open: OPEN },
  guide: {
    intro: 'Status shows whether the tool is running, done or failed. Open shows its input and output. In mockups, use Open=closed.',
    Status: { running: 'Running', done: 'Done', error: 'Failed' },
    Open: { closed: 'Closed: the default', open: 'Open: the input and output show' },
  },
  variants: grid({ name: 'Status', values: STATUSES }, { name: 'Open', values: OPEN }, tree),
};
