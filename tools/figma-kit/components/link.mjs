/**
 * focsd-link as Figma variants. Mirrors packages/components/src/focsd-link.js and
 * packages/primitives/src/styles/link.js: underlined text in the route color, with an optional
 * external icon after it.
 */
import { describe, FOCUS_RING, FONTS, frame, grid, icon, stateLabels, text } from './shared.mjs';

const STATES = ['default', 'hover', 'focus'];
const EXTERNAL = ['off', 'on'];

/** The external icon is 0.85em of the 15px body text. */
const ICON_SIZE = 13;

/** margin-inline-start: 0.2em before the icon. */
const ICON_GAP = 3;

/** border-radius: 2px, for the focus ring. */
const RADIUS = 2;

/**
 * The layer tree of one variant. Hover thickens the underline to 2px in code; Figma has one
 * underline weight, so hover looks like the default here.
 * @param {string} state
 * @param {string} external
 */
const tree = (state, external) =>
  frame('link', { direction: 'HORIZONTAL', gap: ICON_GAP, radius: RADIUS, rings: state === 'focus' ? FOCUS_RING : [] }, [
    text('Read the guide', { name: 'label', textProperty: 'Label', font: FONTS.body, fill: 'color/route', underline: true }),
    ...(external === 'on' ? [icon('external', 'color/route', ICON_SIZE)] : []),
  ]);

export const link = {
  name: 'Link',
  tag: 'focsd-link',
  description: describe({
    tag: 'focsd-link',
    summary: 'an underlined link to another page or place.',
    markup: '<focsd-link href="/docs/" external>Read the guide</focsd-link>',
    mapping:
      'State → hover and :focus-visible. External=on → the external attribute (adds the icon). target="_blank" also tells screen readers it opens a new tab.',
    slug: 'link',
  }),
  properties: { State: STATES, External: EXTERNAL },
  guide: {
    intro: 'State shows how a link reacts; External marks links that leave the site. In mockups, use State=default.',
    State: { ...stateLabels(STATES), hover: 'Hover: thicker underline in code' },
    External: { off: 'Same site', on: 'Leaves the site: external icon' },
  },
  variants: grid({ name: 'State', values: STATES }, { name: 'External', values: EXTERNAL }, tree),
};
