/**
 * focsd-hover-card as Figma variants. Mirrors packages/components/src/focsd-hover-card.js: the
 * floating surface from packages/primitives/src/styles/surface.js with small text. The card content
 * (an Avatar instance, a name and a note) is sample markup for the default slot.
 */
import { border, describe, font, FONTS, text } from './shared.mjs';

const VIEWS = ['card', 'below', 'above'];

/** A typical card: the content's width, under the 20rem maximum. */
const CARD_WIDTH = 288;

/** The trigger: a link, underlined in the route color. */
const trigger = text('Ana Lima', { name: 'trigger', textProperty: 'Trigger', fill: 'color/route', underline: true });

/** The card: space-4 padding, space-3 between its children, small text. */
const card = {
  type: 'frame',
  name: 'card',
  direction: 'VERTICAL',
  width: CARD_WIDTH,
  gap: 'dimension/space-3',
  padX: 'dimension/space-4',
  padY: 'dimension/space-4',
  radius: 'dimension/radius-surface',
  fill: 'color/surface-raised',
  stroke: border('color/edge'),
  children: [
    {
      type: 'frame',
      name: 'person',
      direction: 'HORIZONTAL',
      gap: 'dimension/space-3',
      children: [
        { type: 'instance', component: 'Avatar', props: { Size: 'm', Content: 'initials' }, texts: { Initials: 'AL' } },
        {
          type: 'frame',
          name: 'name',
          direction: 'VERTICAL',
          children: [
            text('Ana Lima', { name: 'title', textProperty: 'Title', font: font('small', 'label') }),
            text('Product designer, Lisbon', { name: 'role', textProperty: 'Role', font: FONTS.small, fill: 'color/ink-muted' }),
          ],
        },
      ],
    },
    text('Leads the checkout redesign. Usually replies within a day.', {
      name: 'body',
      textProperty: 'Body',
      font: FONTS.small,
      fillWidth: true,
    }),
  ],
};

/**
 * The card alone, or under (or over) its trigger, space-2 apart.
 * @param {string} view
 */
function tree(view) {
  if (view === 'card') return card;

  return {
    type: 'frame',
    name: 'hover card',
    direction: 'VERTICAL',
    gap: 'dimension/space-2',
    children: view === 'below' ? [trigger, card] : [card, trigger],
  };
}

export const hoverCard = {
  name: 'Hover card',
  tag: 'focsd-hover-card',
  description: describe({
    tag: 'focsd-hover-card',
    summary: 'a preview card shown on hover or keyboard focus of a link. It is never the only way to reach its content.',
    markup:
      '<focsd-hover-card>\n  <a slot="trigger" href="/people/ana">Ana Lima</a>\n  <p>Product designer, Lisbon</p>\n</focsd-hover-card>',
    mapping:
      'View=above → placement="top" (below is the default; it flips when there is no room). Trigger → the slot="trigger" link. Title, Role and Body are sample content for the default slot. The shadow is not drawn.',
    slug: 'hover-card',
  }),
  properties: { View: VIEWS },
  guide: {
    intro: 'View shows the card alone or next to its trigger link. In mockups, use View=below.',
    View: { card: 'Card only', below: 'Below its trigger: the default', above: 'Above its trigger: placement="top"' },
  },
  variants: VIEWS.map((view) => ({ props: { View: view }, tree: tree(view) })),
};
