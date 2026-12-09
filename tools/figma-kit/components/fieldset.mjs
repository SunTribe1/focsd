/**
 * focsd-fieldset as Figma variants. Mirrors packages/components/src/focsd-fieldset.js with
 * packages/primitives/src/styles/fieldset.js: a legend in subheading type, the optional hint and
 * error, then the grouped controls (Text field or Checkbox instances) with space-4 between them.
 */
import { FIELD_WIDTH, hint } from './field-parts.mjs';
import { describe, font, FONTS, frame, grid, stateLabels, text } from './shared.mjs';

const CONTENTS = ['fields', 'choices'];
const STATES = ['default', 'disabled', 'invalid'];

/** The grouped controls, as instances. A disabled fieldset disables every control inside it. */
const FIELDS = [
  ['First name', 'As on your passport.'],
  ['Last name', 'Leave empty if you have one name.'],
];

const CHOICES = [
  ['Email', 'Receipts and account news.'],
  ['Text message', 'Delivery updates only.'],
];

/**
 * The grouped controls of one variant.
 * @param {string} content
 * @param {string} state
 */
function items(content, state) {
  const controlState = state === 'disabled' ? 'disabled' : 'default';

  if (content === 'fields')
    return FIELDS.map(([label, help]) => ({
      type: 'instance',
      component: 'Text field',
      props: { Content: 'empty', State: controlState },
      texts: { Label: label, Hint: help },
    }));

  return CHOICES.map(([label, help]) => ({
    type: 'instance',
    component: 'Checkbox',
    props: { Checked: 'unchecked', State: controlState },
    texts: { Label: label, Hint: help },
  }));
}

/**
 * The layer tree of one variant. The legend's margin-block-end (space-1) adds to the grid gap.
 * @param {string} content
 * @param {string} state
 */
const tree = (content, state) =>
  frame('fieldset', { direction: 'VERTICAL', gap: 'dimension/space-2', width: FIELD_WIDTH }, [
    frame('legend', { direction: 'HORIZONTAL', padding: { bottom: 'dimension/space-1' } }, [
      text('Legend', { name: 'legend', textProperty: 'Legend', font: font('subheading') }),
    ]),
    hint(),
    ...(state === 'invalid'
      ? [
          text('Fill in at least one.', {
            name: 'error',
            textProperty: 'Error',
            font: FONTS.label,
            fill: 'color/critical',
            fillWidth: true,
          }),
        ]
      : []),
    frame('items', { direction: 'VERTICAL', gap: 'dimension/space-4' }, items(content, state)),
  ]);

export const fieldset = {
  name: 'Fieldset',
  tag: 'focsd-fieldset',
  description: describe({
    tag: 'focsd-fieldset',
    summary: 'a named group of related controls, with a legend, hint and error.',
    markup:
      '<focsd-fieldset label="Your name" hint="As you want it on the badge."><focsd-text-field label="First name"></focsd-text-field></focsd-fieldset>',
    mapping:
      'Legend → label attribute. Hint → hint attribute. Error → error attribute. Content → what you slot inside (any controls). State=disabled → the disabled attribute, which disables every control inside.',
    slug: 'fieldset',
  }),
  properties: { Content: CONTENTS, State: STATES },
  guide: {
    intro:
      'Content shows two kinds of grouped controls. State shows the group as a whole. Override the instances inside to change the controls. In mockups, use State=default.',
    Content: {
      fields: 'Fields: text fields that belong together',
      choices: 'Choices: checkboxes that answer one question',
    },
    State: stateLabels(STATES),
  },
  variants: grid({ name: 'Content', values: CONTENTS }, { name: 'State', values: STATES }, tree),
};
