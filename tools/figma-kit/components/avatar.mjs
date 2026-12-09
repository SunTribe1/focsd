/**
 * focsd-avatar as Figma variants. Mirrors packages/components/src/focsd-avatar.js: a circle with the
 * name's initials, or an image when `src` loads.
 */
import { border, describe, FONTS, grid, icon } from './shared.mjs';

const SIZES = ['s', 'm', 'l'];
const CONTENTS = ['initials', 'image'];

/** --focsd-avatar-size per size: 1.75rem, 2.5rem, 3.5rem. */
const PIXELS = { s: 28, m: 40, l: 56 };

/** The initials are 0.38 of the avatar size. */
const INITIALS_SCALE = 0.38;

/** The image placeholder's icon, as a share of the avatar size. */
const ICON_SCALE = 0.55;

/** The initials, or a person icon standing in for the photo. */
function content(size, kind) {
  if (kind === 'image') return icon('user', 'color/ink-muted', Math.round(size * ICON_SCALE));

  return {
    type: 'text',
    name: 'initials',
    text: 'AL',
    textProperty: 'Initials',
    font: { ...FONTS.label, size: Math.round(size * INITIALS_SCALE) },
    fill: 'color/ink',
  };
}

/**
 * The layer tree of one variant.
 * @param {string} size
 * @param {string} kind
 */
function tree(size, kind) {
  const pixels = PIXELS[size];

  return {
    type: 'frame',
    name: 'avatar',
    width: pixels,
    height: pixels,
    radius: pixels / 2,
    fill: 'color/surface-sunk',
    stroke: border('color/edge-quiet'),
    clip: true,
    children: [content(pixels, kind)],
  };
}

export const avatar = {
  name: 'Avatar',
  tag: 'focsd-avatar',
  description: describe({
    tag: 'focsd-avatar',
    summary: 'a person shown as a photo, or the initials of their name when there is none.',
    markup: '<focsd-avatar name="Ada Lovelace" src="/ada.jpg"></focsd-avatar>',
    mapping:
      'Size → size attribute (m is the default). Content=initials → no src, or one that fails; the initials come from name. Content=image → src.',
    slug: 'avatar',
  }),
  properties: { Size: SIZES, Content: CONTENTS },
  guide: {
    intro: 'Size sets the diameter. Content shows initials or a photo; fill the image circle with a photo. In mockups, use Size=m.',
    Size: { s: 'Small: 28px, dense lists', m: 'Medium: 40px, the default', l: 'Large: 56px, profiles' },
    Content: { initials: 'Initials: no photo', image: 'Image: fill with a photo' },
  },
  variants: grid({ name: 'Size', values: SIZES }, { name: 'Content', values: CONTENTS }, tree),
};
