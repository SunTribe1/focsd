/**
 * focsd-menubar and focsd-menubar-item as Figma variants. Mirrors packages/components/src/focsd-menubar.js
 * and focsd-menubar-item.js (the template in packages/primitives/src/nav/menubar-item-base.js): a
 * bordered row of menu triggers, each opening a menu of focsd-menu-item rows on the floating surface
 * from packages/primitives/src/styles/surface.js. The menu rows are Menu item instances.
 */
import { border, describe, FOCUS_RING, FONTS, stateLabels, text } from './shared.mjs';

const STATES = ['default', 'hover', 'open', 'focus'];
const MENUS = ['closed', 'open'];

/** The menu's min-inline-size: 11rem. */
const MENU_MIN_WIDTH = 176;

/** The open menu lines up with its trigger: the bar's space-1 padding plus its 1px border. */
const MENU_OFFSET = 5;

/** The bar's triggers: label, text property. */
const TRIGGERS = [
  ['File', 'Item 1'],
  ['Edit', 'Item 2'],
  ['View', 'Item 3'],
  ['Help', 'Item 4'],
];

/** The File menu's item labels (the Label of each Menu item instance). */
const MENU_ITEMS = ['New file', 'Open…', 'Save'];

/**
 * One trigger. Hover and open share the sunk fill.
 * @param {string} state
 * @param {{ label?: string, textProperty?: string }} [copy]
 */
function triggerTree(state, copy = {}) {
  return {
    type: 'frame',
    name: 'trigger',
    padX: 'dimension/space-3',
    minHeight: 'dimension/control-height',
    radius: 'dimension/radius-control',
    fill: state === 'hover' || state === 'open' ? 'color/surface-sunk' : null,
    rings: state === 'focus' ? FOCUS_RING : [],
    children: [text(copy.label ?? 'File', { name: 'label', textProperty: copy.textProperty ?? 'Label', font: FONTS.label })],
  };
}

export const menubarItem = {
  name: 'Menubar item',
  tag: 'focsd-menubar-item',
  description: describe({
    tag: 'focsd-menubar-item',
    summary: 'one menu trigger in a focsd-menubar.',
    markup: '<focsd-menubar-item label="File">\n  <focsd-menu-item value="new">New file</focsd-menu-item>\n</focsd-menubar-item>',
    mapping:
      'State → hover, aria-expanded (open, set on click or arrow keys) and :focus-visible. Label → label attribute. The menu it opens is drawn in Menubar.',
    slug: 'menubar',
  }),
  properties: { State: STATES },
  guide: {
    intro: 'State shows how a trigger reacts. Draw its open menu from Menubar or Menu. In mockups, use State=default.',
    State: { ...stateLabels(STATES), open: 'Open: its menu is showing' },
  },
  variants: STATES.map((state) => ({ props: { State: state }, tree: triggerTree(state) })),
};

/** The open File menu: Menu item instances on the floating surface. */
const fileMenu = {
  type: 'frame',
  name: 'menu',
  direction: 'VERTICAL',
  minWidth: MENU_MIN_WIDTH,
  padding: { top: 'dimension/space-1', right: 'dimension/space-1', bottom: 'dimension/space-1', left: 'dimension/space-1' },
  radius: 'dimension/radius-surface',
  fill: 'color/surface-raised',
  stroke: border('color/edge'),
  children: MENU_ITEMS.map((label) => ({
    type: 'instance',
    component: 'Menu item',
    props: { State: 'default', Kind: 'plain' },
    texts: { Label: label },
    fillWidth: true,
  })),
};

/**
 * The bar, with the File menu closed or open under its trigger.
 * @param {string} menu
 */
function menubarTree(menu) {
  const open = menu === 'open';

  const bar = {
    type: 'frame',
    name: 'menubar',
    gap: 'dimension/space-1',
    padX: 'dimension/space-1',
    padY: 'dimension/space-1',
    radius: 'dimension/radius-control',
    fill: 'color/surface',
    stroke: border('color/edge-quiet'),
    children: TRIGGERS.map(([label, textProperty], i) => triggerTree(open && i === 0 ? 'open' : 'default', { label, textProperty })),
  };

  if (!open) return bar;

  // The menu floats space-1 under its trigger, which lands about on the bar's outer edge.
  return {
    type: 'frame',
    name: 'menubar (open)',
    direction: 'VERTICAL',
    children: [bar, { type: 'frame', name: 'menu offset', padding: { left: MENU_OFFSET }, children: [fileMenu] }],
  };
}

export const menubar = {
  name: 'Menubar',
  tag: 'focsd-menubar',
  description: describe({
    tag: 'focsd-menubar',
    summary: 'a row of menus, like the File and Edit menus of a desktop app.',
    markup:
      '<focsd-menubar label="Editor">\n  <focsd-menubar-item label="File">\n    <focsd-menu-item value="new">New file</focsd-menu-item>\n  </focsd-menubar-item>\n  <focsd-menubar-item label="Edit">…</focsd-menubar-item>\n</focsd-menubar>',
    mapping:
      'Menu=open → the File menu opened (click, Enter or arrow down). Item 1 to Item 4 are the menu labels; the open menu holds Menu item instances (edit their Label). The shadow is not drawn.',
    slug: 'menubar',
  }),
  properties: { Menu: MENUS },
  guide: {
    intro: 'Menu shows the bar at rest or with its first menu open. Item 1 to Item 4 are editable text. In mockups, use Menu=closed.',
    Menu: { closed: 'All menus closed', open: 'First menu open' },
  },
  variants: MENUS.map((menu) => ({ props: { Menu: menu }, tree: menubarTree(menu) })),
};
