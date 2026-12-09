/**
 * focsd-stat as Figma variants. Mirrors packages/components/src/focsd-stat.js and
 * packages/primitives/src/display/stat-base.js with the delta wording from stat-delta.js: a label,
 * the figure, the change in words with an arrow, and an optional footer. The chart slot is not drawn.
 */
import { border, describe, font, FONTS, grid, icon } from './shared.mjs';

const CHANGES = ['good', 'bad', 'flat', 'none'];
const FOOTERS = ['off', 'on'];

/** A typical tile width; the tile fills its grid cell in code. */
const WIDTH = 240;

/** The content width: WIDTH less space-5 padding on each side. */
const CONTENT_WIDTH = 192;

/** The delta text width: the content less the 14px arrow and the space-1 gap. */
const DELTA_WIDTH = 174;

/** The arrow box is one small line tall (14px × 1.5), so the arrow sits on the first line. */
const ARROW_BOX = 21;

/** Per change: [arrow, color, words]. The words come from deltaUp, deltaDown and deltaFlat. */
const DELTAS = {
  good: ['arrow-up', 'color/positive', 'Up 12% from last month, good'],
  bad: ['arrow-down', 'color/critical', 'Down 4% from last month, bad'],
  flat: ['minus', 'color/ink-muted', 'No change from last month'],
};

/** The change: an arrow and the words, colored by whether it is good news. */
function delta(change) {
  const [arrow, color, words] = DELTAS[change];

  return {
    type: 'frame',
    name: 'delta',
    direction: 'HORIZONTAL',
    crossAlign: 'MIN',
    gap: 'dimension/space-1',
    children: [
      { type: 'frame', name: 'arrow', height: ARROW_BOX, children: [icon(arrow, color, 'dimension/text-small-size')] },
      // No text property: the words differ per variant, and a shared property would give them all one text.
      { type: 'text', name: 'change', text: words, font: FONTS.small, fill: color, width: DELTA_WIDTH },
    ],
  };
}

/**
 * The layer tree of one variant.
 * @param {string} change
 * @param {string} footer
 */
function tree(change, footer) {
  return {
    type: 'frame',
    name: 'stat',
    direction: 'VERTICAL',
    width: WIDTH,
    gap: 'dimension/space-2',
    padX: 'dimension/space-5',
    padY: 'dimension/space-5',
    radius: 'dimension/radius-surface',
    fill: 'color/surface',
    stroke: border('color/edge-quiet'),
    children: [
      { type: 'text', name: 'label', text: 'Revenue', textProperty: 'Label', font: font('label'), fill: 'color/ink-muted' },
      { type: 'text', name: 'value', text: '$48,210', textProperty: 'Value', font: FONTS.heading, fill: 'color/ink' },
      ...(change === 'none' ? [] : [delta(change)]),
      ...(footer === 'on'
        ? [
            {
              type: 'text',
              name: 'footer',
              text: 'All regions, before tax',
              textProperty: 'Footer',
              font: FONTS.small,
              fill: 'color/ink-muted',
              width: CONTENT_WIDTH,
            },
          ]
        : []),
    ],
  };
}

export const stat = {
  name: 'Stat',
  tag: 'focsd-stat',
  description: describe({
    tag: 'focsd-stat',
    summary: 'a key figure with its label and the change since the last period, in words.',
    markup:
      '<focsd-stat label="Revenue" value="48210" format=\'{"style":"currency","currency":"USD"}\' delta="0.12" period="last month"></focsd-stat>',
    mapping:
      'Label → label, Value → value (formatted in code). Change → delta with trend and good: good (green) or bad (red) news, flat for no change, none for no delta. The change words are written for you in code. Footer=on → slot="footer".',
    slug: 'stat',
  }),
  properties: { Change: CHANGES, Footer: FOOTERS },
  guide: {
    intro: 'Change shows the delta and whether it is good news. Footer adds a note. In mockups, use Footer=off.',
    Change: {
      good: 'Good: green, the change helps',
      bad: 'Bad: red, the change hurts',
      flat: 'Flat: no change',
      none: 'None: no delta',
    },
    Footer: { off: 'No footer', on: 'Footer: a short note' },
  },
  variants: grid({ name: 'Change', values: CHANGES }, { name: 'Footer', values: FOOTERS }, tree),
};
