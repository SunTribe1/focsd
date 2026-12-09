/**
 * focsd-list and focsd-list-item as Figma variants. Mirrors packages/components/src/focsd-list.js and
 * focsd-list-item.js with packages/primitives/src/nav/list-item-base.js: rows on a bordered surface,
 * divided by quiet rules; selectable rows mark the selected one with a bar and bold text, and sortable
 * rows start with a drag handle.
 */
import { border, describe, font, FONTS, grid, icon, stateLabels } from './shared.mjs';

const STATES = ['default', 'hover', 'selected', 'disabled'];
const HANDLES = ['off', 'on'];
const MODES = ['static', 'selectable', 'sortable'];

/** A typical list width; the list fills its container in code. */
const WIDTH = 320;

/** The grip icon, about 1em of body text. */
const GRIP_SIZE = 16;

/** The rows in the List set: label and text property. */
const ITEMS = [
  ['Inbox', 'Item 1'],
  ['Drafts', 'Item 2'],
  ['Sent', 'Item 3'],
  ['Archive', 'Item 4'],
];

/** Fill per state: hover is the sunk surface (selectable lists only); disabled is hatched surface. */
const FILLS = { default: null, hover: 'color/surface-sunk', selected: null, disabled: 'color/surface' };

/** The drag handle: the 24px minimum target around the grip. */
const handle = {
  type: 'frame',
  name: 'handle',
  minWidth: 'dimension/target-min',
  minHeight: 'dimension/target-min',
  radius: 'dimension/radius-control',
  children: [icon('grip', 'color/ink-muted', GRIP_SIZE)],
};

/** The selection bar on the inline start, drawn over the row (an inset box shadow in code). */
const selectionBar = {
  type: 'frame',
  name: 'selection bar',
  width: 'dimension/selection-bar-width',
  height: 'dimension/control-height',
  fill: 'color/action',
  absolute: true,
  x: 0,
  y: 0,
};

/**
 * One row.
 * @param {string} state
 * @param {boolean} withHandle
 * @param {{ label?: string, textProperty?: string, last?: boolean }} [copy]
 */
function itemTree(state, withHandle, copy = {}) {
  const selected = state === 'selected';

  return {
    type: 'frame',
    name: 'list item',
    direction: 'HORIZONTAL',
    align: 'MIN',
    gap: withHandle ? 'dimension/space-2' : undefined,
    padding: { left: withHandle ? 'dimension/space-2' : 'dimension/space-4', right: 'dimension/space-4' },
    minHeight: 'dimension/control-height',
    fill: FILLS[state],
    stroke: copy.last ? null : border('color/edge-quiet', ['Bottom']),
    hatch: state === 'disabled' ? 'color/hatch' : null,
    children: [
      ...(withHandle ? [handle] : []),
      {
        type: 'text',
        name: 'label',
        text: copy.label ?? 'Inbox',
        textProperty: copy.textProperty ?? 'Label',
        font: selected ? font('body', 'label') : FONTS.body,
        fill: state === 'disabled' ? 'color/ink-muted' : 'color/ink',
      },
      ...(selected ? [selectionBar] : []),
    ],
  };
}

export const listItem = {
  name: 'List item',
  tag: 'focsd-list-item',
  description: describe({
    tag: 'focsd-list-item',
    summary: 'one row of a focsd-list.',
    markup: '<focsd-list-item value="inbox">Inbox</focsd-list-item>',
    mapping:
      'State → hover and aria-selected (both in a selectable list only) and the disabled attribute. Handle=on → the row is in a sortable list. Label → the text content.',
    slug: 'list',
  }),
  properties: { State: STATES, Handle: HANDLES },
  guide: {
    intro: 'State shows how a row reacts; Handle adds the drag handle of a sortable list. In mockups, use State=default.',
    State: {
      ...stateLabels(STATES),
      hover: 'Hover (selectable lists only)',
      selected: 'Selected: bar and bold text',
    },
    Handle: { off: 'No handle', on: 'Drag handle: sortable list' },
  },
  variants: grid({ name: 'State', values: STATES }, { name: 'Handle', values: HANDLES }, (state, withHandle) => ({
    ...itemTree(state, withHandle === 'on'),
    width: WIDTH,
  })),
};

/**
 * The list surface with its rows.
 * @param {string} mode
 */
function listTree(mode) {
  return {
    type: 'frame',
    name: 'list',
    direction: 'VERTICAL',
    width: WIDTH,
    radius: 'dimension/radius-surface',
    fill: 'color/surface',
    stroke: border('color/edge-quiet'),
    clip: true,
    children: ITEMS.map(([label, textProperty], i) => ({
      ...itemTree(mode === 'selectable' && i === 0 ? 'selected' : 'default', mode === 'sortable', {
        label,
        textProperty,
        last: i === ITEMS.length - 1,
      }),
      fillWidth: true,
    })),
  };
}

export const list = {
  name: 'List',
  tag: 'focsd-list',
  description: describe({
    tag: 'focsd-list',
    summary: 'a list of rows: static, selectable like a listbox, or sortable by drag or keyboard.',
    markup:
      '<focsd-list label="Folders" selectable value="inbox">\n  <focsd-list-item value="inbox">Inbox</focsd-list-item>\n  <focsd-list-item value="drafts">Drafts</focsd-list-item>\n</focsd-list>',
    mapping:
      'Mode=selectable → selectable attribute (value picks the selected row). Mode=sortable → sortable attribute. Item 1 to Item 4 are the row labels.',
    slug: 'list',
  }),
  properties: { Mode: MODES },
  guide: {
    intro:
      'Mode sets what people can do with the rows; Item 1 to Item 4 are editable text. In mockups, use Mode=static unless rows are picked or reordered.',
    Mode: {
      static: 'Static: rows to read',
      selectable: 'Selectable: one row is picked',
      sortable: 'Sortable: rows can be reordered',
    },
  },
  variants: MODES.map((mode) => ({ props: { Mode: mode }, tree: listTree(mode) })),
};
