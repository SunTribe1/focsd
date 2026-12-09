/**
 * focsd-splitter as Figma variants. Mirrors packages/components/src/focsd-splitter.js: two panes
 * (the start and end slots, or focsd-splitter-pane children) and the handle between them, a 2px line
 * with a three-dot grip on each side.
 */
import { border, describe, FOCUS_RING, FONTS, grid, stateLabels, text } from './shared.mjs';

const ORIENTATIONS = ['horizontal', 'vertical'];
const STATES = ['default', 'hover', 'focus'];

/** A typical splitter; the host is at least 8rem tall and fills its container in code. */
const SIZE = { width: 480, height: 240 };

/** The inside, less the 1px border on each side. */
const INNER = { width: SIZE.width - 2, height: SIZE.height - 2 };

/** The line is 2px; each grip is three dots in a 4px by 16px strip, 3px from the line's middle. */
const LINE = 2;
const GRIP_GAP = 2;

/** The start pane's share of the inside, as at value="40". */
const START_SHARE = 0.4;

/** Three dots in a strip, 1.25px radius at a 6px pitch. */
const gripSvg = (vertical) =>
  vertical
    ? '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="4" viewBox="0 0 16 4"><circle cx="3" cy="2" r="1.25" fill="#000"/><circle cx="9" cy="2" r="1.25" fill="#000"/><circle cx="15" cy="2" r="1.25" fill="#000"/></svg>'
    : '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="16" viewBox="0 0 4 16"><circle cx="2" cy="3" r="1.25" fill="#000"/><circle cx="2" cy="9" r="1.25" fill="#000"/><circle cx="2" cy="15" r="1.25" fill="#000"/></svg>';

/**
 * The handle: the full 24px target, the line through its middle and a grip on each side. Hover and
 * focus darken the line and the grip.
 * @param {boolean} vertical
 * @param {string} state
 */
function handle(vertical, state) {
  const active = state !== 'default';

  const grip = {
    type: 'frame',
    name: 'grip',
    opacity: active ? 1 : 0.7,
    children: [{ type: 'svg', name: 'dots', svg: gripSvg(vertical), fill: active ? 'color/ink' : 'color/ink-muted' }],
  };

  const line = {
    type: 'frame',
    name: 'line',
    fill: active ? 'color/ink-muted' : 'color/edge',
    ...(vertical ? { width: INNER.width, height: LINE } : { width: LINE, height: INNER.height }),
  };

  return {
    type: 'frame',
    name: 'separator',
    direction: vertical ? 'VERTICAL' : 'HORIZONTAL',
    crossAlign: 'CENTER',
    align: 'CENTER',
    gap: GRIP_GAP,
    ...(vertical ? { height: 'dimension/target-min', width: INNER.width } : { width: 'dimension/target-min', height: INNER.height }),
    rings: state === 'focus' ? FOCUS_RING : [],
    children: [grip, line, grip],
  };
}

/** One pane with sample content and space-3 padding. */
const pane = (label, textProperty, size) => ({
  type: 'frame',
  name: 'pane',
  direction: 'VERTICAL',
  padX: 'dimension/space-3',
  padY: 'dimension/space-3',
  ...size,
  children: [text(label, { name: 'content', textProperty, font: FONTS.small, fill: 'color/ink-muted' })],
});

/**
 * @param {string} orientation
 * @param {string} state
 */
function tree(orientation, state) {
  const vertical = orientation === 'vertical';

  const start = vertical
    ? { width: INNER.width, height: Math.round(INNER.height * START_SHARE) }
    : { width: Math.round(INNER.width * START_SHARE), height: INNER.height };

  return {
    type: 'frame',
    name: 'splitter',
    direction: vertical ? 'VERTICAL' : 'HORIZONTAL',
    crossAlign: 'MIN',
    ...SIZE,
    radius: 'dimension/radius-surface',
    fill: 'color/surface',
    stroke: border('color/edge-quiet'),
    clip: true,
    children: [pane('Files', 'Start', start), handle(vertical, state), { ...pane('Preview', 'End', {}), grow: true }],
  };
}

export const splitter = {
  name: 'Splitter',
  tag: 'focsd-splitter',
  description: describe({
    tag: 'focsd-splitter',
    summary: 'two or more panes with a handle between them that resizes them by drag or arrow keys.',
    markup:
      '<focsd-splitter label="Resize the file list" value="40">\n  <div slot="start">Files</div>\n  <div slot="end">Preview</div>\n</focsd-splitter>',
    mapping:
      'Orientation=vertical → orientation="vertical" with focsd-splitter-pane children (stacked panes). State → hover and :focus-visible on the handle. Start and End are sample pane content.',
    slug: 'splitter',
  }),
  properties: { Orientation: ORIENTATIONS, State: STATES },
  guide: {
    intro: 'Orientation sets side by side or stacked panes; State shows how the handle reacts. In mockups, use State=default.',
    Orientation: { horizontal: 'Side by side: the default', vertical: 'Stacked' },
    State: stateLabels(STATES),
  },
  variants: grid({ name: 'Orientation', values: ORIENTATIONS }, { name: 'State', values: STATES }, tree),
};
