/**
 * focsd-otp-field as Figma variants. Mirrors packages/components/src/focsd-otp-field.js with
 * forms/otp-field-base.js and field-layout.js: the label, six square cells with one digit each in
 * mono subheading type, then the hint and messages.
 */
import { FIELD_STATES, fieldStack } from './field-parts.mjs';
import { inkFor, ringsFor } from './input-parts.mjs';
import { border, describe, frame, grid, stateLabels, text } from './shared.mjs';

const CONTENTS = ['empty', 'filled'];

/** The default length is 6. */
const DIGITS = ['4', '8', '2', '9', '1', '5'];

/** Mono subheading type, in the inherited regular weight. */
const DIGIT_FONT = {
  family: 'fontFamily/font-mono',
  size: 'dimension/text-subheading-size',
  weight: 'number/text-body-weight',
  lineHeight: 'number/text-subheading-line-height',
};

/**
 * One cell: a control-height square. Its border follows the field's message color (critical when
 * invalid). The code sets no disabled look beyond the native one, so disabled only mutes the digit.
 * @param {string} digit (empty string for an empty cell)
 * @param {number} index
 * @param {string} state
 * @param {boolean} focused
 */
const cell = (digit, index, state, focused) =>
  frame(
    `cell ${index + 1}`,
    {
      direction: 'HORIZONTAL',
      align: 'CENTER',
      width: 'dimension/control-height',
      height: 'dimension/control-height',
      radius: 'dimension/radius-control',
      fill: 'color/surface',
      stroke: border(state === 'invalid' ? 'color/critical' : 'color/edge'),
      rings: focused ? ringsFor(state) : [],
    },
    digit ? [text(digit, { name: 'digit', textProperty: `Digit ${index + 1}`, font: DIGIT_FONT, fill: inkFor(state) })] : [],
  );

/**
 * The layer tree of one variant. Focus sits in the first cell when empty and the last when filled.
 * @param {string} content
 * @param {string} state
 */
function tree(content, state) {
  const focused = content === 'filled' ? DIGITS.length - 1 : 0;

  const group = frame(
    'group',
    { direction: 'HORIZONTAL', gap: 'dimension/space-2' },
    DIGITS.map((digit, index) => cell(content === 'filled' ? digit : '', index, state, index === focused)),
  );

  return fieldStack(group, state);
}

export const otpField = {
  name: 'OTP field',
  tag: 'focsd-otp-field',
  description: describe({
    tag: 'focsd-otp-field',
    summary: 'a one-time code input: one cell per digit, with paste and auto-advance.',
    markup: '<focsd-otp-field label="Verification code" length="6" autocomplete="one-time-code"></focsd-otp-field>',
    mapping:
      'Label, Hint → label and hint attributes. Digit 1 to Digit 6 → value, one character per cell; the cell count is length (6 by default). State → :focus-visible on a cell, the disabled attribute, and invalid → the error attribute (Error is its text).',
    slug: 'otp-field',
  }),
  properties: { Content: CONTENTS, State: FIELD_STATES },
  guide: {
    intro: 'Content shows the cells empty or with a full code. State shows how it reacts. In mockups, use State=default.',
    Content: {
      empty: 'Empty: no digits yet',
      filled: 'Filled: every cell has a digit',
    },
    State: stateLabels(FIELD_STATES),
  },
  variants: grid({ name: 'Content', values: CONTENTS }, { name: 'State', values: FIELD_STATES }, tree),
};
