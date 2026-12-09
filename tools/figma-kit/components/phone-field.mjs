/**
 * focsd-phone-field as Figma variants (closed). Mirrors packages/components/src/focsd-phone-field.js
 * with inputs/phone-field-base.js: one bordered box holding the country flag, the country code
 * (a combobox), a quiet divider and the national number. Then the example, hint and messages.
 */
import { FIELD_STATES, fieldStack } from './field-parts.mjs';
import { compositeBox, inkFor } from './input-parts.mjs';
import { border, describe, font, frame, grid, stateLabels, text } from './shared.mjs';

const CONTENTS = ['empty', 'filled'];

/** The flag is an emoji in code (1.125rem); a 20 × 14 placeholder stands in for it here. */
const FLAG = { width: 20, height: 14, radius: 2 };

/** The country input: 7.5ch of body text, about 64px, padding included. */
const COUNTRY_WIDTH = 64;

/** The inner parts' height: the control height (36px) minus both 1px borders. */
const INNER_HEIGHT = 34;

/** The sample number in the national format, and the same pattern for the example line. */
const SAMPLE = '(201) 555-0123';

/**
 * The layer tree of one variant. The box has no padding of its own; each part pads itself.
 * @param {string} content
 * @param {string} state
 */
function tree(content, state) {
  const ink = inkFor(state);

  const flag = frame('flag', { direction: 'HORIZONTAL', padding: { left: 'dimension/space-2' } }, [
    frame('flag placeholder', { ...FLAG, fill: 'color/surface-sunk', stroke: border('color/edge-quiet') }),
  ]);

  const country = frame(
    'country',
    {
      direction: 'HORIZONTAL',
      padX: 'dimension/space-2',
      width: COUNTRY_WIDTH,
      minHeight: INNER_HEIGHT,
      stroke: border('color/edge-quiet', ['Right']),
    },
    [text('US +1', { name: 'code', textProperty: 'Country', fill: ink })],
  );

  // field.js hatches the number input (part control) when disabled, not the whole box.
  const number = frame(
    'control',
    {
      direction: 'HORIZONTAL',
      align: 'MIN',
      padX: 'dimension/space-2',
      minHeight: INNER_HEIGHT,
      hatch: state === 'disabled' ? 'color/hatch' : null,
      grow: true,
    },
    content === 'filled' ? [text(SAMPLE, { name: 'value', textProperty: 'Value', fill: ink })] : [],
  );

  const box = compositeBox(state, { padX: 0, gap: 0, hatch: null }, [flag, country, number]);

  const example = text(`For example ${SAMPLE}`, {
    name: 'example',
    textProperty: 'Example',
    font: font('label', 'small'),
    fill: 'color/ink-muted',
  });

  // The example sits right under the box, before the hint and message.
  return fieldStack(frame('body', { direction: 'VERTICAL', gap: 'dimension/space-1', fillWidth: true }, [box, example]), state);
}

export const phoneField = {
  name: 'Phone field',
  tag: 'focsd-phone-field',
  description: describe({
    tag: 'focsd-phone-field',
    summary: 'a phone number input with a searchable country code and an example number.',
    markup: '<focsd-phone-field label="Mobile number" country="US" hint="We text the code here."></focsd-phone-field>',
    mapping:
      'Label, Hint → label and hint attributes. Country → the country attribute (shown as code and dial prefix). Value → value; the form gets it in E.164. Example comes from the country. State → :focus-visible, the disabled attribute, and invalid → the error attribute (Error is its text).',
    slug: 'phone-field',
  }),
  properties: { Content: CONTENTS, State: FIELD_STATES },
  guide: {
    intro:
      'Content shows the field empty or with a number. State shows how it reacts. Replace the flag placeholder with the real flag. In mockups, use State=default.',
    Content: {
      empty: 'Empty: only the country is set',
      filled: 'Filled: shows a number',
    },
    State: stateLabels(FIELD_STATES),
  },
  variants: grid({ name: 'Content', values: CONTENTS }, { name: 'State', values: FIELD_STATES }, tree),
};
