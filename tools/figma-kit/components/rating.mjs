/**
 * focsd-rating as Figma variants. Mirrors packages/components/src/focsd-rating.js with
 * field-layout.js: the label above a row of five stars, filled in the caution color up to the value.
 */
import { tablerPaths } from '../../../packages/primitives/src/internal/tabler-paths.js';
import { describe, FONTS, frame, grid, icon, text } from './shared.mjs';

const VALUES = ['empty', 'three', 'five'];
const MODES = ['interactive', 'readonly'];
const STARS = 5;
const FILLED = { empty: 0, three: 3, five: 5 };

/** Star icons: 1.5rem when interactive, 1.1rem (about 18px) when read-only. */
const STAR_SIZE = { interactive: 24, readonly: 18 };

/**
 * A filled star: the Tabler outline, stroked and filled in the caution color.
 * @param {number} size
 */
const filledStar = (size) => ({
  type: 'svg',
  name: 'icon/star filled',
  svg: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#000" stroke="#000" stroke-width="2" stroke-linejoin="round"><path d="${tablerPaths.star}"/></svg>`,
  color: 'color/caution',
  fill: 'color/caution',
  width: size,
  height: size,
});

/**
 * One star. Interactive stars are radios with a control-height square target.
 * @param {boolean} filled
 * @param {string} mode
 */
function star(filled, mode) {
  const size = STAR_SIZE[mode];
  const target = mode === 'interactive' ? { minWidth: 'dimension/control-height', minHeight: 'dimension/control-height' } : {};

  return frame('star', { direction: 'HORIZONTAL', align: 'CENTER', radius: 'dimension/radius-control', ...target }, [
    filled ? filledStar(size) : icon('star', 'color/ink-muted', size),
  ]);
}

/**
 * The layer tree of one variant.
 * @param {string} value
 * @param {string} mode
 */
const tree = (value, mode) =>
  frame('rating', { direction: 'VERTICAL', gap: 'dimension/space-1' }, [
    text('Label', { name: 'label', textProperty: 'Label', font: FONTS.label }),
    frame(
      'stars',
      { direction: 'HORIZONTAL', gap: 'dimension/space-1' },
      Array.from({ length: STARS }, (_, i) => star(i < FILLED[value], mode)),
    ),
  ]);

export const rating = {
  name: 'Rating',
  tag: 'focsd-rating',
  description: describe({
    tag: 'focsd-rating',
    summary: 'a star rating people set with a click or the arrow keys, or show read-only.',
    markup: '<focsd-rating label="Your rating" value="3"></focsd-rating>',
    mapping:
      'Label → label attribute. Value → value attribute (0, 3 or 5 of max="5"). Mode=readonly → the readonly attribute (smaller stars, no targets). Hint and messages are not drawn.',
    slug: 'rating',
  }),
  properties: { Value: VALUES, Mode: MODES },
  guide: {
    intro:
      'Value shows how many stars are filled. Mode shows a rating people set or one they only read. In mockups, use Mode=interactive in forms.',
    Value: { empty: 'Empty: no rating yet', three: 'Three of five stars', five: 'Five of five stars' },
    Mode: { interactive: 'Interactive: people pick a star', readonly: 'Read-only: shows a rating' },
  },
  variants: grid({ name: 'Value', values: VALUES }, { name: 'Mode', values: MODES }, tree),
};
