/**
 * focsd-breadcrumb and focsd-breadcrumb-item as Figma variants. Mirrors
 * packages/components/src/focsd-breadcrumb.js and focsd-breadcrumb-item.js (the template in
 * packages/primitives/src/nav/breadcrumb-item-base.js): a wrapping row of links split by a "/"
 * separator, ending in the current page. Every value is a variable name from the plan (see plan.mjs).
 */
import { describe, font, FONTS, grid, icon, text } from './shared.mjs';

const LEVELS = ['2', '3', '4'];
const ICONS = ['off', 'on'];

/** The leading icon is 1em of the small text, rounded up to the icon grid. */
const ICON_SIZE = 16;

/** The links before the current page: label, text property. */
const LINKS = [
  ['Home', 'Level 1'],
  ['Settings', 'Level 2'],
  ['Account', 'Level 3'],
];

/** The list's text is small; the current page uses the label weight. */
const CURRENT_FONT = font('small', 'label', 'small');

/** The "/" between items, hidden before the first item. */
const separator = () => text('/', { name: 'separator', font: FONTS.small, fill: 'color/ink-muted' });

/**
 * One link: route color, underlined, with an optional leading icon.
 * @param {string} label
 * @param {string} textProperty
 * @param {boolean} withIcon
 */
function link(label, textProperty, withIcon) {
  return {
    type: 'frame',
    name: 'link',
    gap: 'dimension/space-1',
    children: [
      ...(withIcon ? [icon('home', 'color/route', ICON_SIZE)] : []),
      text(label, { name: 'label', textProperty, font: FONTS.small, fill: 'color/route', underline: true }),
    ],
  };
}

/**
 * The trail for a depth: the first links, then the current page.
 * @param {string} levels
 * @param {string} icons
 */
function tree(levels, icons) {
  const links = LINKS.slice(0, Number(levels) - 1);

  const items = [
    ...links.map(([label, textProperty], i) => link(label, textProperty, icons === 'on' && i === 0)),
    text('Billing', { name: 'current', textProperty: 'Current', font: CURRENT_FONT, fill: 'color/ink' }),
  ];

  return {
    type: 'frame',
    name: 'breadcrumb',
    gap: 'dimension/space-2',
    children: items.flatMap((item, i) => (i === 0 ? [item] : [separator(), item])),
  };
}

export const breadcrumb = {
  name: 'Breadcrumb',
  tag: 'focsd-breadcrumb',
  description: describe({
    tag: 'focsd-breadcrumb',
    summary: 'the path from the home page to the current page.',
    markup:
      '<focsd-breadcrumb label="Breadcrumb">\n  <focsd-breadcrumb-item href="/" icon="home">Home</focsd-breadcrumb-item>\n  <focsd-breadcrumb-item href="/settings">Settings</focsd-breadcrumb-item>\n  <focsd-breadcrumb-item current>Billing</focsd-breadcrumb-item>\n</focsd-breadcrumb>',
    mapping:
      'Levels → how many focsd-breadcrumb-item elements; the last has current (or no href). Icon=on → icon attribute on the first item. Level 1 to Level 3 and Current are the item labels.',
    slug: 'breadcrumb',
  }),
  properties: { Levels: LEVELS, Icon: ICONS },
  guide: {
    intro:
      'Levels sets how deep the page is; Icon adds a home icon to the first link. Level 1 to Level 3 and Current are editable text. In mockups, use Levels=3 and Icon=off.',
    Levels: { 2: 'Two levels: one link and the current page', 3: 'Three levels', 4: 'Four levels' },
    Icon: { off: 'No icon', on: 'Home icon on the first link' },
  },
  variants: grid({ name: 'Levels', values: LEVELS }, { name: 'Icon', values: ICONS }, tree),
};
