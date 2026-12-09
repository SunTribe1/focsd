/**
 * focsd-nav-menu and focsd-nav-item as Figma variants. Mirrors packages/components/src/focsd-nav-menu.js
 * and focsd-nav-item.js (the template in packages/primitives/src/nav/nav-item-base.js): a row of
 * links, where a group opens a floating panel of links (or, in a vertical menu, opens in place). The
 * panel is the floating surface from packages/primitives/src/styles/surface.js.
 */
import { border, describe, FOCUS_RING, FONTS, grid, icon, stateLabels, text } from './shared.mjs';

const STATES = ['default', 'hover', 'current', 'focus'];
const KINDS = ['link', 'group', 'open'];
const ORIENTATIONS = ['horizontal', 'vertical'];
const GROUPS = ['closed', 'open'];

/** The group chevron: 1em of the small text, rounded up to the icon grid. */
const CHEVRON_SIZE = 16;

/** The panel's min-inline-size: 12rem. */
const PANEL_MIN_WIDTH = 192;

/** A vertical menu fills a narrow column (a compact header's drawer). */
const VERTICAL_WIDTH = 240;

/** The links inside the group's panel: label, text property. */
const PANEL_LINKS = [
  ['Analytics', 'Link 1'],
  ['Automation', 'Link 2'],
  ['Integrations', 'Link 3'],
];

/**
 * The link or group trigger.
 * @param {string} state
 * @param {{ group?: boolean, vertical?: boolean, label?: string, textProperty?: string }} [options]
 */
function trigger(state, { group = false, vertical = false, label, textProperty } = {}) {
  const current = state === 'current';
  // A current link carries the selection bar: under it in a row, on its start side in a column.
  const bar = current ? { color: 'color/action', width: 'dimension/selection-bar-width', sides: [vertical ? 'Left' : 'Bottom'] } : null;

  return {
    type: 'frame',
    name: group ? 'trigger' : 'link',
    align: vertical ? 'MIN' : 'CENTER',
    gap: 'dimension/space-1',
    padX: 'dimension/space-3',
    minHeight: 'dimension/control-height',
    radius: 'dimension/radius-control',
    fill: state === 'hover' ? 'color/surface-sunk' : null,
    stroke: bar,
    rings: state === 'focus' ? FOCUS_RING : [],
    fillWidth: vertical,
    children: [
      text(label ?? (group ? 'Products' : 'Pricing'), { name: 'label', textProperty: textProperty ?? 'Label', font: FONTS.label }),
      ...(group ? [icon('chevron-down', 'color/ink', CHEVRON_SIZE)] : []),
    ],
  };
}

/** One slotted link in the panel: route color at body size. */
const panelLink = ([label, textProperty]) => ({
  type: 'frame',
  name: 'panel link',
  align: 'MIN',
  padX: 'dimension/space-3',
  minHeight: 'dimension/control-height',
  radius: 'dimension/radius-control',
  fillWidth: true,
  children: [text(label, { name: 'label', textProperty, font: FONTS.body, fill: 'color/route' })],
});

/**
 * The open group's panel: floating under the trigger, or in place (indented) in a vertical menu.
 * @param {boolean} vertical
 */
function panel(vertical) {
  if (vertical)
    return {
      type: 'frame',
      name: 'panel',
      direction: 'VERTICAL',
      padding: { left: 'dimension/space-4' },
      fillWidth: true,
      children: PANEL_LINKS.map(panelLink),
    };

  return {
    type: 'frame',
    name: 'panel',
    direction: 'VERTICAL',
    minWidth: PANEL_MIN_WIDTH,
    padding: { top: 'dimension/space-1', right: 'dimension/space-1', bottom: 'dimension/space-1', left: 'dimension/space-1' },
    radius: 'dimension/radius-surface',
    fill: 'color/surface-raised',
    stroke: border('color/edge'),
    children: PANEL_LINKS.map(panelLink),
  };
}

/**
 * A group with its panel open: the trigger, then the panel under it.
 * @param {boolean} vertical
 * @param {{ label?: string, textProperty?: string }} [copy]
 */
function openGroup(vertical, copy = {}) {
  return {
    type: 'frame',
    name: 'nav item (open)',
    direction: 'VERTICAL',
    // The floating panel sits space-1 under the trigger; in place it follows straight on.
    gap: vertical ? 0 : 'dimension/space-1',
    fillWidth: vertical,
    children: [trigger('default', { group: true, vertical, ...copy }), panel(vertical)],
  };
}

/**
 * One nav item on its own.
 * @param {string} state
 * @param {string} kind
 */
function itemTree(state, kind) {
  if (kind === 'open') return openGroup(false);

  return trigger(state, { group: kind === 'group' });
}

export const navItem = {
  name: 'Nav item',
  tag: 'focsd-nav-item',
  description: describe({
    tag: 'focsd-nav-item',
    summary: 'one link, or a group of links, in a focsd-nav-menu.',
    markup:
      '<focsd-nav-item href="/pricing" current>Pricing</focsd-nav-item>\n<focsd-nav-item label="Products">\n  <a href="/analytics">Analytics</a>\n</focsd-nav-item>',
    mapping:
      'Kind=link → href; Kind=group → label with links inside; Kind=open → the group with its panel open (click). State → hover, the current attribute (aria-current="page") and :focus-visible. Current and focus apply to links; the open group ignores State.',
    slug: 'nav-menu',
  }),
  properties: { State: STATES, Kind: KINDS },
  guide: {
    intro:
      'State shows how an item reacts; Kind picks a link, a group, or a group with its panel open. In mockups, use State=default, or State=current for the page you are on.',
    State: { ...stateLabels(STATES), current: 'Current: the page you are on' },
    Kind: { link: 'Link', group: 'Group: opens a panel of links', open: 'Group with its panel open' },
  },
  variants: grid({ name: 'State', values: STATES }, { name: 'Kind', values: KINDS }, itemTree),
};

/** The menu's items: label, text property, kind. */
const ITEMS = [
  ['Home', 'Item 1', 'current'],
  ['Products', 'Item 2', 'group'],
  ['Pricing', 'Item 3', 'link'],
  ['Docs', 'Item 4', 'link'],
];

/**
 * The menu in an orientation, with the group closed or open.
 * @param {string} orientation
 * @param {string} group
 */
function menuTree(orientation, group) {
  const vertical = orientation === 'vertical';

  const item = ([label, textProperty, kind]) => {
    if (kind === 'group' && group === 'open') return openGroup(vertical, { label, textProperty });

    return trigger(kind === 'current' ? 'current' : 'default', { group: kind === 'group', vertical, label, textProperty });
  };

  return {
    type: 'frame',
    name: 'nav menu',
    direction: vertical ? 'VERTICAL' : 'HORIZONTAL',
    // Items hang from the top, so an open panel drops below its trigger without moving the others.
    crossAlign: 'MIN',
    gap: 'dimension/space-1',
    width: vertical ? VERTICAL_WIDTH : undefined,
    children: ITEMS.map(item),
  };
}

export const navMenu = {
  name: 'Nav menu',
  tag: 'focsd-nav-menu',
  description: describe({
    tag: 'focsd-nav-menu',
    summary: "a site's main links, with groups that open a panel of more links.",
    markup:
      '<focsd-nav-menu label="Main">\n  <focsd-nav-item href="/" current>Home</focsd-nav-item>\n  <focsd-nav-item label="Products">\n    <a href="/analytics">Analytics</a>\n  </focsd-nav-item>\n  <focsd-nav-item href="/pricing">Pricing</focsd-nav-item>\n</focsd-nav-menu>',
    mapping:
      'Orientation → orientation attribute (horizontal is the default; vertical sets vertical on each item). Group=open → the Products group opened (click). Item 1 to Item 4 and Link 1 to Link 3 are the labels. The shadow is not drawn.',
    slug: 'nav-menu',
  }),
  properties: { Orientation: ORIENTATIONS, Group: GROUPS },
  guide: {
    intro:
      'Orientation sets the direction; Group shows the Products group closed or open. Item and Link labels are editable text. In mockups, use Orientation=horizontal and Group=closed.',
    Orientation: { horizontal: 'Horizontal: a header bar', vertical: 'Vertical: a compact header drawer' },
    Group: { closed: 'Group closed', open: 'Group open: a floating panel, or in place when vertical' },
  },
  variants: grid({ name: 'Orientation', values: ORIENTATIONS }, { name: 'Group', values: GROUPS }, menuTree),
};
