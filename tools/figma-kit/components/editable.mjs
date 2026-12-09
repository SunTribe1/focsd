/**
 * focsd-editable as Figma variants. Mirrors packages/components/src/focsd-editable.js with
 * field-layout.js: the label above a quiet button that shows the value and an edit icon. While
 * editing, it shows a focsd-text-field (drawn here as a Text field instance).
 */
import { fieldLabel, FIELD_WIDTH, valueText } from './field-parts.mjs';
import { describe, FOCUS_RING, frame, grid, icon, stateLabels } from './shared.mjs';

const CONTENTS = ['empty', 'filled'];
const STATES = ['default', 'hover', 'focus', 'disabled', 'editing'];
const EDIT_ICON = 16;

/** A disabled display is dimmed. */
const DISABLED_OPACITY = 0.5;

/**
 * The display button: the value (underlined on hover) and the muted edit icon.
 * @param {string} content
 * @param {string} state
 */
function display(content, state) {
  const value = valueText(content, 'default');

  return frame(
    'display',
    {
      direction: 'HORIZONTAL',
      gap: 'dimension/space-2',
      padX: 'dimension/space-1',
      minHeight: 'dimension/control-height',
      radius: 'dimension/radius-control',
      rings: state === 'focus' ? FOCUS_RING : [],
      opacity: state === 'disabled' ? DISABLED_OPACITY : 1,
      fillWidth: true,
    },
    [{ ...value, underline: state === 'hover', grow: true }, icon('edit', 'color/ink-muted', EDIT_ICON)],
  );
}

/**
 * The layer tree of one variant.
 * @param {string} content
 * @param {string} state
 */
function tree(content, state) {
  if (state === 'editing') {
    const texts = content === 'filled' ? { Label: 'Label', Value: 'Value' } : { Label: 'Label', Placeholder: 'Placeholder' };

    return frame('editable', { direction: 'VERTICAL', width: FIELD_WIDTH }, [
      { type: 'instance', component: 'Text field', props: { Content: content, State: 'focus' }, texts, fillWidth: true },
    ]);
  }

  return frame('editable', { direction: 'VERTICAL', gap: 'dimension/space-1', width: FIELD_WIDTH }, [
    fieldLabel(),
    display(content, state),
  ]);
}

export const editable = {
  name: 'Editable',
  tag: 'focsd-editable',
  description: describe({
    tag: 'focsd-editable',
    summary: 'text people edit in place: click or press Enter on the value to change it.',
    markup: '<focsd-editable label="Project name" value="Harbor redesign"></focsd-editable>',
    mapping:
      'Label → label attribute. Value → value; Placeholder → placeholder (Content=empty). State → hover, :focus-visible, the disabled attribute, and editing (after a click or Enter, a focsd-text-field; multiline uses a textarea).',
    slug: 'editable',
  }),
  properties: { Content: CONTENTS, State: STATES },
  guide: {
    intro:
      'Content shows a value or the placeholder. State shows how it reacts, and Editing shows the text field. In mockups, use State=default.',
    Content: { empty: 'Empty: shows the placeholder', filled: 'Filled: shows the value' },
    State: { ...stateLabels(STATES), editing: 'Editing: the text field, focused' },
  },
  variants: grid({ name: 'Content', values: CONTENTS }, { name: 'State', values: STATES }, tree),
};
