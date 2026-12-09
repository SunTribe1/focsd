/**
 * focsd-image as Figma variants. Mirrors packages/components/src/focsd-image.js and
 * packages/primitives/src/data/image-base.js: a rounded frame on the sunk surface that holds the
 * image, or a warning icon when it fails to load. Also exports the photo placeholder the other
 * display specs use, since the kit cannot draw images.
 */
import { describe, grid, icon } from './shared.mjs';

const RATIOS = ['16:9', '1:1'];
const CONTENTS = ['image', 'fallback'];

/** Sample sizes per ratio; the image fills its container in code. */
const SIZES = { '16:9': [320, 180], '1:1': [200, 200] };

/** The fallback icon is 1.5rem. */
const FALLBACK_ICON_SIZE = 24;

/** The photo glyph in a placeholder. */
const PHOTO_ICON_SIZE = 32;

/**
 * The Tabler "photo" outline (24 × 24), not in the icon set the kit draws from. From Tabler Icons,
 * MIT License, Copyright (c) 2020-2026 Paweł Kuna.
 */
const PHOTO_PATH =
  'M15 8h.01M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12zM3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3';

/** A photo glyph stroked in ink-muted, `size` pixels square. */
export const photoGlyph = (size = PHOTO_ICON_SIZE) => ({
  type: 'svg',
  name: 'photo',
  svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${PHOTO_PATH}"/></svg>`,
  color: 'color/ink-muted',
});

/**
 * A photo placeholder: a frame in a fill with the photo glyph in the middle. Designers fill it with
 * a real image.
 * @param {number} width
 * @param {number} height
 * @param {object} [options] extra frame options (fill, radius, padding, absolute position)
 */
export const photo = (width, height, options = {}) => ({
  type: 'frame',
  name: 'image',
  direction: 'HORIZONTAL',
  width,
  height,
  fill: 'color/surface-sunk',
  clip: true,
  ...options,
  children: [photoGlyph()],
});

/**
 * The layer tree of one variant.
 * @param {string} ratio
 * @param {string} content
 */
function tree(ratio, content) {
  const [width, height] = SIZES[ratio];

  if (content === 'image') return { ...photo(width, height), name: 'frame', radius: 'dimension/radius-surface' };

  return {
    type: 'frame',
    name: 'frame',
    width,
    height,
    radius: 'dimension/radius-surface',
    fill: 'color/surface-sunk',
    clip: true,
    children: [icon('alert-triangle', 'color/ink-muted', FALLBACK_ICON_SIZE)],
  };
}

export const image = {
  name: 'Image',
  tag: 'focsd-image',
  description: describe({
    tag: 'focsd-image',
    summary: 'an image with rounded corners that keeps its space while it loads and shows a warning icon if it fails.',
    markup: '<focsd-image src="/team.jpg" alt="The team at the summer offsite" ratio="16 / 9"></focsd-image>',
    mapping:
      'Ratio → ratio attribute (or width and height). Content=image → src; fill the frame with the picture. Content=fallback → src that fails to load. Always set alt (alt="" when decorative).',
    slug: 'image',
  }),
  properties: { Ratio: RATIOS, Content: CONTENTS },
  guide: {
    intro: 'Ratio sets the shape. Content shows the image or the failed state. In mockups, use Content=image and fill it with a photo.',
    Ratio: { '16:9': '16:9: wide, the common photo shape', '1:1': '1:1: square' },
    Content: { image: 'Image: fill with a photo', fallback: 'Fallback: the image failed to load' },
  },
  variants: grid({ name: 'Ratio', values: RATIOS }, { name: 'Content', values: CONTENTS }, tree),
};
