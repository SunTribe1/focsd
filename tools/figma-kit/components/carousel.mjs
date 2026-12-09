/**
 * focsd-carousel and focsd-carousel-slide as Figma variants. Mirrors
 * packages/components/src/focsd-carousel.js, focsd-carousel-slide.js and
 * packages/primitives/src/data/carousel-base.js: a bordered surface with the previous and next buttons
 * (and the rotation button with autoplay) above the shown slide.
 */
import { border, describe, FONTS, icon } from './shared.mjs';
import { photo } from './image.mjs';

const CONTENTS = ['text', 'image'];
const AUTOPLAY = ['off', 'on'];

/** A typical carousel width; it fills its container in code. */
const WIDTH = 400;

/** A lone slide is as wide as the carousel's content box (400 less padding and border). */
const SLIDE_WIDTH = 366;

/** The slide's content width: SLIDE_WIDTH less space-4 padding on each side. */
const SLIDE_CONTENT_WIDTH = 334;

/** The slide's min-block-size: 6rem. */
const SLIDE_MIN_HEIGHT = 96;

/** The sample picture's height in an image slide. */
const PHOTO_HEIGHT = 160;

/** The chevrons, about 1em of small text. */
const CHEVRON_SIZE = 16;

/** The slide's caption, or its whole text. */
const caption = {
  type: 'text',
  name: 'text',
  text: 'Free returns for 30 days on every order.',
  textProperty: 'Slide',
  font: FONTS.body,
  fill: 'color/ink',
  width: SLIDE_CONTENT_WIDTH,
};

/**
 * One slide: text, or a picture with its caption.
 * @param {string} content
 */
function slideTree(content) {
  return {
    type: 'frame',
    name: 'slide',
    direction: 'VERTICAL',
    width: SLIDE_WIDTH,
    minHeight: SLIDE_MIN_HEIGHT,
    gap: 'dimension/space-3',
    padX: 'dimension/space-4',
    padY: 'dimension/space-4',
    radius: 'dimension/radius-control',
    fill: 'color/surface-sunk',
    children: [
      ...(content === 'image'
        ? [
            {
              ...photo(SLIDE_CONTENT_WIDTH, PHOTO_HEIGHT, { fill: 'color/edge-quiet', radius: 'dimension/radius-control' }),
              fillWidth: true,
            },
          ]
        : []),
      caption,
    ],
  };
}

export const carouselSlide = {
  name: 'Carousel slide',
  tag: 'focsd-carousel-slide',
  description: describe({
    tag: 'focsd-carousel-slide',
    summary: 'one slide in a focsd-carousel; only the current slide is shown.',
    markup: '<focsd-carousel-slide><p>Free returns for 30 days on every order.</p></focsd-carousel-slide>',
    mapping: 'Content → what you put in the slide: text, or an image and a caption. Slide → the text. Fill the image with a photo.',
    slug: 'carousel',
  }),
  properties: { Content: CONTENTS },
  guide: {
    intro: 'Content shows two common slides; Slide is editable text. In mockups, use the one that fits and fill the image with a photo.',
    Content: { text: 'Text only', image: 'Image with a caption' },
  },
  variants: CONTENTS.map((content) => ({ props: { Content: content }, tree: slideTree(content) })),
};

/** A control button: the control height, bordered, holding an icon or words. */
const control = (name, child) => ({
  type: 'frame',
  name,
  minWidth: 'dimension/control-height',
  minHeight: 'dimension/control-height',
  padX: 'dimension/space-2',
  radius: 'dimension/radius-control',
  fill: 'color/surface',
  stroke: border('color/edge'),
  children: [child],
});

/**
 * The carousel with its controls and the shown slide.
 * @param {string} autoplay
 */
function carouselTree(autoplay) {
  return {
    type: 'frame',
    name: 'carousel',
    direction: 'VERTICAL',
    width: WIDTH,
    gap: 'dimension/space-3',
    padX: 'dimension/space-4',
    padY: 'dimension/space-4',
    radius: 'dimension/radius-surface',
    fill: 'color/surface',
    stroke: border('color/edge-quiet'),
    children: [
      {
        type: 'frame',
        name: 'controls',
        direction: 'HORIZONTAL',
        align: 'MAX',
        gap: 'dimension/space-2',
        fillWidth: true,
        children: [
          ...(autoplay === 'on'
            ? [control('rotation', { type: 'text', name: 'label', text: 'Stop slide rotation', font: FONTS.small, fill: 'color/ink' })]
            : []),
          control('previous', icon('chevron-left', 'color/ink', CHEVRON_SIZE)),
          control('next', icon('chevron-right', 'color/ink', CHEVRON_SIZE)),
        ],
      },
      { type: 'instance', component: 'Carousel slide', props: { Content: 'text' }, fillWidth: true },
    ],
  };
}

export const carousel = {
  name: 'Carousel',
  tag: 'focsd-carousel',
  description: describe({
    tag: 'focsd-carousel',
    summary: 'slides shown one at a time, with previous and next buttons and optional autoplay.',
    markup:
      '<focsd-carousel label="Offers">\n  <focsd-carousel-slide><p>Free returns for 30 days.</p></focsd-carousel-slide>\n  <focsd-carousel-slide><p>Gift wrap on request.</p></focsd-carousel-slide>\n</focsd-carousel>',
    mapping:
      'Each slide → a focsd-carousel-slide child; only the current one shows. Autoplay=on → autoplay attribute (milliseconds), which adds the stop and start button. Swap the slide instance to change it.',
    slug: 'carousel',
  }),
  properties: { Autoplay: AUTOPLAY },
  guide: {
    intro: 'Autoplay adds the button that stops the slides. Edit the slide instance. In mockups, use Autoplay=off.',
    Autoplay: { off: 'No autoplay: people move the slides', on: 'Autoplay: with a stop button' },
  },
  variants: AUTOPLAY.map((autoplay) => ({ props: { Autoplay: autoplay }, tree: carouselTree(autoplay) })),
};
