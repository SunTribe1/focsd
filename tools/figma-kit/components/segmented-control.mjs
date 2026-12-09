/**
 * focsd-segment and focsd-segmented-control as Figma variants. Mirrors
 * packages/components/src/focsd-segment.js and focsd-segmented-control.js with field-layout.js: a
 * sunk, bordered track of equal-width segments, the checked one raised with an ink edge.
 */
import { border, describe, FOCUS_RING, font, frame, grid, icon, stateLabels, text } from './shared.mjs';

const STATES = ['default', 'hover', 'selected', 'focus', 'disabled'];
const ICONS = ['off', 'on'];
const SIZES = ['s', 'm', 'l'];
const SELECTED = ['first', 'second', 'third'];

/** min-block-size: max(44px, control-height); 44px is the WCAG 2.5.5 target. Also the min width. */
const SEGMENT_MIN = 44;

/** The icon is 1.15em of the 15px body text. */
const ICON_SIZE = 17;

/** A typical control width; segments share it equally (grid-auto-columns: 1fr). */
const WIDTHS = { s: 300, m: 360, l: 460 };

/** Font size and inline padding per size (--_segment-font and --_segment-pad). */
const SIZE_STYLE = {
  s: ['small', 'dimension/space-3'],
  m: ['body', 'dimension/space-4'],
  l: ['subheading', 'dimension/space-5'],
};

/** The segments in the Segmented control set: label, text property. */
const LABELS = [
  ['List', 'Segment 1'],
  ['Board', 'Segment 2'],
  ['Calendar', 'Segment 3'],
];

/**
 * One segment. Selected is a raised fill, an ink edge and the label weight. Focus lands on the
 * checked segment (roving tab stop), so it is drawn selected with the ring.
 * @param {string} state
 * @param {boolean} withIcon
 * @param {{ size?: string, label?: string, textProperty?: string }} [copy]
 */
function segmentTree(state, withIcon, copy = {}) {
  const selected = state === 'selected' || state === 'focus';
  const color = state === 'disabled' ? 'color/ink-muted' : 'color/ink';
  const [size, padX] = SIZE_STYLE[copy.size ?? 'm'];
  const fills = { hover: 'color/surface', selected: 'color/surface-raised', focus: 'color/surface-raised' };

  return {
    type: 'frame',
    name: 'segment',
    direction: 'HORIZONTAL',
    gap: 'dimension/space-2',
    padX,
    minHeight: SEGMENT_MIN,
    minWidth: SEGMENT_MIN,
    radius: 'dimension/radius-control',
    fill: fills[state] ?? null,
    stroke: selected ? border('color/ink') : null,
    rings: state === 'focus' ? FOCUS_RING : [],
    children: [
      ...(withIcon ? [icon('home', color, ICON_SIZE)] : []),
      text(copy.label ?? 'List', {
        name: 'label',
        textProperty: copy.textProperty ?? 'Label',
        font: font(size, selected ? 'label' : 'body', 'body'),
        fill: color,
      }),
    ],
  };
}

export const segment = {
  name: 'Segment',
  tag: 'focsd-segment',
  description: describe({
    tag: 'focsd-segment',
    summary: 'one option in a focsd-segmented-control.',
    markup: '<focsd-segment value="list" icon="list">List</focsd-segment>',
    mapping:
      'State → hover, aria-checked (set by the control from its value), :focus-visible and the disabled attribute. Icon=on → the icon attribute or slot="icon".',
    slug: 'segmented-control',
  }),
  properties: { State: STATES, Icon: ICONS },
  guide: {
    intro: 'State shows how a segment reacts; Icon adds a leading icon. In mockups, use State=default or State=selected.',
    State: { ...stateLabels(STATES), selected: 'Selected: the checked option', focus: 'Focus (keyboard, on the checked segment)' },
    Icon: { off: 'No icon', on: 'Leading icon' },
  },
  variants: grid({ name: 'State', values: STATES }, { name: 'Icon', values: ICONS }, (state, withIcon) =>
    segmentTree(state, withIcon === 'on'),
  ),
};

/**
 * The label above the track of three segments, with the given one checked.
 * @param {string} size
 * @param {string} selected
 */
const controlTree = (size, selected) =>
  frame('segmented control', { direction: 'VERTICAL', gap: 'dimension/space-1', width: WIDTHS[size] }, [
    text('View', { name: 'label', textProperty: 'Label', font: font('small', 'label') }),
    frame(
      'group',
      {
        direction: 'HORIZONTAL',
        gap: 'dimension/space-1',
        padX: 'dimension/space-1',
        padY: 'dimension/space-1',
        radius: 'dimension/radius-control',
        fill: 'color/surface-sunk',
        stroke: border('color/edge-quiet'),
        fillWidth: true,
      },
      LABELS.map(([label, textProperty], i) => ({
        ...segmentTree(i === SELECTED.indexOf(selected) ? 'selected' : 'default', false, { size, label, textProperty }),
        grow: true,
      })),
    ),
  ]);

export const segmentedControl = {
  name: 'Segmented control',
  tag: 'focsd-segmented-control',
  description: describe({
    tag: 'focsd-segmented-control',
    summary: 'a row of options where exactly one is chosen, like a radio group.',
    markup:
      '<focsd-segmented-control label="View" value="list">\n  <focsd-segment value="list">List</focsd-segment>\n  <focsd-segment value="board">Board</focsd-segment>\n  <focsd-segment value="calendar">Calendar</focsd-segment>\n</focsd-segmented-control>',
    mapping:
      'Size → size attribute (m is the default). Selected → the value attribute. Label → label attribute; Segment 1 to Segment 3 are the segment labels. Below 20rem wide the segments stack.',
    slug: 'segmented-control',
  }),
  properties: { Size: SIZES, Selected: SELECTED },
  guide: {
    intro: 'Size sets the text and padding. Selected picks the checked segment. In mockups, use Size=m.',
    Size: { s: 'Small: dense toolbars', m: 'Medium: the default', l: 'Large: touch-first or hero' },
    Selected: { first: 'First checked', second: 'Second checked', third: 'Third checked' },
  },
  variants: grid({ name: 'Size', values: SIZES }, { name: 'Selected', values: SELECTED }, controlTree),
};
