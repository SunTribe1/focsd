/**
 * focsd-skip-link as Figma variants. Mirrors packages/components/src/focsd-skip-link.js and the link
 * colors from packages/primitives/src/styles/link.js: hidden until it has keyboard focus, then a
 * raised box fixed space-3 from the page's top start corner.
 */
import { border, describe, FOCUS_RING, font } from './shared.mjs';

const CONTEXTS = ['alone', 'page'];

/** A sample page corner to place it on. */
const PAGE_WIDTH = 480;
const PAGE_HEIGHT = 160;

/** The link text: body size at the label weight. */
const LINK_FONT = font('body', 'label', 'body');

/** The focused link box. */
const link = {
  type: 'frame',
  name: 'skip link',
  padX: 'dimension/space-4',
  padY: 'dimension/space-3',
  radius: 'dimension/radius-control',
  fill: 'color/surface-raised',
  stroke: border('color/edge'),
  rings: FOCUS_RING,
  children: [
    {
      type: 'text',
      name: 'label',
      text: 'Skip to main content',
      textProperty: 'Label',
      font: LINK_FONT,
      fill: 'color/route',
      underline: true,
    },
  ],
};

/**
 * The link on its own, or over the top start corner of a page.
 * @param {string} context
 */
function tree(context) {
  if (context === 'alone') return link;

  return {
    type: 'frame',
    name: 'page',
    direction: 'VERTICAL',
    width: PAGE_WIDTH,
    height: PAGE_HEIGHT,
    padX: 'dimension/space-3',
    padY: 'dimension/space-3',
    fill: 'color/ground',
    stroke: border('color/edge-quiet'),
    children: [link],
  };
}

export const skipLink = {
  name: 'Skip link',
  tag: 'focsd-skip-link',
  description: describe({
    tag: 'focsd-skip-link',
    summary: 'a link to the main content that shows only when it has keyboard focus.',
    markup: '<focsd-skip-link href="#main"></focsd-skip-link>',
    mapping:
      'Always drawn focused: at rest it is hidden but still read by screen readers. Label → the default text ("Skip to main content") or the slotted text. The shadow is not drawn.',
    slug: 'skip-link',
  }),
  properties: { Context: CONTEXTS },
  guide: {
    intro:
      'Shown as it looks with keyboard focus, the only time it is visible. Put it first on every page. In mockups, use Context=page to show where it appears.',
    Context: { alone: 'The focused link alone', page: 'Over the top corner of a page' },
  },
  variants: CONTEXTS.map((context) => ({ props: { Context: context }, tree: tree(context) })),
};
