/**
 * focsd-date-range-picker as Figma variants. Mirrors packages/components/src/focsd-date-range-picker.js
 * and packages/primitives/src/inputs/date-range-picker-base.js with styles/picker.js: a start and an
 * end date, each with a small label, one calendar button, and a calendar dialog in range mode.
 */
import { calendarTree, SAMPLE_SELECTION } from './calendar.mjs';
import {
  dateInput,
  dialogPanel,
  fieldState,
  PICKER_CONTENTS,
  PICKER_STATES,
  pickerField,
  SUBLABEL_FONT,
  trigger,
  withDialog,
} from './date-picker.mjs';
import { FIELD_STATES } from './field-parts.mjs';
import { describe, frame, grid, stateLabels, text } from './shared.mjs';

/** Wide enough for both inputs at their 8rem minimum, the two small labels and the button. */
const RANGE_WIDTH = 480;

/** A small muted label before an input. */
const sublabel = (content) => text(content, { name: 'sublabel', font: SUBLABEL_FONT, fill: 'color/ink-muted' });

/**
 * The layer tree of one variant. Keyboard focus lands on the start date.
 * @param {string} content
 * @param {string} state
 */
function tree(content, state) {
  const shownState = fieldState(state);
  const endState = shownState === 'focus' ? 'default' : shownState;

  const row = frame('row', { direction: 'HORIZONTAL', gap: 'dimension/space-1', fillWidth: true }, [
    sublabel('Start date'),
    dateInput(shownState, content, { value: '2026-03-16', textProperty: 'Start' }),
    sublabel('End date'),
    dateInput(endState, content, { value: '2026-03-20', textProperty: 'End' }),
    trigger(),
  ]);

  const selection = content === 'filled' ? SAMPLE_SELECTION.range : {};

  return withDialog(pickerField(row, shownState, RANGE_WIDTH), state, dialogPanel(calendarTree(selection)));
}

export const dateRangePicker = {
  name: 'Date range picker',
  tag: 'focsd-date-range-picker',
  description: describe({
    tag: 'focsd-date-range-picker',
    summary: 'a typed start and end date with a button that opens a range calendar.',
    markup: '<focsd-date-range-picker label="Travel dates" value-start="2026-03-16" value-end="2026-03-20"></focsd-date-range-picker>',
    mapping:
      'Label, Hint → label and hint attributes. Start, End → value-start and value-end (YYYY-MM-DD). Content=empty shows the placeholders. State → :focus-visible, the disabled attribute, and invalid → the error attribute (Error is its text). State=open shows the dialog; in code it is modal and centered over a scrim.',
    slug: 'date-range-picker',
  }),
  properties: { Content: PICKER_CONTENTS, State: PICKER_STATES },
  guide: {
    intro:
      'Content shows the range empty or chosen. State shows how it reacts; open adds the range calendar. In mockups, use State=default.',
    Content: { empty: 'Empty: shows the date format', filled: 'Filled: shows a start and end date' },
    State: { ...stateLabels(FIELD_STATES), open: 'Open: the range calendar dialog' },
  },
  variants: grid({ name: 'Content', values: PICKER_CONTENTS }, { name: 'State', values: PICKER_STATES }, tree),
};
