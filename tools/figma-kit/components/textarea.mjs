/**
 * focsd-textarea as Figma variants. Mirrors packages/components/src/focsd-textarea.js with
 * field.js and field-layout.js: a multi-line control, padded top and bottom, three rows tall.
 */
import { controlBox, FIELD_STATES, fieldStack, valueText } from './field-parts.mjs';
import { describe, grid, stateLabels } from './shared.mjs';

const CONTENTS = ['empty', 'filled'];

/** Three rows of body text (3 × 15px × 1.55) plus space-2 padding and the border, at default density. */
const HEIGHT = 88;

/**
 * The layer tree of one variant.
 * @param {string} content
 * @param {string} state
 */
const tree = (content, state) =>
  fieldStack(
    controlBox(state, { direction: 'VERTICAL', padY: 'dimension/space-2', height: HEIGHT }, [
      { ...valueText(content, state), fillWidth: true },
    ]),
    state,
  );

export const textarea = {
  name: 'Textarea',
  tag: 'focsd-textarea',
  description: describe({
    tag: 'focsd-textarea',
    summary: 'a multi-line text input with a label, hint and messages.',
    markup: '<focsd-textarea label="Message" hint="Up to 500 characters." rows="3"></focsd-textarea>',
    mapping:
      'Label, Hint → label and hint attributes. Placeholder → placeholder, Value → value. Content=empty shows the placeholder. State → :focus-visible, the disabled attribute, and invalid → the error attribute (Error is its text). Height is rows="3".',
    slug: 'textarea',
  }),
  properties: { Content: CONTENTS, State: FIELD_STATES },
  guide: {
    intro: 'Content shows the field empty or with text. State shows how it reacts. In mockups, use State=default.',
    Content: {
      empty: 'Empty: shows the placeholder',
      filled: 'Filled: shows text',
    },
    State: stateLabels(FIELD_STATES),
  },
  variants: grid({ name: 'Content', values: CONTENTS }, { name: 'State', values: FIELD_STATES }, tree),
};
