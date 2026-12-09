/**
 * focsd-separator as Figma variants. Mirrors packages/components/src/focsd-separator.js: a 1px line
 * in the edge color, with space-3 of margin across it.
 */
import { BORDER, describe } from './shared.mjs';

const ORIENTATIONS = ['horizontal', 'vertical'];

/** A sample length for the horizontal line; it fills its container in code. */
const LENGTH = 240;

/** The vertical line's min-block-size, 1.25em of 15px body text (18.75px), rounded up. */
const VERTICAL_LENGTH = 20;

/**
 * The layer tree of one orientation: the line inside its margin.
 * @param {string} orientation
 */
function tree(orientation) {
  if (orientation === 'vertical')
    return {
      type: 'frame',
      name: 'separator',
      direction: 'HORIZONTAL',
      padX: 'dimension/space-3',
      children: [{ type: 'frame', name: 'line', width: BORDER, height: VERTICAL_LENGTH, fill: 'color/edge' }],
    };

  return {
    type: 'frame',
    name: 'separator',
    direction: 'VERTICAL',
    width: LENGTH,
    padY: 'dimension/space-3',
    children: [{ type: 'frame', name: 'line', height: BORDER, fill: 'color/edge', fillWidth: true }],
  };
}

export const separator = {
  name: 'Separator',
  tag: 'focsd-separator',
  description: describe({
    tag: 'focsd-separator',
    summary: 'a line that divides groups of content.',
    markup: '<focsd-separator></focsd-separator>',
    mapping:
      'Orientation → orientation attribute (horizontal is the default). The margin around the line is part of the component. Add decorative when the line carries no meaning.',
    slug: 'separator',
  }),
  properties: { Orientation: ORIENTATIONS },
  guide: {
    intro: 'Orientation sets the direction of the line. Stretch it to fit. In mockups, use Orientation=horizontal.',
    Orientation: { horizontal: 'Horizontal: between stacked groups', vertical: 'Vertical: between items in a row' },
  },
  variants: ORIENTATIONS.map((orientation) => ({ props: { Orientation: orientation }, tree: tree(orientation) })),
};
