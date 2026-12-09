/**
 * focsd-time-field as Figma variants. Mirrors packages/components/src/focsd-time-field.js with
 * inputs/time-field-base.js and styles/segments.js: hour and minute spinbutton segments split by a
 * colon, then the AM/PM segment (en-US uses the 12-hour cycle). Then the hint and messages.
 */
import { FIELD_STATES, fieldStack } from './field-parts.mjs';
import { inkFor, segment, segmentedBox } from './input-parts.mjs';
import { describe, frame, grid, stateLabels, text } from './shared.mjs';

const CONTENTS = ['empty', 'filled'];

const HOUR = { name: 'hour', value: '09', empty: '––', property: 'Hour' };
const MINUTE = { name: 'minute', value: '30', empty: '––', property: 'Minute' };

/** The period always shows a value (AM until set), so it has no empty form. */
const PERIOD = { name: 'period', value: 'AM', empty: 'AM', property: 'Period' };

/**
 * The layer tree of one variant. With keyboard focus, the hour segment is tinted.
 * @param {string} content
 * @param {string} state
 */
function tree(content, state) {
  const filled = content === 'filled';
  const divider = text(':', { name: 'divider', fill: inkFor(state) });

  // The period segment has margin-inline-start: space-1.
  const period = frame('period gap', { direction: 'HORIZONTAL', padding: { left: 'dimension/space-1' } }, [
    segment(PERIOD, true, state, false),
  ]);

  return fieldStack(
    segmentedBox(state, [segment(HOUR, filled, state, state === 'focus'), divider, segment(MINUTE, filled, state, false), period]),
    state,
  );
}

export const timeField = {
  name: 'Time field',
  tag: 'focsd-time-field',
  description: describe({
    tag: 'focsd-time-field',
    summary: 'a time typed into hour and minute segments, with AM/PM where the locale uses it.',
    markup: '<focsd-time-field label="Start time" hint="In your local time."></focsd-time-field>',
    mapping:
      'Label, Hint → label and hint attributes. Hour, Minute, Period → value (HH:MM, 24-hour, in the form). The 12- or 24-hour cycle follows lang or hour-cycle; a 24-hour field has no Period. State → :focus-visible on a segment, the disabled attribute, and invalid → the error attribute (Error is its text).',
    slug: 'time-field',
  }),
  properties: { Content: CONTENTS, State: FIELD_STATES },
  guide: {
    intro: 'Content shows the segments empty or with a time. State shows how it reacts. In mockups, use State=default.',
    Content: {
      empty: 'Empty: dashes in hour and minute',
      filled: 'Filled: shows a time',
    },
    State: stateLabels(FIELD_STATES),
  },
  variants: grid({ name: 'Content', values: CONTENTS }, { name: 'State', values: FIELD_STATES }, tree),
};
