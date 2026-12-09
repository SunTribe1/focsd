/**
 * Pieces shared by the text input specs (number, password, search, phone, currency, tag input, date
 * and time). Mirrors packages/primitives/src/styles/adorned.js (the clear, reveal and stepper
 * buttons) and the composite field boxes in combo.js, segments.js and the phone and currency fields.
 */
import { controlBox } from './field-parts.mjs';
import { border, FOCUS_RING, frame, icon, text } from './shared.mjs';

/** The adorned buttons' icon: font-size 1.1rem, about 18px. */
export const ADORN_ICON = 18;

/** The leading icon of the search field and small icons in tags: 1em of body or small text. */
export const SMALL_ICON = 16;

/** Ink when enabled, muted when disabled. */
export const inkFor = (state) => (state === 'disabled' ? 'color/ink-muted' : 'color/ink');

/**
 * The bordered box of a field that holds several parts (phone, currency, tags, date and time
 * segments). The border turns ink while focus is inside it (`:focus-within`), critical when invalid.
 * @param {string} state
 * @param {object} options extra frame options
 * @param {object[]} children
 */
export function compositeBox(state, options, children) {
  const edge = { focus: 'color/ink', invalid: 'color/critical' }[state] ?? 'color/edge';

  return controlBox(state, { name: 'field', stroke: border(edge), ...options }, children);
}

/** The end button's side: the control height (36px) minus both 1px borders. */
const END_BUTTON = 34;

/**
 * A borderless button inside the control's end edge (clear or reveal): inset by the border, as
 * tall as the control minus both borders, square.
 * @param {string} name
 * @param {string} iconName
 * @param {string} state
 */
export const endButton = (name, iconName, state) =>
  frame(name, { direction: 'HORIZONTAL', align: 'CENTER', width: END_BUTTON, height: END_BUTTON, radius: 'dimension/radius-control' }, [
    icon(iconName, inkFor(state), ADORN_ICON),
  ]);

/** Right padding that leaves only the border between an end button and the control's edge. */
export const END_PADDING = { left: 'dimension/space-3', right: 'dimension/border-width' };

/** Focus ring rings, or none. */
export const ringsFor = (state) => (state === 'focus' ? FOCUS_RING : []);

/** The segments' gap: 0.1em of body text, rounded to 2px. */
const SEGMENT_GAP = 2;

/** A segment's minimum width: 2ch of body text. */
const SEGMENT_MIN = 16;

/**
 * One spinbutton segment of a date or time field (styles/segments.js): padded, with a tag radius,
 * tinted while focused. An empty segment shows dashes in muted ink.
 * @param {{ name: string, value: string, empty: string, property: string }} part
 * @param {boolean} filled
 * @param {string} state
 * @param {boolean} focused
 */
export const segment = ({ name, value, empty, property }, filled, state, focused) =>
  frame(
    name,
    {
      direction: 'HORIZONTAL',
      align: 'CENTER',
      padX: 'dimension/space-1',
      padY: 'dimension/space-1',
      minWidth: SEGMENT_MIN,
      radius: 'dimension/radius-tag',
      fill: focused ? 'color/surface-sunk' : null,
    },
    [
      filled
        ? text(value, { name: 'value', textProperty: property, fill: inkFor(state) })
        : text(empty, { name: 'empty', fill: 'color/ink-muted' }),
    ],
  );

/**
 * The segmented field box (styles/segments.js): only as wide as its segments, border in the
 * message color (no ink border on focus), the ring around the whole box, hatched when disabled.
 * @param {string} state
 * @param {object[]} children
 */
export const segmentedBox = (state, children) =>
  controlBox(state, { name: 'field', align: 'MIN', padX: 'dimension/space-2', gap: SEGMENT_GAP, fillWidth: false }, children);
