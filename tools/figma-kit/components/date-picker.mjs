/**
 * focsd-date-picker as Figma variants. Mirrors packages/components/src/focsd-date-picker.js,
 * packages/primitives/src/inputs/date-picker-base.js and styles/picker.js, field.js and
 * field-layout.js: a typed date with a calendar button, and a dialog with the calendar. Every value
 * is a variable name from the plan (see plan.mjs). The range and date-time pickers reuse the parts
 * exported here.
 */
import { calendarTree, SAMPLE_SELECTION } from './calendar.mjs';
import { controlBox, FIELD_STATES, FIELD_WIDTH, fieldLabel, messages } from './field-parts.mjs';
import { border, describe, font, FONTS, frame, grid, icon, stateLabels, text } from './shared.mjs';

export const PICKER_CONTENTS = ['empty', 'filled'];

/** The field states, plus open: the field with its calendar dialog under it. */
export const PICKER_STATES = [...FIELD_STATES, 'open'];

/** The placeholder the code shows (dateFormatPlaceholder). */
export const DATE_PLACEHOLDER = 'YYYY-MM-DD';

/** The calendar button's icon is 1.1rem. */
const TRIGGER_ICON_SIZE = 18;

/** Cancel and Done are max(target-min, 2.25rem) tall. */
const DIALOG_BUTTON_HEIGHT = 36;

/** Small muted labels such as "Start date". */
export const SUBLABEL_FONT = font('label', 'body', 'label');

/** The field's own state: open shows the field at rest. */
export const fieldState = (state) => (state === 'open' ? 'default' : state);

/**
 * One typed date input: the field's bordered control, growing to fill its row.
 * @param {string} state
 * @param {string} content
 * @param {{ value?: string, textProperty?: string }} [copy]
 */
export function dateInput(state, content, copy = {}) {
  const shown =
    content === 'empty'
      ? text(DATE_PLACEHOLDER, { name: 'placeholder', fill: 'color/ink-muted' })
      : text(copy.value ?? '2026-03-18', {
          name: 'value',
          textProperty: copy.textProperty ?? 'Value',
          fill: state === 'disabled' ? 'color/ink-muted' : 'color/ink',
        });

  return controlBox(state, { fillWidth: false, grow: true }, [shown]);
}

/**
 * The square calendar button the height of a control. The code gives it no disabled look, so it
 * stays as it is when the field is disabled.
 */
export const trigger = () =>
  frame(
    'trigger',
    {
      direction: 'HORIZONTAL',
      width: 'dimension/control-height',
      height: 'dimension/control-height',
      radius: 'dimension/radius-control',
      fill: 'color/surface',
      stroke: border('color/edge'),
    },
    [icon('calendar', 'color/ink', TRIGGER_ICON_SIZE)],
  );

/**
 * The whole field top to bottom: label, the control row, hint and message.
 * @param {object} row the control row
 * @param {string} state
 * @param {number} width
 */
export const pickerField = (row, state, width) =>
  frame('field', { direction: 'VERTICAL', gap: 'dimension/space-1', width }, [fieldLabel(), row, ...messages(state)]);

/**
 * A Cancel or Done button in the dialog: label text in a square-button box. Cancel has no border
 * or fill; Done (date and time picker) is solid action.
 * @param {string} label
 * @param {'cancel' | 'done'} kind
 */
export const dialogButton = (label, kind) =>
  frame(
    kind,
    {
      direction: 'HORIZONTAL',
      padX: 'dimension/space-3',
      minHeight: DIALOG_BUTTON_HEIGHT,
      radius: 'dimension/radius-control',
      fill: kind === 'done' ? 'color/action' : null,
      stroke: kind === 'done' ? border('color/action') : null,
    },
    [text(label, { name: 'label', font: FONTS.label, fill: kind === 'done' ? 'color/on-action' : 'color/ink' })],
  );

/**
 * The dialog panel: the calendar, any extra content, then the actions row (end-aligned).
 * @param {object} calendar
 * @param {object[]} [extra]
 * @param {object[]} [actions]
 */
export const dialogPanel = (calendar, extra = [], actions = []) =>
  frame(
    'dialog',
    {
      direction: 'VERTICAL',
      gap: 'dimension/space-3',
      padX: 'dimension/space-4',
      padY: 'dimension/space-4',
      radius: 'dimension/radius-surface',
      fill: 'color/surface-raised',
      stroke: border('color/edge'),
    },
    [
      calendar,
      ...extra,
      frame('actions', { direction: 'HORIZONTAL', align: 'MAX', gap: 'dimension/space-2', fillWidth: true }, [
        dialogButton('Cancel', 'cancel'),
        ...actions,
      ]),
    ],
  );

/**
 * The field, and in the open state the dialog drawn under it.
 * @param {object} field
 * @param {string} state
 * @param {object} panel
 */
export const withDialog = (field, state, panel) =>
  state === 'open' ? frame('picker', { direction: 'VERTICAL', gap: 'dimension/space-2' }, [field, panel]) : field;

/**
 * The layer tree of one variant.
 * @param {string} content
 * @param {string} state
 */
function tree(content, state) {
  const shownState = fieldState(state);

  const row = frame('row', { direction: 'HORIZONTAL', gap: 'dimension/space-1', fillWidth: true }, [
    dateInput(shownState, content),
    trigger(),
  ]);

  const selection = content === 'filled' ? SAMPLE_SELECTION.single : {};

  return withDialog(pickerField(row, shownState, FIELD_WIDTH), state, dialogPanel(calendarTree(selection)));
}

export const datePicker = {
  name: 'Date picker',
  tag: 'focsd-date-picker',
  description: describe({
    tag: 'focsd-date-picker',
    summary: 'a typed date with a button that opens a calendar dialog.',
    markup: '<focsd-date-picker label="Start date" hint="The first day of the contract." value="2026-03-18"></focsd-date-picker>',
    mapping:
      'Label, Hint → label and hint attributes. Value → value (YYYY-MM-DD). Content=empty shows the placeholder. State → :focus-visible, the disabled attribute, and invalid → the error attribute (Error is its text). State=open shows the dialog; in code it is modal and centered over a scrim.',
    slug: 'date-picker',
  }),
  properties: { Content: PICKER_CONTENTS, State: PICKER_STATES },
  guide: {
    intro:
      'Content shows the field empty or with a date. State shows how it reacts; open adds the calendar dialog. In mockups, use State=default.',
    Content: { empty: 'Empty: shows the date format', filled: 'Filled: shows a date' },
    State: { ...stateLabels(FIELD_STATES), open: 'Open: the calendar dialog' },
  },
  variants: grid({ name: 'Content', values: PICKER_CONTENTS }, { name: 'State', values: PICKER_STATES }, tree),
};
