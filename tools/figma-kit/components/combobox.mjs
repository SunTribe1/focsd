/**
 * focsd-combobox as Figma variants. Mirrors packages/components/src/focsd-combobox.js with
 * field.js, field-layout.js and combo.js (the listbox popup from listbox.js and surface.js): a text
 * input that filters a list of options opening under it.
 */
import { controlBox, fieldLabel, FIELD_WIDTH, messages, valueText } from './field-parts.mjs';
import { optionRow } from './listbox.mjs';
import { border, describe, frame, grid, stateLabels } from './shared.mjs';

const CONTENTS = ['empty', 'filled'];

/** Field states plus open: focused, with the popup showing the matches. */
export const COMBO_STATES = ['default', 'focus', 'open', 'disabled', 'invalid'];

/** Popup rows: label, text property. The first is the active option (keyboard). */
const MATCHES = [
  ['Nepal', 'Option 1'],
  ['Netherlands', 'Option 2'],
  ['New Zealand', 'Option 3'],
];

/**
 * The floating popup under the field: raised surface, edge border, space-1 padding. The shadow is
 * not drawn.
 * @param {object[]} rows option rows
 */
export const popup = (rows) =>
  frame(
    'popup',
    {
      direction: 'VERTICAL',
      padX: 'dimension/space-1',
      padY: 'dimension/space-1',
      radius: 'dimension/radius-surface',
      fill: 'color/surface-raised',
      stroke: border('color/edge'),
      fillWidth: true,
    },
    rows,
  );

/**
 * The popup's option rows: the first is active; `selected` marks which are chosen.
 * @param {boolean[]} selected
 */
export const matchRows = (selected) =>
  MATCHES.map(([label, textProperty], i) => {
    const state = selected[i] ? 'selected' : 'default';

    return optionRow(i === 0 ? 'focus' : state, { label, textProperty, fillWidth: true });
  });

/**
 * A field and its popup: label, control, the popup when open, then messages. In code the popup
 * floats over what follows; here it sits in the stack.
 * @param {object} control
 * @param {string} state
 * @param {object} list the popup
 */
export const comboStack = (control, state, list) =>
  frame('field', { direction: 'VERTICAL', gap: 'dimension/space-1', width: FIELD_WIDTH }, [
    fieldLabel(),
    control,
    ...(state === 'open' ? [list] : []),
    ...messages(state),
  ]);

/** Open is focused with the popup showing. */
export const controlState = (state) => (state === 'open' ? 'focus' : state);

/**
 * The layer tree of one variant.
 * @param {string} content
 * @param {string} state
 */
const tree = (content, state) =>
  comboStack(
    controlBox(controlState(state), {}, [valueText(content, controlState(state))]),
    state,
    popup(matchRows([false, content === 'filled', false])),
  );

export const combobox = {
  name: 'Combobox',
  tag: 'focsd-combobox',
  description: describe({
    tag: 'focsd-combobox',
    summary: 'a text input that filters a list of options as people type.',
    markup:
      '<focsd-combobox label="Country" placeholder="Start typing">\n  <focsd-option value="np">Nepal</focsd-option>\n  <focsd-option value="nl">Netherlands</focsd-option>\n</focsd-combobox>',
    mapping:
      'Label, Hint → label and hint attributes. Placeholder → placeholder; Value → the typed text or chosen option. Option 1–3 → focsd-option texts. State → :focus-visible, open (typing or Alt+Down), the disabled attribute, and invalid → the error attribute (Error is its text). The popup shadow is not drawn.',
    slug: 'combobox',
  }),
  properties: { Content: CONTENTS, State: COMBO_STATES },
  guide: {
    intro:
      'Content shows the input empty or with a value. State shows how it reacts, and Open shows the list. In mockups, use State=default.',
    Content: { empty: 'Empty: shows the placeholder', filled: 'Filled: shows a value' },
    State: { ...stateLabels(COMBO_STATES), open: 'Open: the list of matches, the first one active' },
  },
  variants: grid({ name: 'Content', values: CONTENTS }, { name: 'State', values: COMBO_STATES }, tree),
};
