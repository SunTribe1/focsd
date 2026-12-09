/**
 * focsd-password-field as Figma variants. Mirrors packages/components/src/focsd-password-field.js
 * with forms/password-field-base.js and styles/adorned.js: the bordered control with a show or hide
 * button inside its end edge, then the hint and messages.
 */
import { controlBox, FIELD_STATES, fieldStack, valueText } from './field-parts.mjs';
import { END_PADDING, endButton, inkFor } from './input-parts.mjs';
import { describe, grid, stateLabels, text } from './shared.mjs';

const CONTENTS = ['empty', 'filled', 'revealed'];

/** A typed password as the browser masks it. */
const MASK = '••••••••••';

/**
 * The control's text: the placeholder, the masked password, or the password in plain text.
 * @param {string} content
 * @param {string} state
 */
function value(content, state) {
  if (content === 'empty') return valueText(content, state);

  if (content === 'filled') return text(MASK, { name: 'masked', fill: inkFor(state) });

  return text('river-lamp-42', { name: 'value', textProperty: 'Password', fill: inkFor(state) });
}

/**
 * The layer tree of one variant. The button shows an eye to reveal, or a crossed eye to hide again.
 * @param {string} content
 * @param {string} state
 */
const tree = (content, state) =>
  fieldStack(
    controlBox(state, { padding: END_PADDING, gap: 'dimension/space-2' }, [
      { ...value(content, state), grow: true },
      endButton('reveal', content === 'revealed' ? 'eye-off' : 'eye', state),
    ]),
    state,
  );

export const passwordField = {
  name: 'Password field',
  tag: 'focsd-password-field',
  description: describe({
    tag: 'focsd-password-field',
    summary: 'a password input with a button that shows or hides what was typed.',
    markup: '<focsd-password-field label="Password" hint="At least 12 characters." autocomplete="new-password"></focsd-password-field>',
    mapping:
      'Label, Hint → label and hint attributes. Placeholder → placeholder. Content=revealed → the revealed attribute (Password is the plain text). State → :focus-visible, the disabled attribute, and invalid → the error attribute (Error is its text).',
    slug: 'password-field',
  }),
  properties: { Content: CONTENTS, State: FIELD_STATES },
  guide: {
    intro: 'Content shows the field empty, masked, or shown as plain text. State shows how it reacts. In mockups, use Content=filled.',
    Content: {
      empty: 'Empty: shows the placeholder',
      filled: 'Filled: the password is masked',
      revealed: 'Revealed: the password is shown',
    },
    State: stateLabels(FIELD_STATES),
  },
  variants: grid({ name: 'Content', values: CONTENTS }, { name: 'State', values: FIELD_STATES }, tree),
};
