/**
 * focsd-sparkline as Figma variants. Mirrors packages/charts/src/sparkline.js: a word-sized line,
 * area or bar drawing in the first chart color, drawn on the element's 100 by 24 viewBox.
 */
import { AREA_OPACITY, CHART_COLORS } from './chart.mjs';
import { frame, grid } from './shared.mjs';

const TYPES = ['line', 'area', 'bar'];
const LAST = ['off', 'on'];

/** The viewBox (W and H in sparkline.js), drawn at 1:1; in code it stretches to 6em by one line. */
const WIDTH = 100;
const HEIGHT = 24;

/** Inset of the marks from the edges (PAD). */
const PAD = 3;

/** Line width, and the last-value dot (a round-capped stroke 5 wide). */
const LINE_WIDTH = 1.5;
const DOT_WIDTH = 5;

/** Share of each slot a bar fills. */
const BAR_SHARE = 0.7;

const VALUES = [4, 9, 7, 12, 10, 15, 13, 19, 17];

const f = (n) => n.toFixed(1);

/** One svg layer the size of the sparkline. */
const layer = (name, body, colors) => ({
  type: 'svg',
  name,
  svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" fill="none">${body}</svg>`,
  ...colors,
  absolute: true,
  x: 0,
  y: 0,
});

/**
 * The layer tree of one variant. Bars and areas start at zero; a line spans its own range.
 * @param {string} type
 * @param {string} last
 */
function tree(type, last) {
  const solid = type !== 'line';
  const lo = solid ? 0 : Math.min(...VALUES);
  const hi = Math.max(...VALUES);
  const y = (v) => PAD + ((hi - v) / (hi - lo)) * (HEIGHT - 2 * PAD);
  const slot = (WIDTH - 2 * PAD) / VALUES.length;
  const x = (i) => (type === 'bar' ? PAD + (i + 0.5) * slot : PAD + (i * (WIDTH - 2 * PAD)) / (VALUES.length - 1));
  const color = CHART_COLORS[0];
  const line = `M${VALUES.map((v, i) => `${f(x(i))} ${f(y(v))}`).join('L')}`;
  const base = f(y(Math.max(lo, 0)));
  const end = VALUES.length - 1;

  const layers = {
    bar: () => [
      layer(
        'bars',
        VALUES.map(
          (v, i) =>
            `<rect x="${f(x(i) - slot * (BAR_SHARE / 2))}" y="${f(y(v))}" width="${f(slot * BAR_SHARE)}" height="${f(Number(base) - y(v))}" fill="#000"/>`,
        ).join(''),
        { fill: color },
      ),
    ],
    line: () => [],
    area: () => [
      frame('area', { width: WIDTH, height: HEIGHT, opacity: AREA_OPACITY, absolute: true, x: 0, y: 0 }, [
        layer('fill', `<path d="${line}L${f(x(end))} ${base}L${f(x(0))} ${base}Z" fill="#000"/>`, { fill: color }),
      ]),
    ],
  }[type]();

  const stroke = (d, width) => `<path d="${d}" stroke="#000" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

  if (type !== 'bar') layers.push(layer('line', stroke(line, LINE_WIDTH), { color }));

  if (type !== 'bar' && last === 'on') layers.push(layer('last', stroke(`M${f(x(end))} ${f(y(VALUES[end]))}h0.01`, DOT_WIDTH), { color }));

  return frame('sparkline', { width: WIDTH, height: HEIGHT }, layers);
}

export const sparkline = {
  name: 'Sparkline',
  tag: 'focsd-sparkline',
  description: [
    'focsd-sparkline: a word-sized trend of a series of numbers, named by its label and a generated sentence.',
    "import '@focsd-dev/charts';",
    '<focsd-sparkline label="Weekly sign-ups" type="line" show-last></focsd-sparkline>\n<script>sparkline.values = [4, 9, 7, 12, 10, 15, 13, 19, 17];</script>',
    'Type → type attribute (line is the default). Last=on → the show-last attribute (lines and areas only). Color → --focsd-chart-1.',
    'Docs: https://focsd.dev/components/sparkline/',
  ].join('\n'),
  properties: { Type: TYPES, Last: LAST },
  guide: {
    intro:
      'Type sets the drawing; Last marks the latest value. Bars ignore Last. In mockups, use Type=line and put it next to the number it explains.',
    Type: { line: 'Line: a trend', area: 'Area: a trend with its volume', bar: 'Bar: separate periods' },
    Last: { off: 'No dot', on: 'Dot on the last value' },
  },
  variants: grid({ name: 'Type', values: TYPES }, { name: 'Last', values: LAST }, tree),
};
