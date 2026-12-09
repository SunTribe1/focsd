/**
 * focsd-search-field as Figma variants. Mirrors packages/components/src/focsd-search-field.js with
 * forms/search-field-base.js and styles/adorned.js: a muted search icon at the start, the query, and
 * a clear button once there is text (not when disabled). Then the hint and messages.
 */
import { controlBox, FIELD_STATES, fieldStack, valueText } from './field-parts.mjs';
import { END_PADDING, endButton, SMALL_ICON } from './input-parts.mjs';
import { describe, grid, icon, stateLabels } from './shared.mjs';

const CONTENTS = ['empty', 'filled'];

/**
 * The layer tree of one variant.
 * @param {string} content
 * @param {string} state
 */
function tree(content, state) {
  const clear = content === 'filled' && state !== 'disabled';

  // The input leaves space-3 plus 1.5em at the start for the icon; space-2 after a 16px icon matches.
  const control = controlBox(state, { gap: 'dimension/space-2', padding: clear ? END_PADDING : undefined }, [
    icon('search', 'color/ink-muted', SMALL_ICON),
    { ...valueText(content, state), grow: true },
    ...(clear ? [endButton('clear', 'x', state)] : []),
  ]);

  return fieldStack(control, state);
}

export const searchField = {
  name: 'Search field',
  tag: 'focsd-search-field',
  description: describe({
    tag: 'focsd-search-field',
    summary: 'a search input with a search icon and a button that clears the query.',
    markup: '<focsd-search-field label="Search orders" placeholder="Order number or name"></focsd-search-field>',
    mapping:
      'Label, Hint → label and hint attributes. Placeholder → placeholder, Value → value. The clear button shows by itself once there is text; Escape clears too. State → :focus-visible, the disabled attribute, and invalid → the error attribute (Error is its text).',
    slug: 'search-field',
  }),
  properties: { Content: CONTENTS, State: FIELD_STATES },
  guide: {
    intro: 'Content shows the field empty or with a query. State shows how it reacts. In mockups, use State=default.',
    Content: {
      empty: 'Empty: shows the placeholder',
      filled: 'Filled: shows a query and the clear button',
    },
    State: stateLabels(FIELD_STATES),
  },
  variants: grid({ name: 'Content', values: CONTENTS }, { name: 'State', values: FIELD_STATES }, tree),
};
