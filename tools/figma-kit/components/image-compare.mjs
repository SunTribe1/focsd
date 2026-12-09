/**
 * focsd-image-compare as Figma variants. Mirrors packages/components/src/focsd-image-compare.js and
 * packages/primitives/src/display/image-compare-base.js: the after image under the before image,
 * clipped at the divider, with a round slider handle in the middle.
 */
import { describe, FOCUS_RING, grid, stateLabels } from './shared.mjs';
import { photo } from './image.mjs';

const ORIENTATIONS = ['horizontal', 'vertical'];
const STATES = ['default', 'focus'];

/** A sample size; the figure fills its container in code. */
const WIDTH = 320;
const HEIGHT = 200;

/** The handle is the inner control size (28px at the default density, never under the 24px target). */
const HANDLE = 28;

/** The divider: a 2px line in the surface color with a 1px edge on each side (a box shadow in code). */
const DIVIDER = 4;

/** Where each image's photo glyph sits: centered in its own half. */
const half = (orientation) => (orientation === 'horizontal' ? { left: WIDTH / 2 } : { top: HEIGHT / 2 });

/**
 * The layer tree of one variant. Every layer is placed absolutely, as the images and the divider
 * overlap in code.
 * @param {string} orientation
 * @param {string} state
 */
function tree(orientation, state) {
  const horizontal = orientation === 'horizontal';

  return {
    type: 'frame',
    name: 'figure',
    width: WIDTH,
    height: HEIGHT,
    radius: 'dimension/radius-surface',
    clip: true,
    children: [
      { ...photo(WIDTH, HEIGHT, { padding: half(orientation) }), name: 'after', absolute: true, x: 0, y: 0 },
      {
        ...photo(horizontal ? WIDTH / 2 : WIDTH, horizontal ? HEIGHT : HEIGHT / 2, { fill: 'color/edge-quiet' }),
        name: 'before',
        absolute: true,
        x: 0,
        y: 0,
      },
      {
        type: 'frame',
        name: 'divider',
        width: horizontal ? DIVIDER : WIDTH,
        height: horizontal ? HEIGHT : DIVIDER,
        fill: 'color/surface',
        stroke: { color: 'color/edge', width: 1, sides: horizontal ? ['Left', 'Right'] : ['Top', 'Bottom'] },
        absolute: true,
        x: horizontal ? WIDTH / 2 - DIVIDER / 2 : 0,
        y: horizontal ? 0 : HEIGHT / 2 - DIVIDER / 2,
      },
      {
        type: 'frame',
        name: 'handle',
        width: 'dimension/control-height-inner',
        height: 'dimension/control-height-inner',
        radius: HANDLE / 2,
        fill: 'color/action',
        stroke: { color: 'color/surface', width: 2 },
        rings: state === 'focus' ? FOCUS_RING : [],
        absolute: true,
        x: WIDTH / 2 - HANDLE / 2,
        y: HEIGHT / 2 - HANDLE / 2,
      },
    ],
  };
}

export const imageCompare = {
  name: 'Image compare',
  tag: 'focsd-image-compare',
  description: describe({
    tag: 'focsd-image-compare',
    summary: 'two images stacked, with a slider that reveals more of one or the other.',
    markup:
      '<focsd-image-compare label="Kitchen before and after">\n  <img slot="before" src="/before.jpg" alt="Kitchen before" />\n  <img slot="after" src="/after.jpg" alt="Kitchen after" />\n</focsd-image-compare>',
    mapping:
      'Orientation → orientation attribute (horizontal is the default). The divider is at position (50 is the default). State=focus → the handle focused from the keyboard. Fill before and after with photos.',
    slug: 'image-compare',
  }),
  properties: { Orientation: ORIENTATIONS, State: STATES },
  guide: {
    intro: 'Orientation sets the slide direction. State shows the focused handle. In mockups, use State=default and fill both images.',
    Orientation: { horizontal: 'Horizontal: before on the left', vertical: 'Vertical: before on top' },
    State: stateLabels(STATES),
  },
  variants: grid({ name: 'Orientation', values: ORIENTATIONS }, { name: 'State', values: STATES }, tree),
};
