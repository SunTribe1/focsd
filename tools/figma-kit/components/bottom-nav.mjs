/**
 * focsd-bottom-nav and focsd-bottom-nav-item as Figma variants. Mirrors
 * packages/components/src/focsd-bottom-nav.js and focsd-bottom-nav-item.js (the template in
 * packages/primitives/src/nav/bottom-nav-item-base.js): a bar of three to five icon links along the
 * bottom of a phone screen, each with a label under its icon and an optional count badge.
 */
import { border, describe, FOCUS_RING, font, grid, icon, stateLabels, text } from './shared.mjs';

const STATES = ['default', 'hover', 'current', 'focus'];
const BADGES = ['off', 'on'];
const CURRENTS = ['first', 'second', 'third', 'fourth'];

/** The item icon is 1.5rem. */
const ICON_SIZE = 24;

/** 48px touch targets, both ways. */
const TARGET = 48;

/** --focsd-bottom-nav-height: 4rem. Items stretch to the bar's height. */
const BAR_HEIGHT = 64;

/** A phone-width bar. */
const BAR_WIDTH = 375;

/** A lone item: about a quarter of a phone-width bar. */
const ITEM_WIDTH = 88;

/** The badge: 1rem high and at least 1rem wide, 0.1875rem side padding, fully round. */
const BADGE_SIZE = 16;
const BADGE_PAD = 3;

/** The badge count is 0.6875rem. */
const BADGE_TEXT_SIZE = 11;

/** Labels use the label size; the current item adds the label weight. */
const LABEL_FONT = font('label', 'body', 'label');
const CURRENT_FONT = font('label');

/** The bar's items: label, icon, badge count, text property. */
const ITEMS = [
  ['Home', 'home', null, 'Item 1'],
  ['Search', 'search', null, 'Item 2'],
  ['Inbox', 'inbox', '3', 'Item 3'],
  ['Profile', 'user', null, 'Item 4'],
];

/**
 * The icon row. The badge hangs off the icon's top end in code; here it sits beside the icon, and an
 * empty frame of the same width on the other side keeps the icon centered.
 * @param {string} iconName
 * @param {string} color
 * @param {string | null} count
 */
function iconRow(iconName, color, count) {
  if (!count) return icon(iconName, color, ICON_SIZE);

  return {
    type: 'frame',
    name: 'icon row',
    crossAlign: 'MIN',
    children: [
      { type: 'frame', name: 'balance', width: BADGE_SIZE, height: BADGE_SIZE },
      icon(iconName, color, ICON_SIZE),
      {
        type: 'frame',
        name: 'badge',
        padX: BADGE_PAD,
        minWidth: BADGE_SIZE,
        height: BADGE_SIZE,
        radius: BADGE_SIZE / 2,
        fill: 'color/critical-tint',
        stroke: border('color/critical'),
        children: [
          text(count, { name: 'count', textProperty: 'Badge', font: { ...font('label'), size: BADGE_TEXT_SIZE }, fill: 'color/ink' }),
        ],
      },
    ],
  };
}

/**
 * One item.
 * @param {string} state
 * @param {{ label?: string, iconName?: string, count?: string | null, textProperty?: string, height?: number }} [copy]
 */
function itemTree(state, copy = {}) {
  const current = state === 'current';
  const color = state === 'hover' || current ? 'color/ink' : 'color/ink-muted';

  return {
    type: 'frame',
    name: 'bottom nav item',
    direction: 'VERTICAL',
    align: 'CENTER',
    crossAlign: 'CENTER',
    gap: 'dimension/space-1',
    padX: 'dimension/space-2',
    padY: 'dimension/space-1',
    minWidth: TARGET,
    minHeight: copy.height ?? TARGET,
    radius: 'dimension/radius-control',
    fill: state === 'hover' ? 'color/surface-sunk' : null,
    // Current: ink text, the label weight and a bar along the bottom edge, not color alone.
    stroke: current ? { color: 'color/action', width: 'dimension/selection-bar-width', sides: ['Bottom'] } : null,
    rings: state === 'focus' ? FOCUS_RING : [],
    children: [
      iconRow(copy.iconName ?? 'inbox', color, copy.count === undefined ? null : copy.count),
      text(copy.label ?? 'Inbox', {
        name: 'label',
        textProperty: copy.textProperty ?? 'Label',
        font: current ? CURRENT_FONT : LABEL_FONT,
        fill: color,
        align: 'CENTER',
      }),
    ],
  };
}

export const bottomNavItem = {
  name: 'Bottom nav item',
  tag: 'focsd-bottom-nav-item',
  description: describe({
    tag: 'focsd-bottom-nav-item',
    summary: 'one icon link in a focsd-bottom-nav.',
    markup: '<focsd-bottom-nav-item href="/inbox" icon="inbox" label="Inbox" badge="3"></focsd-bottom-nav-item>',
    mapping:
      'State → hover, the current attribute (aria-current="page") and :focus-visible. Badge=on → the badge attribute (Badge is its text). Label → label attribute. The icon → icon attribute or slot="icon".',
    slug: 'bottom-nav',
  }),
  properties: { State: STATES, Badge: BADGES },
  guide: {
    intro: 'State shows how an item reacts; Badge adds a count. In mockups, use State=default, or State=current for the screen you are on.',
    State: { ...stateLabels(STATES), current: 'Current: the screen you are on' },
    Badge: { off: 'No badge', on: 'Count badge: new items' },
  },
  variants: grid({ name: 'State', values: STATES }, { name: 'Badge', values: BADGES }, (state, badge) => ({
    ...itemTree(state, { count: badge === 'on' ? '3' : null }),
    width: ITEM_WIDTH,
  })),
};

/**
 * The bar with one item current.
 * @param {string} which
 */
function barTree(which) {
  const index = CURRENTS.indexOf(which);

  return {
    type: 'frame',
    name: 'bottom nav',
    gap: 'dimension/space-1',
    width: BAR_WIDTH,
    padX: 'dimension/space-1',
    fill: 'color/surface',
    stroke: border('color/edge-quiet', ['Top']),
    children: ITEMS.map(([label, iconName, count, textProperty], i) => ({
      ...itemTree(i === index ? 'current' : 'default', { label, iconName, count, textProperty, height: BAR_HEIGHT }),
      grow: true,
    })),
  };
}

export const bottomNav = {
  name: 'Bottom nav',
  tag: 'focsd-bottom-nav',
  description: describe({
    tag: 'focsd-bottom-nav',
    summary: 'the main destinations of an app as a bar along the bottom of a small screen.',
    markup:
      '<focsd-bottom-nav label="Main" position="fixed">\n  <focsd-bottom-nav-item href="/" icon="home" label="Home" current></focsd-bottom-nav-item>\n  <focsd-bottom-nav-item href="/inbox" icon="inbox" label="Inbox" badge="3"></focsd-bottom-nav-item>\n</focsd-bottom-nav>',
    mapping:
      'Current → which focsd-bottom-nav-item has current. Item 1 to Item 4 are the labels; Badge is the Inbox count. It hides above 768px wide (hide-above). The safe-area inset is not drawn.',
    slug: 'bottom-nav',
  }),
  properties: { Current: CURRENTS },
  guide: {
    intro:
      'Current picks the screen you are on; Item 1 to Item 4 and Badge are editable text. Use it on phone-width screens only. In mockups, use Current=first.',
    Current: { first: 'First item current', second: 'Second item current', third: 'Third item current', fourth: 'Fourth item current' },
  },
  variants: CURRENTS.map((which) => ({ props: { Current: which }, tree: barTree(which) })),
};
