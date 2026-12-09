/**
 * focsd-multi-select as Figma variants. Mirrors packages/components/src/focsd-multi-select.js with
 * combo.js (taggedFieldStyles and the tag parts), field.js and field-layout.js: chosen values show
 * as removable tags inside the bordered field, before the text input.
 */
import { comboStack, COMBO_STATES, controlState, matchRows, popup } from './combobox.mjs';
import { controlBox, valueText } from './field-parts.mjs';
import { border, describe, font, frame, grid, icon, stateLabels, text } from './shared.mjs';

const CONTENTS = ['empty', 'filled'];

/** The remove button's x icon. */
const REMOVE_ICON = 16;

/** The tags of the filled variant: label, text property. */
const TAGS = [
  ['Nepal', 'Tag 1'],
  ['Netherlands', 'Tag 2'],
];

/**
 * One tag: sunk fill, edge border, tag radius, small text and a 24px remove button.
 * @param {string} label
 * @param {string} textProperty
 * @param {boolean} off disabled
 */
const tag = (label, textProperty, off) =>
  frame(
    'tag',
    {
      direction: 'HORIZONTAL',
      gap: 'dimension/space-1',
      padding: { left: 'dimension/space-2' },
      radius: 'dimension/radius-tag',
      fill: 'color/surface-sunk',
      stroke: border('color/edge'),
    },
    [
      text(label, { name: 'label', textProperty, font: font('small'), fill: off ? 'color/ink-muted' : 'color/ink' }),
      frame('remove', { direction: 'HORIZONTAL', align: 'CENTER', minWidth: 'dimension/target-min', minHeight: 'dimension/target-min' }, [
        icon('x', off ? 'color/ink-muted' : 'color/ink', REMOVE_ICON),
      ]),
    ],
  );

/**
 * The layer tree of one variant.
 * @param {string} content
 * @param {string} state
 */
function tree(content, state) {
  const filled = content === 'filled';
  const shown = controlState(state);

  const input = frame('input', { padX: 'dimension/space-1', minHeight: 'dimension/control-height-inner', grow: true }, [
    valueText('empty', shown),
  ]);

  const control = controlBox(shown, { name: 'field', gap: 'dimension/space-1', padX: 'dimension/space-2', padY: 'dimension/space-1' }, [
    ...(filled ? TAGS.map(([label, textProperty]) => tag(label, textProperty, state === 'disabled')) : []),
    input,
  ]);

  return comboStack(control, state, popup(matchRows([filled, filled, false])));
}

export const multiSelect = {
  name: 'Multi-select',
  tag: 'focsd-multi-select',
  description: describe({
    tag: 'focsd-multi-select',
    summary: 'picks several options from a list that filters as people type; choices show as tags.',
    markup:
      '<focsd-multi-select label="Countries" placeholder="Add a country">\n  <focsd-option value="np">Nepal</focsd-option>\n  <focsd-option value="nl">Netherlands</focsd-option>\n</focsd-multi-select>',
    mapping:
      'Label, Hint → label and hint attributes. Placeholder → placeholder. Tag 1–2 → the chosen focsd-option texts. Option 1–3 → focsd-option texts. State → :focus-visible, open (typing or Alt+Down), the disabled attribute, and invalid → the error attribute (Error is its text). The popup shadow is not drawn.',
    slug: 'multi-select',
  }),
  properties: { Content: CONTENTS, State: COMBO_STATES },
  guide: {
    intro:
      'Content shows the field with no choices or with two tags. State shows how it reacts, and Open shows the list. In mockups, use State=default.',
    Content: { empty: 'Empty: shows the placeholder', filled: 'Filled: two chosen values as tags' },
    State: { ...stateLabels(COMBO_STATES), open: 'Open: the list of matches, the first one active' },
  },
  variants: grid({ name: 'Content', values: CONTENTS }, { name: 'State', values: COMBO_STATES }, tree),
};
