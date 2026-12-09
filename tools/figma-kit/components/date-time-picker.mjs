/**
 * focsd-date-time-picker as Figma variants. Mirrors packages/components/src/focsd-date-time-picker.js
 * and packages/primitives/src/inputs/date-time-picker-base.js, with the time field from
 * focsd-time-field.js and styles/segments.js: a typed date, the calendar button and a time field in
 * one row, and a dialog with the calendar, a time field, Cancel and Done.
 */
import { calendarTree, SAMPLE_SELECTION } from './calendar.mjs';
import {
  dateInput,
  dialogButton,
  dialogPanel,
  fieldState,
  PICKER_CONTENTS,
  PICKER_STATES,
  pickerField,
  trigger,
  withDialog,
} from './date-picker.mjs';
import { FIELD_STATES } from './field-parts.mjs';
import { border, describe, FONTS, frame, grid, stateLabels, text } from './shared.mjs';

/** Room for the date input at its 8rem minimum, the button and the time field. */
const DATE_TIME_WIDTH = 360;

/** Segments are 0.1em apart. */
const SEGMENT_GAP = 2;

/** The sample time in the en-US 12-hour cycle: hour, minute, period. */
const TIME = ['09', '30', 'AM'];

/** An empty segment shows two en dashes. */
const EMPTY_SEGMENT = '––';

/**
 * One spinbutton segment: padded text, muted when empty or disabled.
 * @param {string} name
 * @param {string | null} value
 * @param {boolean} muted
 */
const segment = (name, value, muted) =>
  frame(name, { direction: 'HORIZONTAL', padX: 'dimension/space-1', padY: 'dimension/space-1', radius: 'dimension/radius-tag' }, [
    text(value ?? EMPTY_SEGMENT, { name: 'value', fill: muted || value === null ? 'color/ink-muted' : 'color/ink' }),
  ]);

/**
 * The time field's bordered group of segments: hour : minute and the day period.
 * @param {string} content
 * @param {boolean} disabled
 */
function timeControl(content, disabled) {
  const [hour, minute, period] = content === 'filled' ? TIME : [null, null, null];

  return frame(
    'time',
    {
      direction: 'HORIZONTAL',
      gap: SEGMENT_GAP,
      padX: 'dimension/space-2',
      minHeight: 'dimension/control-height',
      radius: 'dimension/radius-control',
      fill: 'color/surface',
      stroke: border('color/edge'),
      hatch: disabled ? 'color/hatch' : null,
    },
    [
      segment('hour', hour, disabled),
      text(':', { name: 'divider', fill: disabled ? 'color/ink-muted' : 'color/ink' }),
      segment('minute', minute, disabled),
      frame('period gap', { direction: 'HORIZONTAL', padding: { left: 'dimension/space-1' } }, [segment('period', period, disabled)]),
    ],
  );
}

/**
 * The layer tree of one variant. The inline time field's own label is hidden; the dialog's shows.
 * @param {string} content
 * @param {string} state
 */
function tree(content, state) {
  const shownState = fieldState(state);

  const row = frame('row', { direction: 'HORIZONTAL', gap: 'dimension/space-1', fillWidth: true }, [
    dateInput(shownState, content),
    trigger(),
    // The time field sits space-2 from the button: the row gap plus this inset.
    frame('time field', { direction: 'HORIZONTAL', padding: { left: 'dimension/space-1' } }, [
      timeControl(content, shownState === 'disabled'),
    ]),
  ]);

  const dialogTime = frame('time field', { direction: 'VERTICAL', gap: 'dimension/space-1' }, [
    text('Time', { name: 'label', font: FONTS.label }),
    timeControl('empty', false),
  ]);

  const selection = content === 'filled' ? SAMPLE_SELECTION.single : {};

  return withDialog(
    pickerField(row, shownState, DATE_TIME_WIDTH),
    state,
    dialogPanel(calendarTree(selection), [dialogTime], [dialogButton('Done', 'done')]),
  );
}

export const dateTimePicker = {
  name: 'Date time picker',
  tag: 'focsd-date-time-picker',
  description: describe({
    tag: 'focsd-date-time-picker',
    summary: 'a typed date, a calendar button and a time field in one labeled group.',
    markup: '<focsd-date-time-picker label="Starts at" value="2026-03-18T09:30"></focsd-date-time-picker>',
    mapping:
      'Label, Hint → label and hint attributes. Value → the date part of value (YYYY-MM-DDTHH:mm); the time segments follow the locale hour cycle. Content=empty shows the placeholder and empty segments. State → :focus-visible, the disabled attribute, and invalid → the error attribute (Error is its text). State=open shows the dialog; in code it is modal and centered over a scrim.',
    slug: 'date-time-picker',
  }),
  properties: { Content: PICKER_CONTENTS, State: PICKER_STATES },
  guide: {
    intro:
      'Content shows the field empty or with a date and time. State shows how it reacts; open adds the dialog with a time field and Done. In mockups, use State=default.',
    Content: { empty: 'Empty: format and empty time', filled: 'Filled: a date and time' },
    State: { ...stateLabels(FIELD_STATES), open: 'Open: the calendar and time dialog' },
  },
  variants: grid({ name: 'Content', values: PICKER_CONTENTS }, { name: 'State', values: PICKER_STATES }, tree),
};
