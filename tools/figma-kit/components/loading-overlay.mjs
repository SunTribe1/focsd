/**
 * focsd-loading-overlay as Figma variants. Mirrors packages/components/src/focsd-loading-overlay.js
 * and the overlay markup in packages/primitives/src/display/loading-overlay-base.js: a translucent
 * surface over the content with a spinner and "Loading". The content here is a sample panel.
 */
import { border, describe, font, FONTS, text } from './shared.mjs';

const ACTIVE = ['on', 'off'];

/** A sample panel size; the overlay covers whatever it wraps. */
const WIDTH = 320;
const HEIGHT = 160;

/** The text width: WIDTH less the space-5 padding on each side. */
const TEXT_WIDTH = WIDTH - 48;

/** The cover is the surface at 80% (color-mix with transparent). */
const COVER_OPACITY = 0.8;

/** A full-size layer over the content. */
const layer = (name, options, children = []) => ({
  type: 'frame',
  name,
  width: WIDTH,
  height: HEIGHT,
  radius: 'dimension/radius-surface',
  absolute: true,
  x: 0,
  y: 0,
  ...options,
  children,
});

/** The spinner and the text, centered over the cover. */
const overlay = [
  layer('cover', { fill: 'color/surface', opacity: COVER_OPACITY }),
  layer('overlay', { direction: 'VERTICAL', align: 'CENTER', crossAlign: 'CENTER', gap: 'dimension/space-2' }, [
    { type: 'instance', component: 'Spinner', props: { Size: 'm' } },
    text('Loading', { name: 'text', textProperty: 'Label', font: font('body', 'label', 'body') }),
  ]),
];

/**
 * The layer tree of one variant.
 * @param {string} active
 */
function tree(active) {
  return {
    type: 'frame',
    name: 'loading overlay',
    direction: 'VERTICAL',
    width: WIDTH,
    height: HEIGHT,
    gap: 'dimension/space-2',
    padX: 'dimension/space-5',
    padY: 'dimension/space-5',
    radius: 'dimension/radius-surface',
    fill: 'color/surface',
    stroke: border('color/edge-quiet'),
    clip: true,
    children: [
      text('Recent orders', { name: 'heading', textProperty: 'Title', font: FONTS.subheading, width: TEXT_WIDTH }),
      text('Orders from the last 30 days appear here.', { name: 'body', textProperty: 'Body', font: FONTS.body, width: TEXT_WIDTH }),
      ...(active === 'on' ? overlay : []),
    ],
  };
}

export const loadingOverlay = {
  name: 'Loading overlay',
  tag: 'focsd-loading-overlay',
  description: describe({
    tag: 'focsd-loading-overlay',
    summary: 'covers content with a spinner while it loads, and blocks it until done.',
    markup: '<focsd-loading-overlay active>\n  <focsd-card>…</focsd-card>\n</focsd-loading-overlay>',
    mapping:
      'Active → the active attribute. Label → the label attribute ("Loading" by default). Title and Body are sample content: the overlay wraps your own. The cover fades in.',
    slug: 'loading-overlay',
  }),
  properties: { Active: ACTIVE },
  guide: {
    intro: 'Active shows the cover over the content. In mockups, put it over the panel that is loading.',
    Active: { on: 'Active: loading, content blocked', off: 'Inactive: content as normal' },
  },
  variants: ACTIVE.map((active) => ({ props: { Active: active }, tree: tree(active) })),
};
