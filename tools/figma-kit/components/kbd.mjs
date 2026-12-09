/**
 * focsd-kbd as Figma variants. Mirrors packages/components/src/focsd-kbd.js: a key cap in the mono
 * font at 0.85em of the text around it, with a 1px edge and a 2px bottom edge.
 */
import { describe, frame } from './shared.mjs';

const CONTEXTS = ['body', 'small'];

/** 0.85em of the 15px body and 14px small text. */
const SIZES = { body: 13, small: 12 };

/** padding: 0.1em 0.4em at each size, rounded to whole pixels. */
const PADDING = { body: [1, 5], small: [1, 5] };

/** min-inline-size: 1.5em, less the 1px side edges. */
const MIN_WIDTH = { body: 18, small: 16 };

/** border-block-end-width: twice the border width. */
const BOTTOM_EDGE = 2;

/** The inner radius: the 3px tag radius less the 1px edge. */
const INNER_RADIUS = 2;

/**
 * The layer tree of one variant. The edge is the outer frame's fill showing around the cap, since
 * a stroke has one weight for every side.
 * @param {string} context
 */
function tree(context) {
  const [padY, padX] = PADDING[context];

  return frame(
    'kbd',
    {
      direction: 'HORIZONTAL',
      padding: { top: 'dimension/border-width', right: 'dimension/border-width', bottom: BOTTOM_EDGE, left: 'dimension/border-width' },
      radius: 'dimension/radius-tag',
      fill: 'color/edge',
    },
    [
      frame('cap', { direction: 'HORIZONTAL', padX, padY, minWidth: MIN_WIDTH[context], radius: INNER_RADIUS, fill: 'color/surface' }, [
        {
          type: 'text',
          name: 'key',
          text: 'Ctrl',
          textProperty: 'Key',
          font: {
            family: 'fontFamily/font-mono',
            size: SIZES[context],
            weight: 'number/text-body-weight',
            lineHeight: 'number/text-body-line-height',
          },
          fill: 'color/ink',
          align: 'CENTER',
        },
      ]),
    ],
  );
}

export const kbd = {
  name: 'Kbd',
  tag: 'focsd-kbd',
  description: describe({
    tag: 'focsd-kbd',
    summary: 'one key or key combination, as in "press Ctrl".',
    markup: 'Press <focsd-kbd>Ctrl</focsd-kbd> + <focsd-kbd>K</focsd-kbd> to search.',
    mapping: 'Key → the text content. Context → the size of the text around it (the key is 0.85em). Use one per key.',
    slug: 'kbd',
  }),
  properties: { Context: CONTEXTS },
  guide: {
    intro: 'Context matches the text the key sits in; Key is editable. In mockups, use Context=body.',
    Context: { body: 'In body text', small: 'In small text, such as hints' },
  },
  variants: CONTEXTS.map((context) => ({ props: { Context: context }, tree: tree(context) })),
};
