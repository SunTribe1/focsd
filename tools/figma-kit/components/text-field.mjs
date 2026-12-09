/**
 * focsd-text-field as Figma variants. Mirrors packages/primitives/src/styles/field.js and
 * field-layout.js: the label above, the bordered control, then the hint and any error message.
 */
import { controlBox, FIELD_STATES, fieldStack, valueText } from './field-parts.mjs';
import { describe, grid, stateLabels } from './shared.mjs';

const CONTENTS = ['empty', 'filled'];

/**
 * The layer tree of one variant.
 * @param {string} content
 * @param {string} state
 */
const tree = (content, state) => fieldStack(controlBox(state, {}, [valueText(content, state)]), state);

export const textField = {
  name: 'Text field',
  tag: 'focsd-text-field',
  description: describe({
    tag: 'focsd-text-field',
    summary: 'a one-line text input with a label, hint and messages.',
    markup: '<focsd-text-field label="Email" hint="We send the receipt here." type="email"></focsd-text-field>',
    mapping:
      'Label, Hint → label and hint attributes. Placeholder → placeholder, Value → value. Content=empty shows the placeholder. State → :focus-visible, the disabled attribute, and invalid → the error attribute (Error is its text).',
    slug: 'text-field',
  }),
  properties: { Content: CONTENTS, State: FIELD_STATES },
  guide: {
    intro: 'Content shows the field empty or with a value. State shows how it reacts. In mockups, use State=default.',
    Content: {
      empty: 'Empty: shows the placeholder',
      filled: 'Filled: shows a value',
    },
    State: stateLabels(FIELD_STATES),
  },
  variants: grid({ name: 'Content', values: CONTENTS }, { name: 'State', values: FIELD_STATES }, tree),
};
