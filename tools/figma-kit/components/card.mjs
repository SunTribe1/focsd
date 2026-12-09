/**
 * focsd-card as Figma variants. Mirrors packages/components/src/focsd-card.js: a surface with a
 * header, body and footer slot. The header and body here are sample content.
 */
import { border, describe, FONTS, grid } from './shared.mjs';

const VARIANTS = ['outlined', 'sunk'];
const FOOTERS = ['text', 'actions'];

/** A typical card width; the card fills its container in code. */
const WIDTH = 320;

/** The content width: the card less space-5 padding on each side. */
const CONTENT_WIDTH = 272;

const FILLS = { outlined: 'color/surface', sunk: 'color/surface-sunk' };

/** The footer slot: muted small text, or a row of buttons. */
function footer(kind) {
  if (kind === 'text')
    return { type: 'text', name: 'footer', text: 'Updated 2 days ago', textProperty: 'Footer', font: FONTS.small, fill: 'color/ink-muted' };

  return {
    type: 'frame',
    name: 'footer',
    gap: 'dimension/space-2',
    children: [
      { type: 'instance', component: 'Button', props: { Variant: 'action', State: 'default' }, texts: { Label: 'Open' } },
      { type: 'instance', component: 'Button', props: { Variant: 'plain', State: 'default' }, texts: { Label: 'Share' } },
    ],
  };
}

/**
 * The layer tree of one variant.
 * @param {string} variant
 * @param {string} kind
 */
function tree(variant, kind) {
  return {
    type: 'frame',
    name: 'card',
    direction: 'VERTICAL',
    width: WIDTH,
    gap: 'dimension/space-3',
    padX: 'dimension/space-5',
    padY: 'dimension/space-5',
    radius: 'dimension/radius-surface',
    fill: FILLS[variant],
    stroke: border('color/edge-quiet'),
    children: [
      {
        type: 'text',
        name: 'header',
        text: 'Quarterly report',
        textProperty: 'Title',
        font: FONTS.subheading,
        fill: 'color/ink',
        width: CONTENT_WIDTH,
      },
      {
        type: 'text',
        name: 'body',
        text: 'Revenue grew in every region. Read the summary before the review meeting.',
        textProperty: 'Body',
        font: FONTS.body,
        fill: 'color/ink',
        width: CONTENT_WIDTH,
      },
      footer(kind),
    ],
  };
}

export const card = {
  name: 'Card',
  tag: 'focsd-card',
  description: describe({
    tag: 'focsd-card',
    summary: 'a surface that groups a header, content and a footer.',
    markup:
      '<focsd-card><h3 slot="header">Quarterly report</h3><p>Revenue grew.</p><span slot="footer">Updated 2 days ago</span></focsd-card>',
    mapping:
      'Variant → variant attribute (outlined is the default). Title → the header slot. Body → the default slot. Footer → the footer slot (muted small text, or buttons).',
    slug: 'card',
  }),
  properties: { Variant: VARIANTS, Footer: FOOTERS },
  guide: {
    intro: 'Variant sets the surface. Footer shows the two common footers. In mockups, use Variant=outlined.',
    Variant: { outlined: 'Outlined: the default', sunk: 'Sunk: sits back, for grouped or secondary content' },
    Footer: { text: 'Text: a note or date', actions: 'Actions: buttons' },
  },
  variants: grid({ name: 'Variant', values: VARIANTS }, { name: 'Footer', values: FOOTERS }, tree),
};
