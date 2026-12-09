/**
 * focsd-slider and focsd-range-slider as Figma variants. Mirrors
 * packages/components/src/focsd-slider.js (focsd-range-slider shares its styles and parts) with
 * field-layout.js: the label and value above, the track with its fill and round thumbs, then the
 * hint and messages.
 */
import { messages } from './field-parts.mjs';
import { border, describe, FOCUS_RING, FONTS, frame, stateLabels, text } from './shared.mjs';

/** No disabled style in code (only aria-disabled), so no disabled state here. */
const STATES = ['default', 'focus', 'invalid'];

/** A realistic slider width on the sheet (it fills its container in code). */
const WIDTH = 280;

/** The track's 0.75rem inline margin, so the thumbs stay inside at 0% and 100%. */
const TRACK_MARGIN = 12;
const TRACK_WIDTH = WIDTH - 2 * TRACK_MARGIN;

/** The track's height is control-height (36px at default density). */
const TRACK_HEIGHT = 36;

/** The rail and fill: 0.375rem tall, centered in the track. */
const RAIL = 6;
const RAIL_TOP = (TRACK_HEIGHT - RAIL) / 2;

/** The thumb: 1.5rem round, 2px action border, centered on its value. */
const THUMB = 24;
const THUMB_BORDER = 2;
const THUMB_TOP = (TRACK_HEIGHT - THUMB) / 2;

/** Fully round (Figma clamps the radius to half the size). */
const ROUND = 999;

const OUTPUT_FONT = { ...FONTS.small, family: 'fontFamily/font-mono' };

/** Pixels from the track's start for a value from 0 to 100. */
const at = (percent) => Math.round((TRACK_WIDTH * percent) / 100);

/**
 * A thumb centered on a value; the focused one carries the ring.
 * @param {number} percent
 * @param {boolean} focused
 */
const thumb = (percent, focused) =>
  frame('thumb', {
    width: THUMB,
    height: THUMB,
    radius: ROUND,
    fill: 'color/surface',
    stroke: { color: 'color/action', width: THUMB_BORDER },
    rings: focused ? FOCUS_RING : [],
    absolute: true,
    x: at(percent) - THUMB / 2,
    y: THUMB_TOP,
  });

/**
 * The track: the rail, the fill between `from` and `to`, then the thumbs on top.
 * @param {number} from
 * @param {number} to
 * @param {number[]} thumbs
 * @param {string} state
 */
const track = (from, to, thumbs, state) =>
  frame('track margin', { padX: TRACK_MARGIN }, [
    frame('track', { width: TRACK_WIDTH, height: TRACK_HEIGHT }, [
      frame('rail', {
        width: TRACK_WIDTH,
        height: RAIL,
        radius: 'dimension/radius-tag',
        fill: 'color/surface-sunk',
        stroke: border(state === 'invalid' ? 'color/critical' : 'color/edge'),
        absolute: true,
        x: 0,
        y: RAIL_TOP,
      }),
      frame('fill', {
        width: at(to) - at(from),
        height: RAIL,
        radius: 'dimension/radius-tag',
        fill: 'color/action',
        absolute: true,
        x: at(from),
        y: RAIL_TOP,
      }),
      ...thumbs.map((percent, i) => thumb(percent, state === 'focus' && i === 0)),
    ]),
  ]);

/**
 * The whole slider: header (label and value), track, then messages.
 * @param {string} value the shown value
 * @param {object} trackTree
 * @param {string} state
 */
const sliderStack = (value, trackTree, state) =>
  frame('slider', { direction: 'VERTICAL', gap: 'dimension/space-1', width: WIDTH }, [
    frame('header', { direction: 'HORIZONTAL', gap: 'dimension/space-3', fillWidth: true }, [
      text('Label', { name: 'label', textProperty: 'Label', font: FONTS.label, grow: true }),
      text(value, { name: 'output', textProperty: 'Value', font: OUTPUT_FONT, fill: 'color/ink-muted' }),
    ]),
    trackTree,
    ...messages(state),
  ]);

export const slider = {
  name: 'Slider',
  tag: 'focsd-slider',
  description: describe({
    tag: 'focsd-slider',
    summary: 'picks a number from a range by dragging a thumb or with the arrow keys.',
    markup: '<focsd-slider label="Volume" min="0" max="100" value="60"></focsd-slider>',
    mapping:
      'Label, Hint → label and hint attributes. Value → the shown value (the component prints value, or value-text). State → :focus-visible on the thumb, and invalid → the error attribute (Error is its text).',
    slug: 'slider',
  }),
  properties: { State: STATES },
  guide: {
    intro: 'State shows how the slider reacts. In mockups, use State=default.',
    State: { ...stateLabels(STATES), focus: 'Focus (keyboard, on the thumb)' },
  },
  variants: STATES.map((state) => ({ props: { State: state }, tree: sliderStack('60', track(0, 60, [60], state), state) })),
};

export const rangeSlider = {
  name: 'Range slider',
  tag: 'focsd-range-slider',
  description: describe({
    tag: 'focsd-range-slider',
    summary: 'picks a lower and an upper value with two thumbs on one track.',
    markup: '<focsd-range-slider label="Price" min="0" max="100" value-low="25" value-high="75"></focsd-range-slider>',
    mapping:
      'Label, Hint → label and hint attributes. Value → the shown range (low – high). State → :focus-visible on a thumb, and invalid → the error attribute (Error is its text).',
    slug: 'range-slider',
  }),
  properties: { State: STATES },
  guide: {
    intro: 'State shows how the range slider reacts. In mockups, use State=default.',
    State: { ...stateLabels(STATES), focus: 'Focus (keyboard, on the lower thumb)' },
  },
  variants: STATES.map((state) => ({ props: { State: state }, tree: sliderStack('25 – 75', track(25, 75, [25, 75], state), state) })),
};
