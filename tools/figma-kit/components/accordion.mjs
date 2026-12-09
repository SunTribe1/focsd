/**
 * focsd-accordion and focsd-accordion-item as Figma variants. Mirrors
 * packages/components/src/focsd-accordion.js and focsd-accordion-item.js, with the trigger and
 * panel from packages/primitives/src/styles/disclosure.js. The accordion holds Accordion item
 * instances.
 */
import { disclosureParts } from './overlay-parts.mjs';
import { border, describe, grid, stateLabels } from './shared.mjs';

const STATES = ['default', 'hover', 'focus', 'disabled'];
const OPEN = ['closed', 'open'];
const EXPANDED = ['none', 'first', 'second'];

/** A typical width; the accordion fills its container in code. */
const WIDTH = 400;

/** The items in the Accordion set: heading and panel text. */
const ITEMS = [
  ['What does the Team plan include?', 'Up to 25 members, shared projects and priority support.'],
  ['Can I change plans later?', 'Yes. Changes apply from your next billing date.'],
  ['How do refunds work?', 'Ask within 30 days of a payment for a full refund.'],
];

/**
 * One item: the heading's trigger, the panel when open, and a quiet line under it.
 * @param {string} state
 * @param {string} open
 */
function itemTree(state, open) {
  return {
    type: 'frame',
    name: 'accordion item',
    direction: 'VERTICAL',
    width: WIDTH,
    stroke: border('color/edge-quiet', ['Bottom']),
    children: disclosureParts(state, open === 'open', {
      summary: ITEMS[0][0],
      summaryProperty: 'Heading',
      body: ITEMS[0][1],
      bodyProperty: 'Panel',
    }),
  };
}

export const accordionItem = {
  name: 'Accordion item',
  tag: 'focsd-accordion-item',
  description: describe({
    tag: 'focsd-accordion-item',
    summary: 'one heading and panel in a focsd-accordion.',
    markup: '<focsd-accordion-item heading="What does the Team plan include?">\n  <p>Up to 25 members.</p>\n</focsd-accordion-item>',
    mapping:
      'Heading → the heading attribute; Panel → the default slot. Open=open → the open attribute. State → hover, :focus-visible and the disabled attribute.',
    slug: 'accordion',
  }),
  properties: { State: STATES, Open: OPEN },
  guide: {
    intro: 'State shows how the heading button reacts; Open shows the panel. In mockups, use State=default.',
    State: stateLabels(STATES),
    Open: { closed: 'Closed', open: 'Open: the panel shows' },
  },
  variants: grid({ name: 'State', values: STATES }, { name: 'Open', values: OPEN }, itemTree),
};

/**
 * The accordion: a quiet line on top, then three items, one of them open (or none).
 * @param {string} expanded
 */
function accordionTree(expanded) {
  const index = EXPANDED.indexOf(expanded) - 1;

  return {
    type: 'frame',
    name: 'accordion',
    direction: 'VERTICAL',
    width: WIDTH,
    stroke: border('color/edge-quiet', ['Top']),
    children: ITEMS.map(([heading, panel], i) => ({
      type: 'instance',
      component: 'Accordion item',
      props: { State: 'default', Open: i === index ? 'open' : 'closed' },
      texts: { Heading: heading, Panel: panel },
    })),
  };
}

export const accordion = {
  name: 'Accordion',
  tag: 'focsd-accordion',
  description: describe({
    tag: 'focsd-accordion',
    summary: 'a stack of headings that each show or hide a panel.',
    markup:
      '<focsd-accordion>\n  <focsd-accordion-item heading="What does the Team plan include?">…</focsd-accordion-item>\n  <focsd-accordion-item heading="Can I change plans later?">…</focsd-accordion-item>\n</focsd-accordion>',
    mapping:
      'Expanded → which focsd-accordion-item has the open attribute. Set multiple on focsd-accordion to let more than one stay open. Edit the headings and panels on the item instances.',
    slug: 'accordion',
  }),
  properties: { Expanded: EXPANDED },
  guide: {
    intro: 'Expanded picks which item is open. In mockups, use Expanded=none or Expanded=first.',
    Expanded: { none: 'All closed', first: 'First item open', second: 'Second item open' },
  },
  variants: EXPANDED.map((expanded) => ({ props: { Expanded: expanded }, tree: accordionTree(expanded) })),
};
