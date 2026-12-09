/**
 * focsd-date-field as Figma variants. Mirrors packages/components/src/focsd-date-field.js with
 * inputs/date-field-base.js and styles/segments.js: month, day and year spinbutton segments in the
 * en-US order, split by muted slashes, in a box only as wide as its segments. Then hint and messages.
 */
import { FIELD_STATES, fieldStack } from './field-parts.mjs';
import { segment, segmentedBox } from './input-parts.mjs';
import { describe, grid, stateLabels, text } from './shared.mjs';

const CONTENTS = ['empty', 'filled'];

/** The segments in the en-US order; other locales reorder them. Empty segments show one dash per digit. */
const SEGMENTS = [
  { name: 'month', value: '03', empty: '––', property: 'Month' },
  { name: 'day', value: '14', empty: '––', property: 'Day' },
  { name: 'year', value: '2026', empty: '––––', property: 'Year' },
];

/** The literal between segments, muted. */
const slash = () => text('/', { name: 'literal', fill: 'color/ink-muted' });

/**
 * The layer tree of one variant. With keyboard focus, the first segment is tinted.
 * @param {string} content
 * @param {string} state
 */
function tree(content, state) {
  const [month, day, year] = SEGMENTS.map((part, index) => segment(part, content === 'filled', state, state === 'focus' && index === 0));

  return fieldStack(segmentedBox(state, [month, slash(), day, slash(), year]), state);
}

export const dateField = {
  name: 'Date field',
  tag: 'focsd-date-field',
  description: describe({
    tag: 'focsd-date-field',
    summary: 'a date typed into day, month and year segments, in the locale order.',
    markup: '<focsd-date-field label="Date of birth" hint="For example 03/14/1990."></focsd-date-field>',
    mapping:
      'Label, Hint → label and hint attributes. Month, Day, Year → value (YYYY-MM-DD in the form). The order and separators follow lang. State → :focus-visible on a segment, the disabled attribute, and invalid → the error attribute (Error is its text).',
    slug: 'date-field',
  }),
  properties: { Content: CONTENTS, State: FIELD_STATES },
  guide: {
    intro: 'Content shows the segments empty or with a date. State shows how it reacts. In mockups, use State=default.',
    Content: {
      empty: 'Empty: dashes in each segment',
      filled: 'Filled: shows a date',
    },
    State: stateLabels(FIELD_STATES),
  },
  variants: grid({ name: 'Content', values: CONTENTS }, { name: 'State', values: FIELD_STATES }, tree),
};
