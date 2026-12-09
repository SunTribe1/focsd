/**
 * focsd-color-picker as Figma variants. Mirrors packages/components/src/focsd-color-picker.js with
 * field-layout.js and surface.js: a trigger with a swatch and the hex value that opens a panel, or
 * the panel inline. The panel holds the saturation and brightness area, the hue bar, and the hex
 * field with the eyedropper. The sample color is the route color (#0A5E73, hue 192°).
 */
import { border, describe, font, FONTS, frame, icon, text } from './shared.mjs';

const DISPLAYS = ['closed', 'open', 'inline'];

/** The controls' width: 15rem. */
const CONTROLS_WIDTH = 240;

/** The area's height: 10rem. */
const AREA_HEIGHT = 160;

/** The hue bar: 0.875rem tall. */
const HUE_HEIGHT = 14;

/** Thumbs: 1.25rem round with a 2px ground border and a 2px ink ring outside it. */
const THUMB = 20;
const THUMB_BORDER = 2;
const ROUND = 999;

/** The swatch in the trigger: 1.5rem. */
const SWATCH = 24;

/** The eyedropper icon: 1.125rem. */
const EYEDROPPER_ICON = 18;

/** The sample color as HSV: saturation 91% and value 45% place the area thumb. */
const SAMPLE = { hex: '#0A5E73', hue: 192, saturation: 0.91, value: 0.45 };

/** The pure hue of the sample, for the area's base and the hue thumb (vector art, not a token). */
const PURE_HUE = '#00CCFF';

/** The ink ring outside a thumb: two 1px rings, 0–2px out. */
const THUMB_RING = [
  { color: 'color/ink', spread: 1 },
  { color: 'color/ink', spread: 2 },
];

const MONO = { ...font('small'), family: 'fontFamily/font-mono' };

/** The saturation (left to right) and brightness (top to bottom) area over the pure hue. */
const AREA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="${CONTROLS_WIDTH}" height="${AREA_HEIGHT}" viewBox="0 0 ${CONTROLS_WIDTH} ${AREA_HEIGHT}"><defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient><linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000"/></linearGradient></defs><rect width="${CONTROLS_WIDTH}" height="${AREA_HEIGHT}" rx="4" fill="${PURE_HUE}"/><rect width="${CONTROLS_WIDTH}" height="${AREA_HEIGHT}" rx="4" fill="url(#s)"/><rect width="${CONTROLS_WIDTH}" height="${AREA_HEIGHT}" rx="4" fill="url(#v)"/></svg>`;

/** The hue bar: the color wheel unrolled. */
const HUE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="${CONTROLS_WIDTH}" height="${HUE_HEIGHT}" viewBox="0 0 ${CONTROLS_WIDTH} ${HUE_HEIGHT}"><defs><linearGradient id="h" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF0000"/><stop offset="0.17" stop-color="#FFFF00"/><stop offset="0.33" stop-color="#00FF00"/><stop offset="0.5" stop-color="#00FFFF"/><stop offset="0.67" stop-color="#0000FF"/><stop offset="0.83" stop-color="#FF00FF"/><stop offset="1" stop-color="#FF0000"/></linearGradient></defs><rect width="${CONTROLS_WIDTH}" height="${HUE_HEIGHT}" rx="3" fill="url(#h)"/></svg>`;

/** A round dot of the pure hue, inside the hue thumb. */
const HUE_DOT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="${THUMB}" height="${THUMB}" viewBox="0 0 ${THUMB} ${THUMB}"><circle cx="10" cy="10" r="10" fill="${PURE_HUE}"/></svg>`;

/**
 * A thumb centered on a point of its parent.
 * @param {number} cx
 * @param {number} cy
 * @param {object} options fill or children
 */
const thumb = (cx, cy, options) =>
  frame(
    'thumb',
    {
      width: THUMB,
      height: THUMB,
      radius: ROUND,
      fill: options.fill ?? null,
      stroke: { color: 'color/ground', width: THUMB_BORDER },
      rings: THUMB_RING,
      absolute: true,
      x: Math.round(cx - THUMB / 2),
      y: Math.round(cy - THUMB / 2),
    },
    options.children ?? [],
  );

/** The area and its thumb at the sample's saturation and brightness. */
const area = () =>
  frame('area', { width: CONTROLS_WIDTH, height: AREA_HEIGHT }, [
    { type: 'svg', name: 'gradient', svg: AREA_SVG, absolute: true, x: 0, y: 0 },
    thumb(CONTROLS_WIDTH * SAMPLE.saturation, AREA_HEIGHT * (1 - SAMPLE.value), { fill: 'color/route' }),
  ]);

/** The hue bar and its thumb at the sample's hue. */
const hue = () =>
  frame('hue', { width: CONTROLS_WIDTH, height: HUE_HEIGHT }, [
    { type: 'svg', name: 'gradient', svg: HUE_SVG, absolute: true, x: 0, y: 0 },
    thumb((CONTROLS_WIDTH * SAMPLE.hue) / 360, HUE_HEIGHT / 2, {
      children: [{ type: 'svg', name: 'hue', svg: HUE_DOT_SVG, absolute: true, x: 0, y: 0 }],
    }),
  ]);

/** The hex field and the eyedropper button. */
const fieldRow = () =>
  frame('field row', { direction: 'HORIZONTAL', gap: 'dimension/space-2', fillWidth: true }, [
    frame(
      'field',
      {
        direction: 'HORIZONTAL',
        align: 'MIN',
        padX: 'dimension/space-3',
        minHeight: 'dimension/control-height',
        radius: 'dimension/radius-control',
        fill: 'color/surface',
        stroke: border('color/edge'),
        grow: true,
      },
      [text(SAMPLE.hex, { name: 'value', textProperty: 'Value', font: MONO })],
    ),
    frame(
      'eyedropper',
      {
        direction: 'HORIZONTAL',
        align: 'CENTER',
        width: 'dimension/control-height',
        height: 'dimension/control-height',
        radius: 'dimension/radius-control',
        fill: 'color/surface',
        stroke: border('color/edge'),
      },
      [icon('pipette', 'color/ink', EYEDROPPER_ICON)],
    ),
  ]);

/** The controls: area, hue bar, then the field row. */
const controls = () =>
  frame('controls', { direction: 'VERTICAL', gap: 'dimension/space-3', width: CONTROLS_WIDTH }, [area(), hue(), fieldRow()]);

/** The trigger: the swatch and the value in mono. */
const trigger = () =>
  frame(
    'trigger',
    {
      direction: 'HORIZONTAL',
      gap: 'dimension/space-2',
      padding: { left: 'dimension/space-2', right: 'dimension/space-3' },
      minHeight: 'dimension/control-height',
      radius: 'dimension/radius-control',
      fill: 'color/surface',
      stroke: border('color/edge'),
    },
    [
      frame('swatch', {
        width: SWATCH,
        height: SWATCH,
        radius: 'dimension/radius-control',
        fill: 'color/route',
        stroke: border('color/edge'),
      }),
      text(SAMPLE.hex, { name: 'value', font: MONO }),
    ],
  );

/** The floating panel around the controls. The shadow is not drawn. */
const panel = () =>
  frame(
    'panel',
    {
      direction: 'VERTICAL',
      padX: 'dimension/space-4',
      padY: 'dimension/space-4',
      radius: 'dimension/radius-surface',
      fill: 'color/surface-raised',
      stroke: border('color/edge'),
    },
    [controls()],
  );

/**
 * The layer tree of one variant.
 * @param {string} display
 */
function tree(display) {
  const label = text('Label', { name: 'label', textProperty: 'Label', font: FONTS.label });

  if (display === 'inline') return frame('color picker', { direction: 'VERTICAL', gap: 'dimension/space-1' }, [label, controls()]);

  return frame('color picker', { direction: 'VERTICAL', gap: 'dimension/space-1' }, [
    label,
    trigger(),
    ...(display === 'open' ? [frame('gap', { padding: { top: 'dimension/space-1' } }, [panel()])] : []),
  ]);
}

export const colorPicker = {
  name: 'Color picker',
  tag: 'focsd-color-picker',
  description: describe({
    tag: 'focsd-color-picker',
    summary: 'picks a color with an area, a hue bar or a hex value.',
    markup: '<focsd-color-picker label="Brand color" value="#0a5e73"></focsd-color-picker>',
    mapping:
      'Label → label attribute. Value → value attribute (the hex field; the trigger shows the same value). Display=inline → the inline attribute. Alpha, swatches and the contrast note are not drawn. The panel shadow is not drawn.',
    slug: 'color-picker',
  }),
  properties: { Display: DISPLAYS },
  guide: {
    intro: 'Display shows the closed trigger, the open panel, or the panel inline. In mockups, use Display=closed.',
    Display: {
      closed: 'Closed: the trigger with a swatch and the value',
      open: 'Open: the panel under the trigger',
      inline: 'Inline: the controls always shown',
    },
  },
  variants: DISPLAYS.map((display) => ({ props: { Display: display }, tree: tree(display) })),
};
