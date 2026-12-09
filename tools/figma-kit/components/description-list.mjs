/**
 * focsd-description-list and focsd-description-item as Figma variants. Mirrors
 * packages/components/src/focsd-description-list.js and focsd-description-item.js: each item puts the
 * muted term beside its description, and stacks them when the item is 24rem wide or less.
 */
import { describe, FONTS } from './shared.mjs';

const LAYOUTS = ['wide', 'narrow'];

/** Sample widths: wide is past the 24rem (384px) container query, narrow is under it. */
const WIDTHS = { wide: 480, narrow: 320 };

/** Wide columns: minmax(8rem, 1fr) 2fr of 480px less the space-3 gap: 156px and 312px. */
const TERM_WIDTH = 156;
const DESCRIPTION_WIDTH = 312;

/** The sample items in the list: term, description, and their text properties. */
const ITEMS = [
  ['Plan', 'Team, billed yearly'],
  ['Seats', '12 of 20 used'],
  ['Renews', 'March 1, 2027'],
];

/**
 * One item: the term and its description, side by side or stacked.
 * @param {string} layout
 */
function itemTree(layout) {
  const wide = layout === 'wide';
  const width = WIDTHS[layout];

  return {
    type: 'frame',
    name: 'description item',
    direction: wide ? 'HORIZONTAL' : 'VERTICAL',
    crossAlign: 'MIN',
    width,
    gap: wide ? 'dimension/space-3' : 'dimension/space-1',
    children: [
      {
        type: 'text',
        name: 'term',
        text: 'Plan',
        textProperty: 'Term',
        font: FONTS.small,
        fill: 'color/ink-muted',
        width: wide ? TERM_WIDTH : width,
      },
      {
        type: 'text',
        name: 'description',
        text: 'Team, billed yearly',
        textProperty: 'Description',
        font: FONTS.body,
        fill: 'color/ink',
        width: wide ? DESCRIPTION_WIDTH : width,
      },
    ],
  };
}

export const descriptionItem = {
  name: 'Description item',
  tag: 'focsd-description-item',
  description: describe({
    tag: 'focsd-description-item',
    summary: 'one term and its description in a focsd-description-list.',
    markup: '<focsd-description-item term="Plan">Team, billed yearly</focsd-description-item>',
    mapping:
      'Term → term attribute. Description → the default slot. Layout follows the item width in code: wide past 24rem, narrow (stacked) at 24rem or less.',
    slug: 'description-list',
  }),
  properties: { Layout: LAYOUTS },
  guide: {
    intro:
      'Layout shows the item wide or stacked; code picks it from the width. Term and Description are editable text. In mockups, match the space you have.',
    Layout: { wide: 'Wide: term beside the description', narrow: 'Narrow: term above, 24rem or less' },
  },
  variants: LAYOUTS.map((layout) => ({ props: { Layout: layout }, tree: itemTree(layout) })),
};

/**
 * The list: description items, space-3 apart.
 * @param {string} layout
 */
function listTree(layout) {
  return {
    type: 'frame',
    name: 'description list',
    direction: 'VERTICAL',
    gap: 'dimension/space-3',
    children: ITEMS.map(([term, text]) => ({
      type: 'instance',
      component: 'Description item',
      props: { Layout: layout },
      texts: { Term: term, Description: text },
    })),
  };
}

export const descriptionList = {
  name: 'Description list',
  tag: 'focsd-description-list',
  description: describe({
    tag: 'focsd-description-list',
    summary: 'a list of terms and their descriptions, such as account details.',
    markup:
      '<focsd-description-list>\n  <focsd-description-item term="Plan">Team, billed yearly</focsd-description-item>\n  <focsd-description-item term="Seats">12 of 20 used</focsd-description-item>\n</focsd-description-list>',
    mapping: 'Each row → a focsd-description-item child. Layout follows the width in code: narrow stacks each term above its description.',
    slug: 'description-list',
  }),
  properties: { Layout: LAYOUTS },
  guide: {
    intro: "Layout shows the list wide or stacked. Edit each item's Term and Description. In mockups, match the space you have.",
    Layout: { wide: 'Wide: terms beside descriptions', narrow: 'Narrow: terms above, 24rem or less' },
  },
  variants: LAYOUTS.map((layout) => ({ props: { Layout: layout }, tree: listTree(layout) })),
};
