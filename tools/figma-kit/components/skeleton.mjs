/**
 * focsd-skeleton as Figma variants. Mirrors packages/components/src/focsd-skeleton.js: sunk shapes
 * that stand in for content while it loads. The pulse is not drawn.
 */
import { describe } from './shared.mjs';

const FORMS = ['text', 'rect', 'circle'];

/** A typical width; text lines and the rectangle fill their container in code. */
const WIDTH = 240;

/** A text line is 0.9em of the 15px body text. */
const LINE_HEIGHT = 14;

/** The last of several lines is 60% wide. */
const LAST_LINE_WIDTH = WIDTH * 0.6;

/** The sample text skeleton has three lines (the lines attribute). */
const LINES = 3;

/** The rectangle is 6rem tall; the circle 2.5rem. */
const RECT_HEIGHT = 96;
const CIRCLE = 40;

/** One placeholder line. */
const line = (width) => ({
  type: 'frame',
  name: 'skeleton',
  width,
  height: LINE_HEIGHT,
  radius: 'dimension/radius-tag',
  fill: 'color/surface-sunk',
});

/**
 * The layer tree of one form.
 * @param {string} form
 */
function tree(form) {
  if (form === 'rect')
    return {
      type: 'frame',
      name: 'skeleton',
      width: WIDTH,
      height: RECT_HEIGHT,
      radius: 'dimension/radius-surface',
      fill: 'color/surface-sunk',
    };

  if (form === 'circle')
    return { type: 'frame', name: 'skeleton', width: CIRCLE, height: CIRCLE, radius: CIRCLE / 2, fill: 'color/surface-sunk' };

  return {
    type: 'frame',
    name: 'skeleton lines',
    direction: 'VERTICAL',
    gap: 'dimension/space-2',
    children: [...Array.from({ length: LINES - 1 }, () => line(WIDTH)), line(LAST_LINE_WIDTH)],
  };
}

export const skeleton = {
  name: 'Skeleton',
  tag: 'focsd-skeleton',
  description: describe({
    tag: 'focsd-skeleton',
    summary: 'a placeholder shape shown while content loads.',
    markup: '<focsd-skeleton lines="3"></focsd-skeleton>',
    mapping:
      'Type → shape attribute (text is the default). Text shows three lines (lines="3"); the last is 60% wide. Resize to fit the content it stands in for.',
    slug: 'skeleton',
  }),
  properties: { Type: FORMS },
  guide: {
    intro: 'Type matches the content that is loading. It pulses in code. In mockups, resize it to the content it replaces.',
    Type: { text: 'Text: lines of copy', rect: 'Rect: an image or a card', circle: 'Circle: an avatar' },
  },
  variants: FORMS.map((form) => ({ props: { Type: form }, tree: tree(form) })),
};
