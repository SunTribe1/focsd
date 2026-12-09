/**
 * focsd-currency-field as Figma variants. Mirrors packages/components/src/focsd-currency-field.js
 * with forms/currency-field-base.js: one bordered box. At rest it shows the formatted amount; while
 * focused it shows the currency symbol (muted) before the plain number being edited.
 */
import { FIELD_STATES, fieldStack, valueText } from './field-parts.mjs';
import { compositeBox, inkFor } from './input-parts.mjs';
import { describe, grid, stateLabels, text } from './shared.mjs';

const CONTENTS = ['empty', 'filled'];

/**
 * The box's contents: the prefix only while editing (focus), then the amount or the placeholder.
 * @param {string} content
 * @param {string} state
 */
function parts(content, state) {
  const editing = state === 'focus';
  const prefix = text('$', { name: 'prefix', textProperty: 'Symbol', fill: 'color/ink-muted' });

  if (content === 'empty') return [...(editing ? [prefix] : []), { ...valueText(content, state), grow: true }];

  if (editing) return [prefix, text('1234.50', { name: 'editing value', textProperty: 'Editing value', grow: true })];

  return [text('$1,234.50', { name: 'value', textProperty: 'Value', fill: inkFor(state), grow: true })];
}

/**
 * The layer tree of one variant. The prefix and the input each pad space-3 on their start side.
 * @param {string} content
 * @param {string} state
 */
const tree = (content, state) => fieldStack(compositeBox(state, { gap: 'dimension/space-3' }, parts(content, state)), state);

export const currencyField = {
  name: 'Currency field',
  tag: 'focsd-currency-field',
  description: describe({
    tag: 'focsd-currency-field',
    summary: 'a money input that formats the amount for the locale when you leave it.',
    markup: '<focsd-currency-field label="Price" currency="USD" value="1234.5"></focsd-currency-field>',
    mapping:
      'Label, Hint → label and hint attributes. Placeholder → placeholder. Value → value, formatted with the currency attribute (USD by default). State=focus shows the editing form: Symbol, then Editing value. State → :focus-visible, the disabled attribute, and invalid → the error attribute (Error is its text).',
    slug: 'currency-field',
  }),
  properties: { Content: CONTENTS, State: FIELD_STATES },
  guide: {
    intro:
      'Content shows the field empty or with an amount. State shows how it reacts; focus shows the plain number being edited. In mockups, use State=default.',
    Content: {
      empty: 'Empty: shows the placeholder',
      filled: 'Filled: shows a formatted amount',
    },
    State: stateLabels(FIELD_STATES),
  },
  variants: grid({ name: 'Content', values: CONTENTS }, { name: 'State', values: FIELD_STATES }, tree),
};
