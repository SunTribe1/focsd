/**
 * focsd-tag-input as Figma variants (closed). Mirrors packages/components/src/focsd-tag-input.js with
 * inputs/tag-input-base.js and styles/combo.js (comboStyles, taggedFieldStyles): one bordered box
 * holding the removable tags and a borderless text input. Then the hint and messages.
 */
import { FIELD_STATES, fieldStack, valueText } from './field-parts.mjs';
import { compositeBox, inkFor, SMALL_ICON } from './input-parts.mjs';
import { border, describe, FONTS, frame, grid, icon, stateLabels, text } from './shared.mjs';

const CONTENTS = ['empty', 'tags'];

/** Two sample tags, each with its own text property. */
const TAGS = [
  ['Design', 'Tag 1'],
  ['Research', 'Tag 2'],
];

/** The input's height: the control height (36px) minus the box's space-1 padding and border, top and bottom. */
const INPUT_HEIGHT = 26;

/**
 * One tag: a sunk chip with its label and a target-sized remove button.
 * @param {string} label
 * @param {string} property
 * @param {string} state
 */
const tag = (label, property, state) =>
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
      text(label, { name: 'label', textProperty: property, font: FONTS.small, fill: inkFor(state) }),
      frame('remove', { direction: 'HORIZONTAL', align: 'CENTER', width: 'dimension/target-min', height: 'dimension/target-min' }, [
        icon('x', inkFor(state), SMALL_ICON),
      ]),
    ],
  );

/**
 * The layer tree of one variant. field.js hatches the text input (part control) when disabled, not
 * the whole box.
 * @param {string} content
 * @param {string} state
 */
function tree(content, state) {
  const input = frame(
    'control',
    {
      direction: 'HORIZONTAL',
      align: 'MIN',
      padX: 'dimension/space-1',
      minHeight: INPUT_HEIGHT,
      hatch: state === 'disabled' ? 'color/hatch' : null,
      grow: true,
    },
    content === 'empty' ? [valueText('empty', state)] : [],
  );

  const tags = content === 'tags' ? TAGS.map(([label, property]) => tag(label, property, state)) : [];

  const box = compositeBox(state, { padX: 'dimension/space-2', padY: 'dimension/space-1', gap: 'dimension/space-1', hatch: null }, [
    ...tags,
    input,
  ]);

  return fieldStack(box, state);
}

export const tagInput = {
  name: 'Tag input',
  tag: 'focsd-tag-input',
  description: describe({
    tag: 'focsd-tag-input',
    summary: 'turns typed values into removable tags, with optional suggestions and reordering.',
    markup: '<focsd-tag-input label="Skills" placeholder="Add a skill" hint="Press Enter after each one."></focsd-tag-input>',
    mapping:
      'Label, Hint → label and hint attributes. Placeholder → placeholder. Tag 1, Tag 2 → value (the tags). Suggestions come from slotted focsd-option elements; sortable adds drag handles. State → :focus-visible, the disabled attribute, and invalid → the error attribute (Error is its text).',
    slug: 'tag-input',
  }),
  properties: { Content: CONTENTS, State: FIELD_STATES },
  guide: {
    intro:
      'Content shows the field empty or holding tags. State shows how it reacts. Duplicate a tag layer for more tags. In mockups, use State=default.',
    Content: {
      empty: 'Empty: shows the placeholder',
      tags: 'Tags: shows two tags',
    },
    State: stateLabels(FIELD_STATES),
  },
  variants: grid({ name: 'Content', values: CONTENTS }, { name: 'State', values: FIELD_STATES }, tree),
};
