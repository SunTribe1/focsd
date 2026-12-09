/**
 * focsd-chart as Figma variants, one per Type. Mirrors packages/charts/src/chart.js, styles.js,
 * shapes.js, parts/legend.js and marks/ (cartesian.js, bar.js, line.js, area.js, scatter.js,
 * donut.js): the caption, the plot with its grid and axis labels, the legend and the "Show data
 * table" button. Geometry is computed here the way the marks compute it, at a 480 by 240 plot.
 */
import { border, font, FONTS, frame, text } from './shared.mjs';

const TYPES = ['bar', 'line', 'area', 'scatter', 'donut'];

/**
 * Series colors, in order: the fallbacks of --focsd-chart-1 to --focsd-chart-6 (route, ink, caution,
 * critical, positive, ink-muted). The plan has no chart variables, so the kit binds the fallbacks.
 */
export const CHART_COLORS = ['color/route', 'color/ink', 'color/caution', 'color/critical', 'color/positive', 'color/ink-muted'];

/** A typical chart width (it fills its container in code) and the default `height`. */
const WIDTH = 480;
const HEIGHT = 240;

/** Space around the plot for the axis labels (PLOT_PADDING in cartesian.js). */
const PAD = { top: 12, right: 12, bottom: 28, left: 48 };
const BOTTOM = HEIGHT - PAD.bottom;
const RIGHT = WIDTH - PAD.right;
const PLOT_WIDTH = RIGHT - PAD.left;

/** Gap between the value labels and the plot; the category labels' baseline sits 16px below it. */
const VALUE_LABEL_GAP = 6;

/** Box of a value label: wide enough for "100", right-aligned against the gap. */
const VALUE_LABEL_WIDTH = 36;

/** Half the line box of a 14px label (1.4 line height), to center a label on its tick. */
const LABEL_HALF_HEIGHT = 10;

/** Top of the category labels: their 16px baseline offset less the label's ascent. */
const CATEGORY_LABEL_TOP = BOTTOM + 2;

/** Share of a category's band the bars fill (BAR_SHARE in bar.js), and the bar corner. */
const BAR_SHARE = 0.72;
const BAR_RADIUS = 2;

/** Marker radius and line width (markerPath and .line in styles.js). */
const MARKER_RADIUS = 4.5;
const LINE_WIDTH = 2;

/** Opacity of the area fill under each line (AREA_OPACITY in area.js). */
export const AREA_OPACITY = 0.24;

/** The donut's inner radius as a share of the outer, and its inset from the square's edge. */
const DONUT_HOLE = 0.6;
const DONUT_INSET = 4;

/** Legend swatch size (the 18 by 12 svg in legend.js). */
const SWATCH = { width: 18, height: 12 };

const LABEL_FONT = font('label', 'small', 'label');
const CAPTION_FONT = font('body', 'label', 'body');

/** Sample data: six months of two series, values 0 to 100 so the axis is 0, 20 … 100. */
const CATEGORIES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

const SERIES = [
  { label: 'Revenue', values: [42, 58, 51, 74, 66, 88] },
  { label: 'Costs', values: [30, 36, 40, 45, 41, 52] },
];

const VALUE_TICKS = [0, 20, 40, 60, 80, 100];

/** Scatter: two series of [x, y] points on nice axes around the data (x 0–50, y 20–100). */
const SCATTER = [
  {
    label: 'Team A',
    points: [
      [5, 22],
      [12, 35],
      [18, 30],
      [24, 52],
      [31, 48],
      [38, 66],
      [44, 71],
    ],
  },
  {
    label: 'Team B',
    points: [
      [8, 60],
      [15, 55],
      [22, 72],
      [29, 64],
      [36, 82],
      [42, 78],
    ],
  },
];

const SCATTER_X = [0, 10, 20, 30, 40, 50];
const SCATTER_Y = [20, 40, 60, 80, 100];

/** Donut: one slice per row of the first series. */
const SLICES = [
  ['Direct', 40],
  ['Search', 30],
  ['Social', 20],
  ['Email', 10],
];

/** Captions per type. */
const CAPTIONS = {
  bar: 'Revenue and costs by month',
  line: 'Revenue and costs by month',
  area: 'Revenue and costs by month',
  scatter: 'Hours worked and tasks closed',
  donut: 'Visits by source',
};

/** One decimal, as the marks round. */
const r1 = (n) => Math.round(n * 10) / 10;

/** A linear scale from [d0, d1] to [p0, p1]. */
const linear = (d0, d1, p0, p1) => (v) => p0 + ((v - d0) / (d1 - d0)) * (p1 - p0);

const yValue = linear(0, 100, BOTTOM, PAD.top);
const band = PLOT_WIDTH / CATEGORIES.length;
const cx = (i) => PAD.left + band * i + band / 2;

/** An svg node at the top left of its parent, sized by its own markup. */
const svgLayer = (name, markup, colors = {}) => ({
  type: 'svg',
  name,
  svg: markup,
  ...colors,
  absolute: true,
  x: 0,
  y: 0,
});

/** SVG markup of the given size. */
const svgMarkup = (width, height, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none">${body}</svg>`;

/**
 * SVG path for a donut slice between two angles (radians, 0 = 12 o'clock, clockwise). Same as
 * arcPath in packages/charts/src/scale.js.
 */
export function arcPath({ cx: cx0, cy: cy0, outer, inner }, start, end) {
  const sweep = Math.min(end - start, Math.PI * 2 - 1e-6);
  const stop = start + sweep;
  const point = (r, a) => [cx0 + r * Math.sin(a), cy0 - r * Math.cos(a)];
  const [x0, y0] = point(outer, start);
  const [x1, y1] = point(outer, stop);
  const [x2, y2] = point(inner, stop);
  const [x3, y3] = point(inner, start);
  const large = sweep > Math.PI ? 1 : 0;
  const f = (n) => n.toFixed(2);

  return `M${f(x0)} ${f(y0)}A${outer} ${outer} 0 ${large} 1 ${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}A${inner} ${inner} 0 ${large} 0 ${f(x3)} ${f(y3)}Z`;
}

/** Marker path per series (MARKERS in shapes.js): a circle, then a square. */
function markerPath(series, x, y, r = MARKER_RADIUS) {
  if (series === 1) return `M${r1(x - r)} ${r1(y - r)}h${2 * r}v${2 * r}h${-2 * r}Z`;

  return `M${r1(x - r)} ${r1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
}

/** An axis label: muted 14px text in a fixed box, positioned absolutely. */
const axisLabel = (content, { x, y, width, align }) =>
  text(content, { name: 'axis label', font: LABEL_FONT, fill: 'color/ink-muted', width, align, absolute: true, x: r1(x), y: r1(y) });

/** Horizontal grid lines and value labels at `ticks`, and the baseline at `baselineY`. */
function valueAxis(ticks, y, baselineY) {
  const lines = ticks.map((t) => `M${PAD.left} ${r1(y(t))}H${RIGHT}`).join('');

  return [
    svgLayer('grid', svgMarkup(WIDTH, HEIGHT, `<path d="${lines}" stroke="#000" stroke-width="1"/>`), { color: 'color/edge-quiet' }),
    svgLayer('baseline', svgMarkup(WIDTH, HEIGHT, `<path d="M${PAD.left} ${baselineY}H${RIGHT}" stroke="#000" stroke-width="1"/>`), {
      color: 'color/edge',
    }),
    ...ticks.map((t) =>
      axisLabel(String(t), {
        x: PAD.left - VALUE_LABEL_GAP - VALUE_LABEL_WIDTH,
        y: y(t) - LABEL_HALF_HEIGHT,
        width: VALUE_LABEL_WIDTH,
        align: 'RIGHT',
      }),
    ),
  ];
}

/** Category labels centered under each band. */
const categoryLabels = () =>
  CATEGORIES.map((c, i) => axisLabel(c, { x: cx(i) - band / 2, y: CATEGORY_LABEL_TOP, width: r1(band), align: 'CENTER' }));

/** Grouped bars: the second series carries the hatch pattern, so series differ by more than color. */
function barMarks() {
  const inner = band * BAR_SHARE;
  const barWidth = inner / SERIES.length;

  return SERIES.flatMap((s, si) =>
    s.values.map((v, ri) =>
      frame(`bar ${s.label} ${CATEGORIES[ri]}`, {
        width: r1(barWidth - 2),
        height: r1(BOTTOM - yValue(v)),
        radius: BAR_RADIUS,
        fill: CHART_COLORS[si],
        hatch: si === 1 ? 'color/surface' : null,
        absolute: true,
        x: r1(cx(ri) - inner / 2 + barWidth * si + 1),
        y: r1(yValue(v)),
      }),
    ),
  );
}

/** The points of a series at the category centers. */
const seriesPoints = (s) => s.values.map((v, ri) => [cx(ri), yValue(v)]);

/** A series line with its markers, in the series color. */
function lineLayer(si, points) {
  const d = points.map(([x, y], i) => `${i ? 'L' : 'M'}${r1(x)} ${r1(y)}`).join('');
  const markers = points.map(([x, y]) => markerPath(si, x, y)).join('');

  return svgLayer(
    `line ${si + 1}`,
    svgMarkup(
      WIDTH,
      HEIGHT,
      `<path d="${d}" stroke="#000" stroke-width="${LINE_WIDTH}" stroke-linejoin="round"/><path d="${markers}" fill="#000" stroke="#000" stroke-width="${LINE_WIDTH}"/>`,
    ),
    { color: CHART_COLORS[si], fill: CHART_COLORS[si] },
  );
}

/** The filled shape under a series, down to zero, at the area opacity. */
function areaLayer(si, points) {
  const d = `${points.map(([x, y], i) => `${i ? 'L' : 'M'}${r1(x)} ${r1(y)}`).join('')}L${r1(points.at(-1)[0])} ${BOTTOM}L${r1(points[0][0])} ${BOTTOM}Z`;

  return frame(`area ${si + 1}`, { width: WIDTH, height: HEIGHT, opacity: AREA_OPACITY, absolute: true, x: 0, y: 0 }, [
    svgLayer('fill', svgMarkup(WIDTH, HEIGHT, `<path d="${d}" fill="#000"/>`), { fill: CHART_COLORS[si] }),
  ]);
}

/** The plot's layers for a category chart (bar, line, area). */
function cartesianLayers(type) {
  const axis = [...valueAxis(VALUE_TICKS, yValue, BOTTOM), ...categoryLabels()];

  // As in drawCartesian: the axis first, then the marks over it.
  if (type === 'bar') return [...axis, ...barMarks()];

  const points = SERIES.map(seriesPoints);
  const areas = type === 'area' ? points.map((p, si) => areaLayer(si, p)) : [];

  return [...axis, ...areas, ...points.map((p, si) => lineLayer(si, p))];
}

/** The scatter plot: nice axes on both x and y, one marker per point. */
function scatterLayers() {
  const px = linear(0, 50, PAD.left, RIGHT);
  const py = linear(20, 100, BOTTOM, PAD.top);
  /** Box of an x label, centered on its tick. */
  const xLabelWidth = 40;

  return [
    ...valueAxis(SCATTER_Y, py, BOTTOM),
    ...SCATTER_X.map((t) =>
      axisLabel(String(t), { x: px(t) - xLabelWidth / 2, y: CATEGORY_LABEL_TOP, width: xLabelWidth, align: 'CENTER' }),
    ),
    ...SCATTER.map((s, si) =>
      svgLayer(
        `markers ${si + 1}`,
        svgMarkup(
          WIDTH,
          HEIGHT,
          `<path d="${s.points.map(([x, y]) => markerPath(si, px(x), py(y))).join('')}" fill="#000" stroke="#000" stroke-width="${LINE_WIDTH}"/>`,
        ),
        { color: CHART_COLORS[si], fill: CHART_COLORS[si] },
      ),
    ),
  ];
}

/** The donut: a square as tall as the chart, centered, one slice per row. */
function donutLayers() {
  const size = Math.min(WIDTH, HEIGHT);
  const c = size / 2;
  const outer = c - DONUT_INSET;
  const inner = r1(outer * DONUT_HOLE);
  const total = SLICES.reduce((sum, [, v]) => sum + v, 0);
  let angle = 0;

  return SLICES.map(([label, v], i) => {
    const start = angle;

    angle += (v / total) * Math.PI * 2;

    return {
      ...svgLayer(
        `slice ${label}`,
        svgMarkup(size, size, `<path d="${arcPath({ cx: c, cy: c, outer, inner }, start, angle)}" fill="#000"/>`),
        {
          fill: CHART_COLORS[i],
        },
      ),
      x: (WIDTH - size) / 2,
    };
  });
}

/** The legend swatch of item `i` for a type (swatch() in legend.js). */
function swatch(type, i) {
  const color = CHART_COLORS[i];
  const box = (children, options = {}) => frame('swatch', { width: SWATCH.width, height: SWATCH.height, ...options }, children);
  const marker = markerPath(i, 9, 6, 4);
  const line = `<path d="M1 6h16" stroke="#000" stroke-width="2"/>`;
  const markLayer = (body) => svgLayer('mark', svgMarkup(SWATCH.width, SWATCH.height, body), { color, fill: color });

  if (type === 'bar' || type === 'donut')
    return box([], { radius: BAR_RADIUS, fill: color, hatch: type === 'bar' && i === 1 ? 'color/surface' : null });

  if (type === 'scatter') return box([markLayer(`<path d="${marker}" fill="#000" stroke="#000"/>`)]);

  const lineAndMarker = markLayer(`${line}<path d="${marker}" fill="#000" stroke="#000"/>`);

  if (type === 'line') return box([lineAndMarker]);

  return box([
    frame('area', {
      width: SWATCH.width,
      height: SWATCH.height / 2,
      fill: color,
      opacity: AREA_OPACITY,
      absolute: true,
      x: 0,
      y: SWATCH.height / 2,
    }),
    lineAndMarker,
  ]);
}

/** The legend: one item per series, or per slice for a donut. */
function legend(type) {
  const labels = type === 'donut' ? SLICES.map(([label]) => label) : (type === 'scatter' ? SCATTER : SERIES).map((s) => s.label);

  return frame(
    'legend',
    { direction: 'HORIZONTAL', gap: 'dimension/space-4' },
    labels.map((label, i) =>
      frame('item', { direction: 'HORIZONTAL', gap: 'dimension/space-2' }, [
        swatch(type, i),
        text(label, { name: 'label', font: FONTS.small }),
      ]),
    ),
  );
}

/**
 * The layer tree of one variant.
 * @param {string} type
 */
function tree(type) {
  const plot = { donut: donutLayers, scatter: scatterLayers }[type]?.() ?? cartesianLayers(type);

  return frame('chart', { direction: 'VERTICAL', gap: 'dimension/space-2', width: WIDTH }, [
    text(CAPTIONS[type], { name: 'caption', textProperty: 'Label', font: CAPTION_FONT }),
    frame('plot', { width: WIDTH, height: HEIGHT }, plot),
    legend(type),
    frame(
      'table toggle',
      {
        direction: 'HORIZONTAL',
        padX: 'dimension/space-3',
        minHeight: 'dimension/control-height-inner',
        radius: 'dimension/radius-control',
        fill: 'color/surface',
        stroke: border('color/edge'),
      },
      [text('Show data table', { name: 'label', font: FONTS.label })],
    ),
  ]);
}

export const chart = {
  name: 'Chart',
  tag: 'focsd-chart',
  description: [
    'focsd-chart: a bar, line, area, scatter or donut chart with a caption, legend, keyboard-reachable points and a data table.',
    "import '@focsd-dev/charts';",
    '<focsd-chart type="bar" label="Revenue and costs by month" x="month"></focsd-chart>\n<script>chart.data = [{ month: "Jan", revenue: 42, costs: 30 }, …];</script>',
    'Type → type attribute (bar is the default). Label → label attribute (the caption). Data, series and colors come from the data property and --focsd-chart-1 to --focsd-chart-6.',
    'Docs: https://focsd.dev/components/chart/',
  ].join('\n'),
  properties: { Type: TYPES },
  guide: {
    intro:
      'Type picks the kind of chart; the drawing is sample data, so replace it with your own shapes. Series differ by marker or pattern, not color alone. In mockups, use Type=bar.',
    Type: {
      bar: 'Bar: compare values across categories',
      line: 'Line: a trend over time',
      area: 'Area: a trend with its volume',
      scatter: 'Scatter: two numbers per point',
      donut: 'Donut: parts of a whole, few slices',
    },
  },
  variants: TYPES.map((type) => ({ props: { Type: type }, tree: tree(type) })),
};
