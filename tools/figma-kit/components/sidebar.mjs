/**
 * focsd-sidebar and focsd-sidebar-item as Figma variants. Mirrors packages/components/src/focsd-sidebar.js
 * and focsd-sidebar-item.js (the templates in packages/primitives/src/nav/sidebar-base.js and
 * sidebar-item-base.js): a column of icon links with a button that collapses it to the icons.
 */
import { border, describe, FOCUS_RING, font, FONTS, grid, icon, stateLabels, text } from './shared.mjs';

const STATES = ['default', 'hover', 'current', 'focus'];
const LAYOUTS = ['expanded', 'collapsed'];

/** The item icon is 1.15rem. */
const ITEM_ICON_SIZE = 18;

/** The toggle's chevron is 1em of the body text, rounded up to the icon grid. */
const TOGGLE_ICON_SIZE = 16;

/** inline-size: 15rem. */
const WIDTH = 240;

/** Collapsed: the control height plus space-2 on each side. */
const COLLAPSED_WIDTH = 52;

/** A sample height; the sidebar runs the height of the page in code. */
const HEIGHT = 400;

/** A lone item is as wide as the expanded sidebar's content box. */
const ITEM_WIDTH = 224;

/** The current item uses the label weight. */
const CURRENT_FONT = font('small', 'label', 'small');

/** The sidebar's items: label, icon, text property. The first is the current page. */
const ITEMS = [
  ['Home', 'home', 'Item 1'],
  ['Inbox', 'inbox', 'Item 2'],
  ['Team', 'users', 'Item 3'],
  ['Projects', 'package', 'Item 4'],
  ['Settings', 'settings', 'Item 5'],
];

/**
 * One item: an icon and a label; collapsed, only the icon (the label stays for screen readers).
 * @param {string} state
 * @param {boolean} collapsed
 * @param {{ label?: string, iconName?: string, textProperty?: string }} [copy]
 */
function itemTree(state, collapsed, copy = {}) {
  const current = state === 'current';

  return {
    type: 'frame',
    name: 'sidebar item',
    align: collapsed ? 'CENTER' : 'MIN',
    gap: 'dimension/space-3',
    // Collapsed, the icon is centered in a control-height square.
    ...(collapsed ? { width: 'dimension/control-height' } : { padX: 'dimension/space-3' }),
    minHeight: 'dimension/control-height',
    radius: 'dimension/radius-control',
    fill: state === 'hover' || current ? 'color/surface-sunk' : null,
    stroke: current ? { color: 'color/action', width: 'dimension/selection-bar-width', sides: ['Left'] } : null,
    rings: state === 'focus' ? FOCUS_RING : [],
    children: [
      icon(copy.iconName ?? 'home', 'color/ink', ITEM_ICON_SIZE),
      ...(collapsed
        ? []
        : [
            text(copy.label ?? 'Home', {
              name: 'label',
              textProperty: copy.textProperty ?? 'Label',
              font: current ? CURRENT_FONT : FONTS.small,
            }),
          ]),
    ],
  };
}

export const sidebarItem = {
  name: 'Sidebar item',
  tag: 'focsd-sidebar-item',
  description: describe({
    tag: 'focsd-sidebar-item',
    summary: 'one icon link in a focsd-sidebar.',
    markup: '<focsd-sidebar-item href="/inbox" icon="inbox">Inbox</focsd-sidebar-item>',
    mapping:
      'State → hover, the current attribute (aria-current="page") and :focus-visible. Layout=collapsed → the sidebar has collapsed (set by focsd-sidebar). The icon → icon attribute or slot="icon".',
    slug: 'sidebar',
  }),
  properties: { State: STATES, Layout: LAYOUTS },
  guide: {
    intro: 'State shows how an item reacts; Layout shows it in an open or collapsed sidebar. In mockups, use State=default.',
    State: { ...stateLabels(STATES), current: 'Current: the page you are on' },
    Layout: { expanded: 'Expanded: icon and label', collapsed: 'Collapsed: icon only' },
  },
  variants: grid({ name: 'State', values: STATES }, { name: 'Layout', values: LAYOUTS }, (state, layout) => ({
    ...itemTree(state, layout === 'collapsed'),
    width: layout === 'collapsed' ? undefined : ITEM_WIDTH,
  })),
};

/**
 * The sidebar, open or collapsed.
 * @param {string} layout
 */
function sidebarTree(layout) {
  const collapsed = layout === 'collapsed';

  return {
    type: 'frame',
    name: 'sidebar',
    direction: 'VERTICAL',
    gap: 'dimension/space-1',
    width: collapsed ? COLLAPSED_WIDTH : WIDTH,
    height: HEIGHT,
    padX: 'dimension/space-2',
    padY: 'dimension/space-2',
    fill: 'color/surface',
    stroke: border('color/edge-quiet', ['Right']),
    children: [
      {
        type: 'frame',
        name: 'toggle row',
        // Open, the collapse button sits at the end; collapsed, centered above the icons.
        align: collapsed ? 'CENTER' : 'MAX',
        fillWidth: true,
        children: [
          {
            type: 'frame',
            name: 'toggle',
            width: 'dimension/control-height',
            height: 'dimension/control-height',
            radius: 'dimension/radius-control',
            fill: 'color/surface',
            stroke: border('color/edge'),
            children: [icon(collapsed ? 'chevron-right' : 'chevron-left', 'color/ink', TOGGLE_ICON_SIZE)],
          },
        ],
      },
      ...ITEMS.map(([label, iconName, textProperty], i) => ({
        ...itemTree(i === 0 ? 'current' : 'default', collapsed, { label, iconName, textProperty }),
        fillWidth: !collapsed,
      })),
    ],
  };
}

export const sidebar = {
  name: 'Sidebar',
  tag: 'focsd-sidebar',
  description: describe({
    tag: 'focsd-sidebar',
    summary: 'app navigation in a side column that collapses to its icons.',
    markup:
      '<focsd-sidebar label="Main">\n  <focsd-sidebar-item href="/" icon="home" current>Home</focsd-sidebar-item>\n  <focsd-sidebar-item href="/inbox" icon="inbox">Inbox</focsd-sidebar-item>\n</focsd-sidebar>',
    mapping:
      'Layout=collapsed → the collapsed attribute (the toggle button flips it). Item 1 to Item 5 are the item labels; the first item has current.',
    slug: 'sidebar',
  }),
  properties: { Layout: LAYOUTS },
  guide: {
    intro: 'Layout shows the sidebar open or collapsed; Item 1 to Item 5 are editable text. In mockups, use Layout=expanded.',
    Layout: { expanded: 'Expanded: 240px, icons and labels', collapsed: 'Collapsed: 52px, icons only' },
  },
  variants: LAYOUTS.map((layout) => ({ props: { Layout: layout }, tree: sidebarTree(layout) })),
};
