/**
 * focsd-app-shell as Figma variants. Mirrors packages/components/src/focsd-app-shell.js: the header,
 * sidebar, main and footer grid, and the compact layout where a menu button opens the sidebar as a
 * drawer on the start edge. The header is a Header instance; the sidebar and main content are sample
 * content for their slots.
 */
import { closeButton } from './overlay-parts.mjs';
import { border, describe, FONTS, icon, text } from './shared.mjs';

const LAYOUTS = ['wide', 'compact', 'drawer open'];

/** A laptop and a phone screen. */
const SCREENS = { wide: { width: 1024, height: 640 }, compact: { width: 375, height: 667 } };

/** A typical sidebar column, and the drawer: min(20rem, 85%) of a 375px screen. */
const SIDEBAR_WIDTH = 240;
const DRAWER_WIDTH = 318;
const NAV_ICON_SIZE = 18;

/** The menu button's icon, at the 20px icon size. */
const TOGGLE_ICON_SIZE = 20;

/** The sample navigation: label, icon; the first is the current page. */
const NAV = [
  ['Projects', 'home'],
  ['Inbox', 'inbox'],
  ['Team', 'users'],
  ['Settings', 'settings'],
];

/** The sidebar slot's sample navigation: the current page has the sunk surface and the action bar. */
const navList = {
  type: 'frame',
  name: 'nav',
  direction: 'VERTICAL',
  gap: 'dimension/space-1',
  padX: 'dimension/space-3',
  padY: 'dimension/space-3',
  fillWidth: true,
  children: NAV.map(([label, iconName], i) => ({
    type: 'frame',
    name: 'nav item',
    direction: 'HORIZONTAL',
    align: 'MIN',
    gap: 'dimension/space-2',
    padX: 'dimension/space-3',
    minHeight: 'dimension/control-height',
    radius: 'dimension/radius-control',
    fill: i === 0 ? 'color/surface-sunk' : null,
    stroke: i === 0 ? { color: 'color/action', width: 'dimension/selection-bar-width', sides: ['Left'] } : null,
    fillWidth: true,
    children: [icon(iconName, i === 0 ? 'color/ink' : 'color/ink-muted', NAV_ICON_SIZE), text(label, { name: 'label', font: FONTS.label })],
  })),
};

/** The main region: space-6 by space-5 padding. */
const main = {
  type: 'frame',
  name: 'main',
  direction: 'VERTICAL',
  gap: 'dimension/space-3',
  padX: 'dimension/space-5',
  padY: 'dimension/space-6',
  grow: true,
  fillWidth: true,
  children: [
    text('Projects', { name: 'page title', textProperty: 'Title', font: FONTS.heading }),
    text('Eight active projects. Pick one to see its tasks and files.', { name: 'page text', textProperty: 'Body', fillWidth: true }),
  ],
};

/**
 * The header row; compact adds the menu button before the Header instance.
 * @param {boolean} compact
 */
function headerRow(compact) {
  const headerInstance = {
    type: 'instance',
    component: 'Header',
    props: { Layout: compact ? 'compact' : 'wide' },
    grow: true,
  };

  return {
    type: 'frame',
    name: 'header',
    direction: 'HORIZONTAL',
    fill: 'color/surface',
    fillWidth: true,
    children: compact
      ? [
          {
            type: 'frame',
            name: 'nav-toggle',
            padding: { left: 'dimension/space-3' },
            children: [
              {
                type: 'frame',
                name: 'button',
                width: 'dimension/control-height',
                height: 'dimension/control-height',
                radius: 'dimension/radius-control',
                fill: 'color/surface',
                stroke: border('color/edge'),
                children: [icon('menu', 'color/ink', TOGGLE_ICON_SIZE)],
              },
            ],
          },
          headerInstance,
        ]
      : [headerInstance],
  };
}

/** The start-edge drawer that holds the sidebar on compact screens, on the scrim. */
const drawerOverlay = {
  type: 'frame',
  name: 'backdrop',
  direction: 'HORIZONTAL',
  crossAlign: 'MIN',
  ...SCREENS.compact,
  fill: 'color/scrim',
  absolute: true,
  x: 0,
  y: 0,
  children: [
    {
      type: 'frame',
      name: 'drawer',
      direction: 'VERTICAL',
      crossAlign: 'MAX',
      width: DRAWER_WIDTH,
      height: SCREENS.compact.height,
      fill: 'color/surface-raised',
      stroke: border('color/edge', ['Right']),
      children: [
        { type: 'frame', name: 'drawer-close', padX: 'dimension/space-3', padY: 'dimension/space-3', children: [closeButton()] },
        navList,
      ],
    },
  ],
};

/** @param {string} layout */
function tree(layout) {
  const compact = layout !== 'wide';
  const screen = compact ? SCREENS.compact : SCREENS.wide;

  const body = compact
    ? main
    : {
        type: 'frame',
        name: 'row',
        direction: 'HORIZONTAL',
        crossAlign: 'MIN',
        fillWidth: true,
        grow: true,
        children: [
          {
            type: 'frame',
            name: 'sidebar',
            direction: 'VERTICAL',
            width: SIDEBAR_WIDTH,
            height: screen.height,
            fill: 'color/surface',
            stroke: border('color/edge-quiet', ['Right']),
            children: [navList],
          },
          { ...main, fillWidth: false },
        ],
      };

  return {
    type: 'frame',
    name: 'app shell',
    direction: 'VERTICAL',
    ...screen,
    fill: 'color/ground',
    clip: true,
    children: [headerRow(compact), body, ...(layout === 'drawer open' ? [drawerOverlay] : [])],
  };
}

export const appShell = {
  name: 'App shell',
  tag: 'focsd-app-shell',
  description: describe({
    tag: 'focsd-app-shell',
    summary: 'the page frame of an app: header, sidebar, main content and footer, with a skip link to the main region.',
    markup:
      '<focsd-app-shell collapse-below="768">\n  <focsd-header slot="header">…</focsd-header>\n  <focsd-sidebar slot="sidebar">…</focsd-sidebar>\n  <h1>Projects</h1>\n</focsd-app-shell>',
    mapping:
      'Layout=compact → the compact attribute (set below collapse-below): the sidebar moves into a drawer behind the menu button. Drawer open → the drawer is open on the scrim. The header is a Header instance; the sidebar, Title and Body are sample content. The footer slot is empty here. The shadow is not drawn.',
    slug: 'app-shell',
  }),
  properties: { Layout: LAYOUTS },
  guide: {
    intro:
      'Layout shows the shell on a wide screen, on a phone, or on a phone with the navigation drawer open. In mockups, use Layout=wide on desktop and Layout=compact on phones.',
    Layout: {
      wide: 'Wide: sidebar beside the main content',
      compact: 'Compact: menu button, no sidebar',
      'drawer open': 'Compact, navigation drawer open',
    },
  },
  variants: LAYOUTS.map((layout) => ({ props: { Layout: layout }, tree: tree(layout) })),
};
