/**
 * focsd-countdown as Figma variants. Mirrors packages/components/src/focsd-countdown.js and
 * packages/primitives/src/display/countdown-base.js: one segment per unit, the number in tabular mono
 * figures and the unit name from Intl.NumberFormat (English shown), muted and smaller.
 */
import { describe, font, grid } from './shared.mjs';

const DISPLAYS = ['long', 'short', 'narrow'];
const PRECISIONS = ['second', 'minute'];

/** The numbers are 1.5em of 15px body text (22.5px), rounded down. */
const VALUE_SIZE = 22;

/** The number: mono, label weight, line-height 1.1 (the display line height). */
const VALUE_FONT = {
  family: 'fontFamily/font-mono',
  size: VALUE_SIZE,
  weight: 'number/text-label-weight',
  lineHeight: 'number/text-display-line-height',
};

/** The unit name: label size in the regular weight. */
const UNIT_FONT = font('label', 'body', 'label');

/** Unit names per display, as Intl.NumberFormat writes them in English. */
const UNITS = {
  long: ['days', 'hours', 'minutes', 'seconds'],
  short: ['days', 'hr', 'min', 'sec'],
  narrow: ['d', 'h', 'm', 's'],
};

/**
 * The time left: 2 days 4 hours 30 minutes, on the minute so both precisions show the same numbers
 * (each text property is shared by every variant).
 */
const AMOUNTS = {
  second: [
    ['2', 'Days'],
    ['04', 'Hours'],
    ['30', 'Minutes'],
    ['00', 'Seconds'],
  ],
  minute: [
    ['2', 'Days'],
    ['04', 'Hours'],
    ['30', 'Minutes'],
  ],
};

/**
 * One unit: the number then its name, bottoms aligned to stand in for the baseline. Long and short
 * names follow a space; narrow ones sit against the number.
 */
function segment([amount, textProperty], unit, display) {
  return {
    type: 'frame',
    name: 'segment',
    direction: 'HORIZONTAL',
    crossAlign: 'MAX',
    gap: display === 'narrow' ? 0 : 'dimension/space-1',
    children: [
      { type: 'text', name: 'value', text: amount, textProperty, font: VALUE_FONT, fill: 'color/ink' },
      { type: 'text', name: 'unit', text: unit, font: UNIT_FONT, fill: 'color/ink-muted' },
    ],
  };
}

/**
 * The layer tree of one variant.
 * @param {string} display
 * @param {string} precision
 */
function tree(display, precision) {
  return {
    type: 'frame',
    name: 'countdown',
    direction: 'HORIZONTAL',
    crossAlign: 'MAX',
    gap: 'dimension/space-3',
    children: AMOUNTS[precision].map((amount, i) => segment(amount, UNITS[display][i], display)),
  };
}

export const countdown = {
  name: 'Countdown',
  tag: 'focsd-countdown',
  description: describe({
    tag: 'focsd-countdown',
    summary: 'the time left until a moment, one segment per unit, in figures that do not jump as they tick.',
    markup: '<focsd-countdown datetime="2026-12-24T18:00:00Z" label="Sale ends in"></focsd-countdown>',
    mapping:
      'Display → unit-display attribute (long is the default). Precision → precision attribute (second is the default). Days to Seconds are sample numbers; code counts down from datetime and drops leading units that are zero.',
    slug: 'countdown',
  }),
  properties: { Display: DISPLAYS, Precision: PRECISIONS },
  guide: {
    intro: 'Display sets how unit names are written. Precision sets the smallest unit. In mockups, use Display=long.',
    Display: { long: 'Long: "hours", the default', short: 'Short: "hr"', narrow: 'Narrow: "h", tight spaces' },
    Precision: { second: 'To the second', minute: 'To the minute: no seconds' },
  },
  variants: grid({ name: 'Display', values: DISPLAYS }, { name: 'Precision', values: PRECISIONS }, tree),
};
