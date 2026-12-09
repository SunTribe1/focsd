/**
 * focsd-gauge as Figma variants. Mirrors packages/charts/src/gauge.js: a 240 degree dial (the
 * track, the filled arc up to the value, the needle and hub), the value and label inside it, and,
 * with bands, an outer ring of toned bands, ticks between them and a list naming each band.
 */
import { arcPath, CHART_COLORS } from './chart.mjs';
import { font, FONTS, frame, grid, text } from './shared.mjs';

const BANDS = ['none', 'bands'];
const VALUES = ['low', 'high'];

/** The default width (--focsd-gauge-size: 10rem) and the scale from the 100 by 92 viewBox to it. */
const WIDTH = 160;
const SCALE = WIDTH / 100;
const HEIGHT = Math.round(92 * SCALE * 10) / 10;

/** The dial's center, and its radii in viewBox units (track 42–32, band ring 48–45, needle 40, hub 3). */
const C = 50 * SCALE;
const TRACK = [42, 32].map((r) => r * SCALE);
const RING = [48, 45].map((r) => r * SCALE);
const TICK = [31, 49].map((r) => r * SCALE);
const NEEDLE = 40 * SCALE;
const HUB = 3 * SCALE;

/** The tick and needle width (1.5 in the viewBox). */
const STROKE = 1.5 * SCALE;

/** The 240 degree sweep, centered on 12 o'clock. */
const SWEEP = (4 * Math.PI) / 3;
const START = -SWEEP / 2;

/** The value text starts 58% down the dial (.read in gauge.js). */
const READ_TOP = Math.round(HEIGHT * 0.58);

/** The legend swatch: 0.75em of 14px small text, with 0.35em after it. */
const SWATCH = 10;
const SWATCH_GAP = 5;

const SAMPLE = { low: 30, high: 72 };

/** Bands: label, upper edge, tone color. */
const RANGES = [
  ['Good', 60, 'color/positive'],
  ['Warning', 85, 'color/caution'],
  ['Critical', 100, 'color/critical'],
];

const angle = (v) => START + (v / 100) * SWEEP;
const at = (r, a) => `${(C + r * Math.sin(a)).toFixed(2)} ${(C - r * Math.cos(a)).toFixed(2)}`;

/** One svg layer the size of the dial, positioned at its top left. */
const layer = (name, body, colors) => ({
  type: 'svg',
  name,
  svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" fill="none">${body}</svg>`,
  ...colors,
  absolute: true,
  x: 0,
  y: 0,
});

/** The band a value falls in. */
const bandAt = (value) => RANGES.find(([, to]) => value <= to);

/**
 * The dial: track, arc, band ring and ticks, needle and hub, and the value text.
 * @param {boolean} withBands
 * @param {number} value
 */
function dial(withBands, value) {
  const tone = bandAt(value)[2];
  let from = 0;

  const bands = withBands
    ? RANGES.map(([label, to, color]) => {
        const start = from;

        from = to;

        return layer(
          `band ${label}`,
          `<path d="${arcPath({ cx: C, cy: C, outer: RING[0], inner: RING[1] }, angle(start), angle(to))}" fill="#000"/>`,
          {
            fill: color,
          },
        );
      })
    : [];

  const ticks = RANGES.slice(0, -1)
    .map(([, to]) => `M${at(TICK[0], angle(to))}L${at(TICK[1], angle(to))}`)
    .join('');

  return frame('dial', { width: WIDTH, height: HEIGHT }, [
    layer('track', `<path d="${arcPath({ cx: C, cy: C, outer: TRACK[0], inner: TRACK[1] }, START, START + SWEEP)}" fill="#000"/>`, {
      fill: 'color/edge-quiet',
    }),
    layer('arc', `<path d="${arcPath({ cx: C, cy: C, outer: TRACK[0], inner: TRACK[1] }, START, angle(value))}" fill="#000"/>`, {
      fill: withBands ? tone : CHART_COLORS[0],
    }),
    ...bands,
    ...(withBands
      ? [layer('ticks', `<path d="${ticks}" stroke="#000" stroke-width="${STROKE}" stroke-linecap="round"/>`, { color: 'color/ink' })]
      : []),
    layer(
      'needle',
      `<path d="M${C} ${C}L${at(NEEDLE, angle(value))}" stroke="#000" stroke-width="${STROKE}" stroke-linecap="round"/><circle cx="${C}" cy="${C}" r="${HUB}" fill="#000"/>`,
      { color: 'color/ink', fill: 'color/ink' },
    ),
    frame('read', { direction: 'VERTICAL', crossAlign: 'CENTER', width: WIDTH, absolute: true, x: 0, y: READ_TOP }, [
      text(`${value}%`, { name: 'value', textProperty: 'Value', font: font('body', 'label', 'body') }),
      text('Disk usage', { name: 'label', textProperty: 'Label', font: FONTS.small, fill: 'color/ink-muted' }),
    ]),
  ]);
}

/** The list of bands; the current one is bold and underlined. */
function bandList(value) {
  const [current] = bandAt(value);

  return frame(
    'legend',
    { direction: 'VERTICAL', crossAlign: 'CENTER', gap: 'dimension/space-1', width: WIDTH },
    RANGES.map(([label, to, color]) =>
      frame('band', { direction: 'HORIZONTAL', gap: SWATCH_GAP }, [
        frame('swatch', { width: SWATCH, height: SWATCH, fill: color }),
        text(`${label}, up to ${to}%`, {
          name: 'label',
          font: label === current ? FONTS.label : FONTS.small,
          underline: label === current,
        }),
      ]),
    ),
  );
}

/**
 * The layer tree of one variant.
 * @param {string} bands
 * @param {string} value
 */
function tree(bands, value) {
  const withBands = bands === 'bands';
  const v = SAMPLE[value];

  return frame('gauge', { direction: 'VERTICAL', gap: 'dimension/space-2', width: WIDTH }, [
    dial(withBands, v),
    ...(withBands ? [bandList(v)] : []),
  ]);
}

export const gauge = {
  name: 'Gauge',
  tag: 'focsd-gauge',
  description: [
    'focsd-gauge: one value on a 240 degree dial, a meter, with optional named bands.',
    "import '@focsd-dev/charts';",
    '<focsd-gauge label="Disk usage" value="72" format="percent" show-value></focsd-gauge>',
    'Value → value attribute (with min and max). Label → label attribute. Bands=bands → the bands property ({ to, label, tone }); the current band is named in the value text, so color is never the only signal.',
    'Docs: https://focsd.dev/components/gauge/',
  ].join('\n'),
  properties: { Bands: BANDS, Value: VALUES },
  guide: {
    intro: 'Bands adds named ranges; Value shows a low and a high reading. Value and Label are editable text. In mockups, use Bands=none.',
    Bands: { none: 'No bands: one arc', bands: 'Bands: toned ranges with a list' },
    Value: { low: 'Low reading', high: 'High reading' },
  },
  variants: grid({ name: 'Bands', values: BANDS }, { name: 'Value', values: VALUES }, tree),
};
