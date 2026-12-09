/**
 * focsd-field as Figma variants. Mirrors packages/components/src/focsd-field.js with
 * field-layout.js and internal/field-messages.js: a label, the wrapped native input with the shared
 * text-control look, the hint, then one message (error over warning over success) with its icon.
 */
import { controlBox, fieldLabel, FIELD_WIDTH, hint } from './field-parts.mjs';
import { border, describe, FONTS, frame, grid, icon, stateLabels, text } from './shared.mjs';

const MESSAGES = ['none', 'success', 'warning', 'error'];

/** The wrapped control's own states; disabled is the native input's look, so it is not drawn. */
const STATES = ['default', 'focus'];

/** Per message: [color for the border, icon and words, icon, sample words, text property]. */
const MESSAGE_STYLES = {
  success: ['color/positive', 'check', 'Looks good.', 'Success'],
  warning: ['color/caution', 'alert-triangle', 'Check this value.', 'Warning'],
  error: ['color/critical', 'alert-circle', 'Enter a valid value.', 'Error'],
};

/**
 * The shown message: an icon and words in the message color.
 * @param {string} kind
 */
function message(kind) {
  const [color, iconName, words, property] = MESSAGE_STYLES[kind];

  return frame('message', { direction: 'HORIZONTAL', gap: 'dimension/space-1', crossAlign: 'MIN', fillWidth: true }, [
    icon(iconName, color, 'dimension/text-label-size'),
    text(words, { name: kind, textProperty: property, font: FONTS.label, fill: color, grow: true }),
  ]);
}

/**
 * The layer tree of one variant.
 * @param {string} kind
 * @param {string} state
 */
function tree(kind, state) {
  const edge = kind === 'none' ? 'color/edge' : MESSAGE_STYLES[kind][0];
  const control = controlBox(state, { stroke: border(edge) }, [text('Value', { name: 'value', textProperty: 'Value' })]);

  return frame('field', { direction: 'VERTICAL', gap: 'dimension/space-1', width: FIELD_WIDTH }, [
    fieldLabel(),
    control,
    hint(),
    ...(kind === 'none' ? [] : [message(kind)]),
  ]);
}

export const field = {
  name: 'Field',
  tag: 'focsd-field',
  description: describe({
    tag: 'focsd-field',
    summary: 'wraps any control, native or third-party, with a label, a hint and messages.',
    markup: '<focsd-field label="Website" hint="Start with https://."><input type="url" name="site" /></focsd-field>',
    mapping:
      "Label, Hint → label and hint attributes. Value → the wrapped input. Message → the success, warning or error attribute (the words are its text); error wins over warning, warning over success. State=focus → the input's :focus-visible.",
    slug: 'field',
  }),
  properties: { Message: MESSAGES, State: STATES },
  guide: {
    intro: 'Message shows the field with no message or one of three kinds. State shows keyboard focus. In mockups, use Message=none.',
    Message: {
      none: 'None: only the hint',
      success: 'Success: the value is accepted',
      warning: 'Warning: allowed, but check it',
      error: 'Error: must be fixed to submit',
    },
    State: stateLabels(STATES),
  },
  variants: grid({ name: 'Message', values: MESSAGES }, { name: 'State', values: STATES }, tree),
};
