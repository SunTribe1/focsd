/**
 * focsd-spinner as Figma variants. Mirrors packages/components/src/focsd-spinner.js and the size
 * presets in packages/primitives/src/display/spinner-base.js: a ring in the quiet edge color with
 * its top quarter in the action color. The spin is not drawn.
 */
import { arcSvg, circlesSvg } from './arc.mjs';
import { describe } from './shared.mjs';

const SIZES = ['s', 'm', 'l', 'xl'];

/** The size presets: 1rem, 1.5rem (the default), 2.5rem and 3.5rem. */
const PIXELS = { s: 16, m: 24, l: 40, xl: 56 };

/** The ring is max(2px, an eighth of the size) thick. */
const MIN_THICKNESS = 2;
const THICKNESS_SCALE = 8;

/** The colored top border of a round box spans the quarter between the two top diagonals. */
const ARC_FROM = -45;
const ARC_TO = 45;

/**
 * The layer tree of one size.
 * @param {string} size
 */
function tree(size) {
  const pixels = PIXELS[size];
  const thickness = Math.max(MIN_THICKNESS, Math.round(pixels / THICKNESS_SCALE));
  // The stroke is centered on the radius, so the ring's outer edge meets the box.
  const radius = (pixels - thickness) / 2;

  return {
    type: 'frame',
    name: 'spinner',
    width: pixels,
    height: pixels,
    children: [
      { type: 'svg', name: 'track', svg: circlesSvg(pixels, [radius], thickness), color: 'color/edge-quiet', absolute: true, x: 0, y: 0 },
      {
        type: 'svg',
        name: 'arc',
        svg: arcSvg(pixels, { radius, strokeWidth: thickness, from: ARC_FROM, to: ARC_TO }),
        color: 'color/action',
        absolute: true,
        x: 0,
        y: 0,
      },
    ],
  };
}

export const spinner = {
  name: 'Spinner',
  tag: 'focsd-spinner',
  description: describe({
    tag: 'focsd-spinner',
    summary: 'a spinning ring that says something is loading.',
    markup: '<focsd-spinner label="Loading results"></focsd-spinner>',
    mapping: 'Size → size attribute (m is the default). The label attribute names it for screen readers; it is not shown.',
    slug: 'spinner',
  }),
  properties: { Size: SIZES },
  guide: {
    intro: 'Size sets the diameter. It spins in code, or pulses under reduced motion. In mockups, use Size=m.',
    Size: {
      s: 'Small: 16px, inside a button or a line of text',
      m: 'Medium: 24px, the default',
      l: 'Large: 40px, a panel',
      xl: 'Extra large: 56px, a page',
    },
  },
  variants: SIZES.map((size) => ({ props: { Size: size }, tree: tree(size) })),
};
