/**
 * focsd-context-menu as Figma variants. Mirrors packages/components/src/focsd-context-menu.js and
 * packages/primitives/src/styles/menu.js (the floating surface from surface.js); the separator
 * mirrors focsd-separator.js. The menu rows are Menu item instances. The target is sample content:
 * any element in the target slot.
 */
import { BORDER, border, describe, FONTS, text } from './shared.mjs';

const MENUS = ['closed', 'open'];

/** A sample target area. */
const TARGET_WIDTH = 360;
const TARGET_HEIGHT = 220;

/** The menu's min-inline-size: 12rem. */
const MENU_MIN_WIDTH = 192;

/** The menu rows: label, Menu item kind. */
const ITEMS = [
  ['Cut', 'plain'],
  ['Copy', 'plain'],
  ['Paste', 'plain'],
];

const DELETE_ITEM = ['Delete', 'critical'];

/** A Menu item instance. */
const item = ([label, kind]) => ({
  type: 'instance',
  component: 'Menu item',
  props: { State: 'default', Kind: kind },
  texts: { Label: label },
  fillWidth: true,
});

/** A focsd-separator between groups of items. */
const separator = {
  type: 'frame',
  name: 'separator',
  direction: 'VERTICAL',
  padY: 'dimension/space-3',
  fillWidth: true,
  children: [{ type: 'frame', name: 'line', height: BORDER, fill: 'color/edge', fillWidth: true }],
};

/** The open menu surface. */
const menuSurface = {
  type: 'frame',
  name: 'menu',
  direction: 'VERTICAL',
  minWidth: MENU_MIN_WIDTH,
  padding: { top: 'dimension/space-1', right: 'dimension/space-1', bottom: 'dimension/space-1', left: 'dimension/space-1' },
  radius: 'dimension/radius-surface',
  fill: 'color/surface-raised',
  stroke: border('color/edge'),
  children: [...ITEMS.map(item), separator, item(DELETE_ITEM)],
};

/**
 * The target area, with the menu open where it was right-clicked.
 * @param {string} menu
 */
function tree(menu) {
  const open = menu === 'open';

  return {
    type: 'frame',
    name: 'context menu',
    direction: 'VERTICAL',
    gap: 'dimension/space-3',
    width: TARGET_WIDTH,
    height: TARGET_HEIGHT,
    padX: 'dimension/space-4',
    padY: 'dimension/space-4',
    radius: 'dimension/radius-surface',
    fill: 'color/surface-sunk',
    stroke: border('color/edge-quiet'),
    children: open
      ? [menuSurface]
      : [
          text('Right-click here, or press Shift+F10.', {
            name: 'target text',
            textProperty: 'Target',
            font: FONTS.small,
            fill: 'color/ink-muted',
          }),
        ],
  };
}

export const contextMenu = {
  name: 'Context menu',
  tag: 'focsd-context-menu',
  description: describe({
    tag: 'focsd-context-menu',
    summary: 'a menu of actions for an area, opened by right-click, Shift+F10 or the Menu key.',
    markup:
      '<focsd-context-menu label="File actions">\n  <div slot="target">…</div>\n  <focsd-menu-item value="copy">Copy</focsd-menu-item>\n  <focsd-separator></focsd-separator>\n  <focsd-menu-item value="delete" variant="critical">Delete</focsd-menu-item>\n</focsd-context-menu>',
    mapping:
      'Menu=open → the menu opened at the pointer (or by keyboard). The gray area stands for the target slot. The rows are Menu item instances (edit their Label). The shadow is not drawn.',
    slug: 'context-menu',
  }),
  properties: { Menu: MENUS },
  guide: {
    intro:
      'Menu shows the target area at rest or with the menu open where it was clicked. Always offer the same actions another way. In mockups, use Menu=open to show the actions.',
    Menu: { closed: 'Closed: the target area', open: 'Open: the menu at the pointer' },
  },
  variants: MENUS.map((menu) => ({ props: { Menu: menu }, tree: tree(menu) })),
};
