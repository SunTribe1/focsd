/**
 * focsd-error-summary as Figma variants. Mirrors packages/components/src/focsd-error-summary.js and
 * the markup in packages/primitives/src/forms/error-summary-base.js: a critical-bordered box with a
 * heading and a list of links to the fields that need fixing.
 */
import { border, describe, font, FONTS, text } from './shared.mjs';

const COUNTS = ['1', '3'];

/** A typical form width; the summary fills its container in code. */
const WIDTH = 480;

/** The list's inline-start padding (space-5) holds the bullet. */
const BULLET_COLUMN = 24;

/** The link width: WIDTH less the space-5 padding on each side and the bullet column. */
const LINK_WIDTH = WIDTH - 48 - BULLET_COLUMN;

/** Sample errors: message, text property. */
const ERRORS = [
  ['Enter your email address', 'Error 1'],
  ['Choose a password of at least 12 characters', 'Error 2'],
  ['Accept the terms to go on', 'Error 3'],
];

/** One list item: the bullet and the link. */
const item = ([message, textProperty]) => ({
  type: 'frame',
  name: 'item',
  crossAlign: 'MIN',
  children: [
    { type: 'frame', name: 'bullet', width: BULLET_COLUMN, children: [text('•', { name: 'marker' })] },
    text(message, {
      name: 'link',
      textProperty,
      font: font('body', 'label', 'body'),
      fill: 'color/critical',
      underline: true,
      width: LINK_WIDTH,
    }),
  ],
});

/**
 * The layer tree of one count.
 * @param {string} count
 */
function tree(count) {
  return {
    type: 'frame',
    name: 'error summary',
    direction: 'VERTICAL',
    width: WIDTH,
    gap: 'dimension/space-3',
    padX: 'dimension/space-5',
    padY: 'dimension/space-5',
    radius: 'dimension/radius-surface',
    fill: 'color/surface',
    stroke: border('color/critical'),
    children: [
      text('There is a problem', { name: 'headline', textProperty: 'Title', font: FONTS.subheading }),
      { type: 'frame', name: 'list', direction: 'VERTICAL', children: ERRORS.slice(0, Number(count)).map(item) },
    ],
  };
}

export const errorSummary = {
  name: 'Error summary',
  tag: 'focsd-error-summary',
  description: describe({
    tag: 'focsd-error-summary',
    summary: 'a list of what to fix in a form, shown at the top after a failed submit.',
    markup: '<form>\n  <focsd-error-summary></focsd-error-summary>\n  …\n</form>',
    mapping:
      "Inside a form it fills itself on submit from each field's error. Title → headline attribute. Error 1 to Error 3 are the messages; each links to its field. Count is how many errors there are.",
    slug: 'error-summary',
  }),
  properties: { Count: COUNTS },
  guide: {
    intro: 'Count is how many fields need fixing. Each item links to its field. In mockups, put it at the top of the form.',
    Count: { 1: 'One error', 3: 'Several errors' },
  },
  variants: COUNTS.map((count) => ({ props: { Count: count }, tree: tree(count) })),
};
