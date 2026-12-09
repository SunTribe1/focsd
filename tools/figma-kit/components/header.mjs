/**
 * focsd-header as Figma variants. Mirrors packages/components/src/focsd-header.js: the brand, main
 * and actions slots on one row, and the compact layout with its menu button and the panel that drops
 * below. The brand, links and actions are sample content (actions are Icon button and Avatar
 * instances).
 */
import { border, describe, font, FONTS, icon, text } from './shared.mjs';

const LAYOUTS = ['wide', 'compact', 'compact open'];

/** A desktop and a phone width; the header fills its container in code. */
const WIDTHS = { wide: 960, compact: 375 };

/** The menu button's icon is 1em of its small text. */
const TOGGLE_ICON_SIZE = 16;

/** The main slot's sample links. */
const LINKS = [
  ['Projects', 'Link 1'],
  ['Reports', 'Link 2'],
  ['Team', 'Link 3'],
];

/** The brand slot: a wordmark. */
const brand = text('Northwind', { name: 'brand', textProperty: 'Brand', font: font('body', 'heading', 'body') });

/** The actions slot, space-2 apart. */
const actions = {
  type: 'frame',
  name: 'actions',
  gap: 'dimension/space-2',
  children: [
    { type: 'instance', component: 'Icon button', props: { Variant: 'quiet', State: 'default' } },
    { type: 'instance', component: 'Avatar', props: { Size: 's', Content: 'initials' }, texts: { Initials: 'AL' } },
  ],
};

/**
 * The main slot's links: a row, or a column in the compact panel.
 * @param {boolean} column
 */
const links = (column) =>
  LINKS.map(([label, textProperty]) => ({
    type: 'frame',
    name: 'link',
    minHeight: column ? 'dimension/control-height' : undefined,
    children: [text(label, { name: 'label', textProperty, font: FONTS.label, fill: 'color/route', underline: true })],
  }));

/**
 * The compact menu button: a bordered control with the menu (or close) icon and a small label.
 * @param {boolean} open
 */
const toggle = (open) => ({
  type: 'frame',
  name: 'toggle',
  gap: 'dimension/space-2',
  padX: 'dimension/space-3',
  minHeight: 'dimension/control-height',
  radius: 'dimension/radius-control',
  fill: 'color/surface',
  stroke: border('color/edge'),
  children: [icon(open ? 'x' : 'menu', 'color/ink', TOGGLE_ICON_SIZE), text('Menu', { name: 'toggle-label', font: FONTS.label })],
});

/**
 * @param {string} layout
 */
function tree(layout) {
  const base = {
    type: 'frame',
    name: 'header',
    padY: 'dimension/space-3',
    fill: 'color/surface',
    stroke: border('color/edge-quiet', ['Bottom']),
  };

  if (layout === 'wide')
    return {
      ...base,
      direction: 'HORIZONTAL',
      width: WIDTHS.wide,
      gap: 'dimension/space-4',
      padX: 'dimension/space-5',
      children: [brand, { type: 'frame', name: 'main', gap: 'dimension/space-5', grow: true, children: links(false) }, actions],
    };

  const open = layout === 'compact open';

  return {
    ...base,
    direction: 'VERTICAL',
    width: WIDTHS.compact,
    gap: 'dimension/space-2',
    // Below 480px the header pads space-4 on the sides.
    padX: 'dimension/space-4',
    children: [
      {
        type: 'frame',
        name: 'bar',
        direction: 'HORIZONTAL',
        gap: 'dimension/space-2',
        fillWidth: true,
        children: [{ type: 'frame', name: 'brand slot', grow: true, children: [brand] }, toggle(open), actions],
      },
      ...(open
        ? [
            {
              type: 'frame',
              name: 'main',
              direction: 'VERTICAL',
              padY: 'dimension/space-2',
              stroke: border('color/edge-quiet', ['Top']),
              fillWidth: true,
              children: links(true),
            },
          ]
        : []),
    ],
  };
}

export const header = {
  name: 'Header',
  tag: 'focsd-header',
  description: describe({
    tag: 'focsd-header',
    summary: 'the page banner: a brand, the main navigation and actions, with a menu button on narrow screens.',
    markup:
      '<focsd-header collapse-below="640">\n  <a slot="brand" href="/">Northwind</a>\n  <nav aria-label="Main"><a href="/projects">Projects</a></nav>\n  <focsd-icon-button slot="actions" label="Settings" icon="settings"></focsd-icon-button>\n</focsd-header>',
    mapping:
      'Layout=compact → the compact attribute (set below collapse-below); compact open → the menu button was pressed and the main slot shows. Brand and Link 1 to Link 3 are sample content for the brand and default slots. Add sticky to keep it at the top.',
    slug: 'header',
  }),
  properties: { Layout: LAYOUTS },
  guide: {
    intro:
      'Layout shows the wide header or the compact one for narrow screens. In mockups, use Layout=wide on desktop and Layout=compact on phones.',
    Layout: { wide: 'Wide: everything on one row', compact: 'Compact: menu button, links hidden', 'compact open': 'Compact, menu open' },
  },
  variants: LAYOUTS.map((layout) => ({ props: { Layout: layout }, tree: tree(layout) })),
};
