/**
 * focsd-dock and focsd-dock-item as Figma variants. Mirrors packages/components/src/focsd-dock.js
 * and focsd-dock-item.js: a raised row of icon items, one selected, with labels under the icons or
 * shown as a tip on hover and focus. Items are drawn directly in the dock (not as instances) so each
 * keeps its own icon.
 */
import { border, describe, FOCUS_RING, font, grid, icon, text } from './shared.mjs';

const STATES = ['default', 'hover', 'selected', 'focus', 'disabled'];
const LABELS = ['hidden', 'shown'];
const SIZES = ['s', 'm', 'l'];

/** Per dock size: icon and label size (1rem/0.6875rem, 1.125rem/0.75rem, 1.5rem/small text). */
const SCALE = { s: [16, 11], m: [18, 12], l: [24, 14] };

/**
 * Item size with labels shown: icon, the 2px gap, the label and space-1 above and below; items are
 * drawn the same width so the selection bar can be placed. With labels hidden an item is the
 * control-height square.
 */
const SHOWN = { s: { width: 56, height: 42 }, m: { width: 64, height: 45 }, l: { width: 76, height: 54 } };
const HIDDEN = { width: 36, height: 36 };

/** The selection bar: 2px tall across the middle 40% of the item. */
const BAR = { height: 2, inset: 0.3 };

/** The gap between icon and label. */
const ICON_GAP = 2;

/** Disabled items fade to 55%. */
const DISABLED_OPACITY = 0.55;

/** The tip sits space-1 under the item. */
const TIP_OFFSET = 4;

/** The items in the Dock set: label, icon, text property; the first is selected. */
const ITEMS = [
  ['Home', 'home', 'Item 1'],
  ['Inbox', 'inbox', 'Item 2'],
  ['Team', 'users', 'Item 3'],
  ['Settings', 'settings', 'Item 4'],
];

/** Fill, ink and edge per state. */
const COLORS = {
  default: [null, 'color/ink-muted', null],
  hover: ['color/surface', 'color/ink', null],
  selected: ['color/surface-raised', 'color/ink', 'color/edge-quiet'],
  focus: [null, 'color/ink-muted', null],
  disabled: [null, 'color/ink-muted', null],
};

/** The label as a tip under the item: ground text on ink, shown on hover and focus while labels are hidden. */
const tip = (label, y, textProperty) => ({
  type: 'frame',
  name: 'tip',
  padX: 'dimension/space-2',
  padY: 'dimension/space-1',
  radius: 'dimension/radius-control',
  fill: 'color/ink',
  absolute: true,
  x: 0,
  y,
  children: [text(label, { name: 'tip text', textProperty, font: font('small', 'label', 'label'), fill: 'color/ground' })],
});

/**
 * One item.
 * @param {string} state
 * @param {string} labels hidden | shown
 * @param {{ size?: string, label?: string, iconName?: string, textProperty?: string }} [options]
 */
function itemTree(state, labels, options = {}) {
  const { size = 'm', label = 'Home', iconName = 'home', textProperty = 'Label' } = options;
  const [fill, ink, edge] = COLORS[state];
  const [iconSize, labelSize] = SCALE[size];
  const shown = labels === 'shown';
  const box = shown ? SHOWN[size] : HIDDEN;
  const showTip = !shown && (state === 'hover' || state === 'focus');

  return {
    type: 'frame',
    name: 'dock item',
    direction: 'VERTICAL',
    crossAlign: 'CENTER',
    align: 'CENTER',
    gap: ICON_GAP,
    ...box,
    radius: 'dimension/radius-control',
    fill,
    stroke: edge ? border(edge) : null,
    rings: state === 'focus' ? FOCUS_RING : [],
    opacity: state === 'disabled' ? DISABLED_OPACITY : 1,
    children: [
      icon(iconName, ink, iconSize),
      ...(shown ? [text(label, { name: 'label', textProperty, font: { ...font('label'), size: labelSize }, fill: ink })] : []),
      ...(state === 'selected'
        ? [
            {
              type: 'frame',
              name: 'selection bar',
              width: Math.round(box.width * (1 - 2 * BAR.inset)),
              height: BAR.height,
              fill: 'color/action',
              absolute: true,
              x: Math.round(box.width * BAR.inset),
              y: box.height - BAR.height,
            },
          ]
        : []),
      ...(showTip ? [tip(label, box.height + TIP_OFFSET, textProperty)] : []),
    ],
  };
}

export const dockItem = {
  name: 'Dock item',
  tag: 'focsd-dock-item',
  description: describe({
    tag: 'focsd-dock-item',
    summary: 'one choice in a focsd-dock: an icon with its label under it or as a tip.',
    markup: '<focsd-dock-item value="inbox" icon="inbox">Inbox</focsd-dock-item>',
    mapping:
      "State → hover, the selected value (aria-checked, set by focsd-dock), :focus-visible and the disabled attribute. Labels → the dock's label-display attribute (hidden is the default: the label shows as a tip on hover and focus). Label → the default slot.",
    slug: 'dock',
  }),
  properties: { State: STATES, Labels: LABELS },
  guide: {
    intro:
      'State shows how an item reacts; Labels shows the label under the icon or as a tip. In mockups, use State=default or State=selected.',
    State: {
      default: 'Default',
      hover: 'Hover',
      selected: 'Selected: the current view',
      focus: 'Focus (keyboard)',
      disabled: 'Disabled',
    },
    Labels: { hidden: 'Hidden: a tip on hover and focus, the default', shown: 'Shown under the icon' },
  },
  variants: grid({ name: 'State', values: STATES }, { name: 'Labels', values: LABELS }, (state, labels) => itemTree(state, labels)),
};

/**
 * The dock: a raised group, space-1 padding and gap, the first item selected.
 * @param {string} size
 * @param {string} labels
 */
function dockTree(size, labels) {
  return {
    type: 'frame',
    name: 'dock',
    direction: 'HORIZONTAL',
    gap: 'dimension/space-1',
    padX: 'dimension/space-1',
    padY: 'dimension/space-1',
    radius: 'dimension/radius-surface',
    fill: 'color/surface-raised',
    stroke: border('color/edge-quiet'),
    children: ITEMS.map(([label, iconName, textProperty], i) =>
      itemTree(i === 0 ? 'selected' : 'default', labels, { size, label, iconName, textProperty }),
    ),
  };
}

export const dock = {
  name: 'Dock',
  tag: 'focsd-dock',
  description: describe({
    tag: 'focsd-dock',
    summary: 'a compact row of icon items for switching between views, one of them selected.',
    markup:
      '<focsd-dock label="View" value="home">\n  <focsd-dock-item value="home" icon="home">Home</focsd-dock-item>\n  <focsd-dock-item value="inbox" icon="inbox">Inbox</focsd-dock-item>\n</focsd-dock>',
    mapping:
      'Size → the size attribute (m is the default). Labels=shown → label-display="shown". Item 1 to Item 4 are the item labels; the first item is selected (value). The shadow is not drawn.',
    slug: 'dock',
  }),
  properties: { Size: SIZES, Labels: LABELS },
  guide: {
    intro: 'Size scales the icons and labels; Labels shows them under the icons or as tips. In mockups, use Size=m.',
    Size: { s: 'Small', m: 'Medium: the default', l: 'Large' },
    Labels: { hidden: 'Labels as tips: the default', shown: 'Labels under the icons' },
  },
  variants: grid({ name: 'Size', values: SIZES }, { name: 'Labels', values: LABELS }, dockTree),
};
