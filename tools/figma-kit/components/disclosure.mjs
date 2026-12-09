/**
 * focsd-disclosure as Figma variants. Mirrors packages/components/src/focsd-disclosure.js with the
 * trigger and panel from packages/primitives/src/styles/disclosure.js (as focsd-accordion-item, but
 * on its own and without the line under it).
 */
import { disclosureParts } from './overlay-parts.mjs';
import { describe, grid, stateLabels } from './shared.mjs';

const STATES = ['default', 'hover', 'focus', 'disabled'];
const OPEN = ['closed', 'open'];

/** A typical width; the disclosure fills its container in code. */
const WIDTH = 400;

/**
 * @param {string} state
 * @param {string} open
 */
function tree(state, open) {
  return {
    type: 'frame',
    name: 'disclosure',
    direction: 'VERTICAL',
    width: WIDTH,
    children: disclosureParts(state, open === 'open', {
      summary: 'Show shipping details',
      summaryProperty: 'Summary',
      body: 'Orders ship within 2 working days. Tracking arrives by email.',
      bodyProperty: 'Panel',
    }),
  };
}

export const disclosure = {
  name: 'Disclosure',
  tag: 'focsd-disclosure',
  description: describe({
    tag: 'focsd-disclosure',
    summary: 'a button that shows or hides one section of extra content.',
    markup: '<focsd-disclosure summary="Show shipping details">\n  <p>Orders ship within 2 working days.</p>\n</focsd-disclosure>',
    mapping:
      'Summary → the summary attribute; Panel → the default slot. Open=open → the open attribute. State → hover, :focus-visible and the disabled attribute.',
    slug: 'disclosure',
  }),
  properties: { State: STATES, Open: OPEN },
  guide: {
    intro: 'State shows how the button reacts; Open shows the panel. In mockups, use State=default.',
    State: stateLabels(STATES),
    Open: { closed: 'Closed', open: 'Open: the panel shows' },
  },
  variants: grid({ name: 'State', values: STATES }, { name: 'Open', values: OPEN }, tree),
};
