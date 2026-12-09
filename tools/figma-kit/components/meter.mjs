/**
 * focsd-meter as Figma variants. Mirrors packages/components/src/focsd-meter.js and the track from
 * packages/primitives/src/styles/indicator.js: the indicator takes the level's status color, and the
 * value text keeps color from being the only signal.
 */
import { BORDER, border, describe, font, grid } from './shared.mjs';

const LEVELS = ['optimum', 'suboptimal', 'poor'];
const VALUE_TEXT = ['on', 'off'];

/** A typical meter width; the meter fills its container in code. */
const WIDTH = 240;

/** The track is 0.5rem tall, inside a 1px border. */
const TRACK_HEIGHT = 8;
const INNER_WIDTH = WIDTH - 2;
const INNER_HEIGHT = TRACK_HEIGHT - 2;

/** Per level: [indicator color, sample value out of 100, sample value text]. */
const LEVEL = {
  optimum: ['color/positive', 30, '30 GB of 100 GB used'],
  suboptimal: ['color/caution', 75, '75 GB of 100 GB used'],
  poor: ['color/critical', 95, '95 GB of 100 GB used'],
};

/**
 * The layer tree of one variant.
 * @param {string} level
 * @param {string} valueText
 */
function tree(level, valueText) {
  const [color, value, words] = LEVEL[level];

  return {
    type: 'frame',
    name: 'meter',
    direction: 'VERTICAL',
    gap: 'dimension/space-1',
    width: WIDTH,
    children: [
      {
        type: 'frame',
        name: 'track',
        align: 'MIN',
        width: WIDTH,
        height: TRACK_HEIGHT,
        padding: { top: BORDER, right: BORDER, bottom: BORDER, left: BORDER },
        radius: 'dimension/radius-tag',
        fill: 'color/surface-sunk',
        stroke: border('color/edge'),
        clip: true,
        children: [{ type: 'frame', name: 'indicator', width: Math.round((INNER_WIDTH * value) / 100), height: INNER_HEIGHT, fill: color }],
      },
      ...(valueText === 'on'
        ? [
            {
              type: 'text',
              name: 'value-text',
              text: words,
              textProperty: 'Value text',
              font: font('label', 'small', 'label'),
              fill: 'color/ink-muted',
            },
          ]
        : []),
    ],
  };
}

export const meter = {
  name: 'Meter',
  tag: 'focsd-meter',
  description: describe({
    tag: 'focsd-meter',
    summary: 'a measurement within a known range, such as disk use.',
    markup: '<focsd-meter label="Storage" value="30" max="100" high="70" optimum="0" value-text="30 GB of 100 GB used"></focsd-meter>',
    mapping:
      'Level → the level the meter works out from value, low, high and optimum (as on <meter>); it is not set by hand. Value text=on → the value-text attribute.',
    slug: 'meter',
  }),
  properties: { Level: LEVELS, 'Value text': VALUE_TEXT },
  guide: {
    intro: 'Level says how good the value is. Value text says it in words. In mockups, use Value text=on.',
    Level: { optimum: 'Optimum: in the good range', suboptimal: 'Suboptimal: getting close to a limit', poor: 'Poor: past the limit' },
    'Value text': { on: 'With value text', off: 'Bar only: put the value nearby' },
  },
  variants: grid({ name: 'Level', values: LEVELS }, { name: 'Value text', values: VALUE_TEXT }, tree),
};
