/**
 * focsd-progress as Figma variants. Mirrors packages/components/src/focsd-progress.js, the track from
 * packages/primitives/src/styles/indicator.js and the ring in display/progress-base.js. The motion
 * of the indeterminate bar and ring is not drawn.
 */
import { arcSvg, circlesSvg } from './arc.mjs';
import { BORDER, border, describe, font, grid } from './shared.mjs';

const VARIANTS = ['bar', 'ring'];
const VALUES = ['0', '40', '100', 'indeterminate'];

/** A typical bar width; the bar fills its container in code. */
const BAR_WIDTH = 240;

/** The track is 0.5rem tall, inside a 1px border. */
const TRACK_HEIGHT = 8;
const INNER_WIDTH = BAR_WIDTH - 2;
const INNER_HEIGHT = TRACK_HEIGHT - 2;

/** The indeterminate bar is 40% of the track wide and slides across it. */
const SLIDE_SHARE = 0.4;

/** The ring's arc is a quarter while indeterminate. */
const INDETERMINATE_ARC = 0.25;

/** The ring is 3rem; its svg viewBox is 36 units, so one unit is 48 / 36 pixels. */
const RING = 48;
const UNIT = RING / 36;

/** In viewBox units: the band's radius and width (r 16, stroke 4) and its two outlines (r 17.6, 14.4). */
const BAND_RADIUS = 16 * UNIT;
const BAND_WIDTH = 4 * UNIT;
const OUTLINE_RADII = [17.6 * UNIT, 14.4 * UNIT];

/** The value is a quarter of the ring size; its line box is 1.5 times that. */
const VALUE_SIZE = RING * 0.25;
const VALUE_TOP = (RING - VALUE_SIZE * 1.5) / 2;

/** The filled share of one value: 0 to 1. */
const share = (value) => (value === 'indeterminate' ? 1 : Number(value) / 100);

/** The bar: the bordered sunk track and the action-colored indicator. */
function bar(value) {
  const width = value === 'indeterminate' ? Math.round(INNER_WIDTH * SLIDE_SHARE) : Math.round(INNER_WIDTH * share(value));

  return {
    type: 'frame',
    name: 'track',
    // The indeterminate bar is drawn mid-slide.
    align: value === 'indeterminate' ? 'CENTER' : 'MIN',
    width: BAR_WIDTH,
    height: TRACK_HEIGHT,
    padding: { top: BORDER, right: BORDER, bottom: BORDER, left: BORDER },
    radius: 'dimension/radius-tag',
    fill: 'color/surface-sunk',
    stroke: border('color/edge'),
    clip: true,
    children: width > 0 ? [{ type: 'frame', name: 'indicator', width, height: INNER_HEIGHT, fill: 'color/action' }] : [],
  };
}

/** The arc layer: none at 0, a full circle at 100. */
function arc(value) {
  const fraction = value === 'indeterminate' ? INDETERMINATE_ARC : share(value);

  if (fraction === 0) return [];

  const svg =
    fraction === 1
      ? circlesSvg(RING, [BAND_RADIUS], BAND_WIDTH)
      : arcSvg(RING, { radius: BAND_RADIUS, strokeWidth: BAND_WIDTH, from: 0, to: fraction * 360 });

  return [{ type: 'svg', name: 'ring-indicator', svg, color: 'color/route', absolute: true, x: 0, y: 0 }];
}

/** The ring: a sunk band between two outlines, the route-colored arc, and the value (show-value). */
function ring(value) {
  const shown =
    value === 'indeterminate'
      ? []
      : [
          {
            type: 'text',
            name: 'value',
            text: `${value}%`,
            font: { ...font('small'), size: VALUE_SIZE },
            fill: 'color/ink',
            width: RING,
            align: 'CENTER',
            absolute: true,
            x: 0,
            y: VALUE_TOP,
          },
        ];

  return {
    type: 'frame',
    name: 'ring',
    width: RING,
    height: RING,
    children: [
      {
        type: 'svg',
        name: 'ring-track',
        svg: circlesSvg(RING, [BAND_RADIUS], BAND_WIDTH),
        color: 'color/surface-sunk',
        absolute: true,
        x: 0,
        y: 0,
      },
      { type: 'svg', name: 'edge', svg: circlesSvg(RING, OUTLINE_RADII, 1), color: 'color/edge', absolute: true, x: 0, y: 0 },
      ...arc(value),
      ...shown,
    ],
  };
}

export const progress = {
  name: 'Progress',
  tag: 'focsd-progress',
  description: describe({
    tag: 'focsd-progress',
    summary: 'how far a task has got, as a bar or a ring.',
    markup: '<focsd-progress label="Uploading" value="40" max="100"></focsd-progress>',
    mapping:
      'Variant → variant attribute (bar is the default). Value → value (out of max 100), or the indeterminate attribute. The ring shows its value with show-value. The label attribute is read, not shown.',
    slug: 'progress',
  }),
  properties: { Variant: VARIANTS, Value: VALUES },
  guide: {
    intro: 'Variant sets the shape. Value is how far the task has got. Put a visible label next to it. In mockups, use Variant=bar.',
    Variant: { bar: 'Bar: the default, fills its container', ring: 'Ring: 48px, for small spaces' },
    Value: { 0: 'Not started', 40: 'Partway', 100: 'Done', indeterminate: 'Indeterminate: no known end (it moves in code)' },
  },
  variants: grid({ name: 'Variant', values: VARIANTS }, { name: 'Value', values: VALUES }, (variant, value) =>
    variant === 'bar' ? bar(value) : ring(value),
  ),
};
