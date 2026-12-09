/**
 * focsd-select as Figma variants (closed). Mirrors packages/components/src/focsd-select.js with
 * field-layout.js: the label above, a bordered trigger with the value and a chevron, then messages.
 */
import { controlBox, FIELD_STATES, fieldStack, valueText } from './field-parts.mjs';
import { describe, grid, icon, stateLabels } from './shared.mjs';

const CONTENTS = ['empty', 'filled'];

/**
 * The layer tree of one variant.
 * @param {string} content
 * @param {string} state
 */
function tree(content, state) {
  const chevron = icon('chevron-down', state === 'disabled' ? 'color/ink-muted' : 'color/ink', 16);
  const trigger = controlBox(state, { name: 'trigger', gap: 'dimension/space-3' }, [{ ...valueText(content, state), grow: true }, chevron]);

  return fieldStack(trigger, state);
}

export const select = {
  name: 'Select',
  tag: 'focsd-select',
  description: describe({
    tag: 'focsd-select',
    summary: 'picks one option from a list that opens under a trigger.',
    markup:
      '<focsd-select label="Country" placeholder="Choose a country"><focsd-option value="nl">Netherlands</focsd-option></focsd-select>',
    mapping:
      'Label, Hint → label and hint attributes. Placeholder → placeholder; Value → the chosen focsd-option text. Content=empty shows the placeholder. State → :focus-visible, the disabled attribute, and invalid → the error attribute (Error is its text).',
    slug: 'select',
  }),
  properties: { Content: CONTENTS, State: FIELD_STATES },
  guide: {
    intro: 'Content shows the select with no choice or with one. State shows how it reacts. In mockups, use State=default.',
    Content: {
      empty: 'Empty: shows the placeholder',
      filled: 'Filled: shows the chosen option',
    },
    State: stateLabels(FIELD_STATES),
  },
  variants: grid({ name: 'Content', values: CONTENTS }, { name: 'State', values: FIELD_STATES }, tree),
};
