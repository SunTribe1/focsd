/**
 * focsd-menu and focsd-menu-item as Figma variants. Mirrors packages/components/src/focsd-menu-item.js
 * and packages/primitives/src/styles/menu.js (the floating surface from surface.js); the separator
 * mirrors focsd-separator.js. Every value is a variable name from the plan (see plan.mjs).
 */
import { BORDER, border, describe, FONTS, grid, icon, stateLabels, text } from './shared.mjs';

const STATES = ['default', 'hover', 'disabled'];
const KINDS = ['plain', 'icon', 'critical'];
const ICONS = ['with', 'without'];
const ITEM_ICON_SIZE = 16;
const MENU_WIDTH = 220;

/** A lone item is as wide as the menu's 12rem minimum. */
const ITEM_MIN_WIDTH = 192;

/** The items in the Menu set: label, icon, state, kind, text property. */
const ITEMS = [
  ['Rename', 'edit', 'default', 'plain', 'Item 1'],
  ['Duplicate', 'copy', 'default', 'plain', 'Item 2'],
  ['Archive (locked)', 'package', 'disabled', 'plain', 'Item 3'],
];

const DELETE_ITEM = ['Delete', 'trash', 'default', 'critical', 'Item 4'];

/** Text color for an item. */
const itemColor = (state, kind) => {
  if (state === 'disabled') return 'color/ink-muted';

  return kind === 'critical' ? 'color/critical' : 'color/ink';
};

/** Fill per state: hover and keyboard highlight share the sunk surface; disabled is hatched surface. */
const FILLS = { default: null, hover: 'color/surface-sunk', disabled: 'color/surface' };

/**
 * One menu item.
 * @param {string} state
 * @param {string} kind
 * @param {{ label?: string, iconName?: string | null, textProperty?: string }} [copy]
 */
function itemTree(state, kind, copy = {}) {
  const color = itemColor(state, kind);
  const iconName = copy.iconName === undefined ? (kind === 'plain' ? null : 'edit') : copy.iconName;

  return {
    type: 'frame',
    name: 'menu item',
    direction: 'HORIZONTAL',
    align: 'MIN',
    gap: 'dimension/space-2',
    padX: 'dimension/space-3',
    minHeight: 'dimension/control-height',
    radius: 'dimension/radius-control',
    fill: FILLS[state],
    hatch: state === 'disabled' ? 'color/hatch' : null,
    children: [
      ...(iconName ? [icon(iconName, color, ITEM_ICON_SIZE)] : []),
      text(copy.label ?? (kind === 'critical' ? 'Delete' : 'Rename'), {
        name: 'label',
        textProperty: copy.textProperty ?? 'Label',
        font: FONTS.body,
        fill: color,
      }),
    ],
  };
}

export const menuItem = {
  name: 'Menu item',
  tag: 'focsd-menu-item',
  description: describe({
    tag: 'focsd-menu-item',
    summary: 'one action in a focsd-menu.',
    markup: '<focsd-menu-item value="rename" icon="edit">Rename</focsd-menu-item>',
    mapping:
      'State → hover or keyboard highlight (:focus) and the disabled attribute. Kind=icon → the icon attribute or slot="icon"; Kind=critical → variant="critical".',
    slug: 'menu',
  }),
  properties: { State: STATES, Kind: KINDS },
  guide: {
    intro: 'State shows how an item reacts; Kind sets its look. In mockups, use State=default.',
    State: { ...stateLabels(STATES), hover: 'Hover or keyboard highlight' },
    Kind: { plain: 'Plain: text only', icon: 'With a leading icon', critical: 'Critical: deletes or cannot be undone' },
  },
  variants: grid({ name: 'State', values: STATES }, { name: 'Kind', values: KINDS }, (state, kind) => ({
    ...itemTree(state, kind),
    minWidth: ITEM_MIN_WIDTH,
  })),
};

/** A focsd-separator between groups of items. */
const separator = {
  type: 'frame',
  name: 'separator',
  direction: 'VERTICAL',
  padY: 'dimension/space-3',
  fillWidth: true,
  children: [{ type: 'frame', name: 'line', height: BORDER, fill: 'color/edge', fillWidth: true }],
};

/**
 * The menu surface with its items, with or without leading icons.
 * @param {string} icons
 */
function menuTree(icons) {
  const item = ([label, iconName, state, kind, textProperty]) => ({
    ...itemTree(state, kind, { label, iconName: icons === 'with' ? iconName : null, textProperty }),
    fillWidth: true,
  });

  return {
    type: 'frame',
    name: 'menu',
    direction: 'VERTICAL',
    width: MENU_WIDTH,
    padding: { top: 'dimension/space-1', right: 'dimension/space-1', bottom: 'dimension/space-1', left: 'dimension/space-1' },
    radius: 'dimension/radius-surface',
    fill: 'color/surface-raised',
    stroke: border('color/edge'),
    children: [...ITEMS.map(item), separator, item(DELETE_ITEM)],
  };
}

export const menu = {
  name: 'Menu',
  tag: 'focsd-menu',
  description: describe({
    tag: 'focsd-menu',
    summary: 'a list of actions opened from a button.',
    markup:
      '<focsd-menu label="Project actions">\n  <focsd-button slot="trigger">Actions</focsd-button>\n  <focsd-menu-item value="rename">Rename</focsd-menu-item>\n  <focsd-separator></focsd-separator>\n  <focsd-menu-item value="delete" variant="critical">Delete</focsd-menu-item>\n</focsd-menu>',
    mapping: 'Icons=with → each focsd-menu-item has an icon attribute. Item 1 to Item 4 are the item labels. The shadow is not drawn.',
    slug: 'menu',
  }),
  properties: { Icons: ICONS },
  guide: {
    intro: 'The open menu surface; Item 1 to Item 4 are editable text. In mockups, use Icons=without unless every item has an icon.',
    Icons: { with: 'Leading icons', without: 'Text only' },
  },
  variants: ICONS.map((icons) => ({ props: { Icons: icons }, tree: menuTree(icons) })),
};
