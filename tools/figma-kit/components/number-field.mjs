/**
 * focsd-number-field as Figma variants. Mirrors packages/components/src/focsd-number-field.js with
 * forms/number-field-base.js and styles/adorned.js: a minus stepper, the centered number, and a plus
 * stepper, joined into one bordered row. Then the hint and messages.
 */
import { FIELD_STATES, fieldStack, valueText } from './field-parts.mjs';
import { ADORN_ICON, inkFor, ringsFor } from './input-parts.mjs';
import { border, describe, frame, grid, icon, stateLabels, text } from './shared.mjs';

const CONTENTS = ['empty', 'filled'];

/**
 * A stepper button: as wide as the control is tall, with a divider on the side that meets the input.
 * @param {string} name
 * @param {string} iconName
 * @param {'Left' | 'Right'} side
 * @param {string} state
 */
const stepper = (name, iconName, side, state) =>
  frame(
    name,
    {
      direction: 'HORIZONTAL',
      align: 'CENTER',
      width: 'dimension/control-height',
      minHeight: 'dimension/control-height',
      stroke: border('color/edge', [side]),
    },
    [icon(iconName, inkFor(state), ADORN_ICON)],
  );

/**
 * The layer tree of one variant. The outer row draws the border and corners; the steppers draw the
 * dividers. The input in the middle takes the focus ring and the disabled hatch.
 * @param {string} content
 * @param {string} state
 */
function tree(content, state) {
  const input = frame(
    'control',
    {
      direction: 'HORIZONTAL',
      padX: 'dimension/space-3',
      minHeight: 'dimension/control-height',
      hatch: state === 'disabled' ? 'color/hatch' : null,
      rings: ringsFor(state),
      grow: true,
    },
    [content === 'empty' ? valueText(content, state) : text('2', { name: 'value', textProperty: 'Value', fill: inkFor(state) })],
  );

  const spin = frame(
    'spin',
    {
      direction: 'HORIZONTAL',
      radius: 'dimension/radius-control',
      fill: 'color/surface',
      stroke: border(state === 'invalid' ? 'color/critical' : 'color/edge'),
      fillWidth: true,
    },
    [stepper('decrement', 'minus', 'Right', state), input, stepper('increment', 'plus', 'Left', state)],
  );

  return fieldStack(spin, state);
}

export const numberField = {
  name: 'Number field',
  tag: 'focsd-number-field',
  description: describe({
    tag: 'focsd-number-field',
    summary: 'a number input with minus and plus buttons that step the value.',
    markup: '<focsd-number-field label="Guests" min="1" max="12" step="1" value="2"></focsd-number-field>',
    mapping:
      'Label, Hint → label and hint attributes. Placeholder → placeholder, Value → value. Content=empty shows the placeholder. State → :focus-visible, the disabled attribute, and invalid → the error attribute (Error is its text).',
    slug: 'number-field',
  }),
  properties: { Content: CONTENTS, State: FIELD_STATES },
  guide: {
    intro: 'Content shows the field empty or with a number. State shows how it reacts. In mockups, use State=default.',
    Content: {
      empty: 'Empty: shows the placeholder',
      filled: 'Filled: shows a number',
    },
    State: stateLabels(FIELD_STATES),
  },
  variants: grid({ name: 'Content', values: CONTENTS }, { name: 'State', values: FIELD_STATES }, tree),
};
