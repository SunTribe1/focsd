/**
 * focsd-checkbox as Figma variants. Mirrors packages/components/src/focsd-checkbox.js with
 * choice.js and field-layout.js: the box and its label on one line, then the hint and messages.
 */
import { messages } from './field-parts.mjs';
import { describe, FOCUS_RING, frame, grid, icon, stateLabels, text } from './shared.mjs';

const CHECKED = ['unchecked', 'checked', 'mixed'];
const STATES = ['default', 'focus', 'disabled', 'invalid'];

/** The native box's corner, a little tighter than the control radius. */
const BOX_RADIUS = 2;

/** The box's border width (matches the radio and switch). */
const BOX_BORDER = 2;

/** Fill and border of the box: the accent (action, critical when invalid) once checked. */
function boxColors(checked, state) {
  if (state === 'disabled') return checked === 'unchecked' ? ['color/surface', 'color/edge'] : ['color/ink-muted', 'color/ink-muted'];
  const accent = state === 'invalid' ? 'color/critical' : 'color/action';

  return checked === 'unchecked' ? ['color/surface', state === 'invalid' ? accent : 'color/edge'] : [accent, accent];
}

/**
 * The box: empty, a check, or a dash for mixed.
 * @param {string} checked
 * @param {string} state
 */
function box(checked, state) {
  const [fill, stroke] = boxColors(checked, state);
  const mark = { checked: 'check', mixed: 'minus' }[checked];
  const markColor = state === 'disabled' ? 'color/surface' : 'color/on-action';

  return frame(
    'control',
    {
      direction: 'HORIZONTAL',
      align: 'CENTER',
      width: 'dimension/control-indicator',
      height: 'dimension/control-indicator',
      radius: BOX_RADIUS,
      fill,
      stroke: { color: stroke, width: BOX_BORDER },
      hatch: state === 'disabled' && checked === 'unchecked' ? 'color/hatch' : null,
      rings: state === 'focus' ? FOCUS_RING : [],
    },
    mark ? [icon(mark, markColor, 12)] : [],
  );
}

/**
 * The layer tree of one variant.
 * @param {string} checked
 * @param {string} state
 */
const tree = (checked, state) =>
  frame('checkbox', { direction: 'VERTICAL', gap: 'dimension/space-1' }, [
    frame('label', { direction: 'HORIZONTAL', gap: 'dimension/space-3', minHeight: 'dimension/control-height' }, [
      box(checked, state),
      text('Label', { name: 'text', textProperty: 'Label', fill: state === 'disabled' ? 'color/ink-muted' : 'color/ink' }),
    ]),
    ...messages(state, false),
  ]);

export const checkbox = {
  name: 'Checkbox',
  tag: 'focsd-checkbox',
  description: describe({
    tag: 'focsd-checkbox',
    summary: 'a box people check on or off, with its label on the same line.',
    markup: '<focsd-checkbox hint="You can unsubscribe at any time.">Send me updates</focsd-checkbox>',
    mapping:
      'Label → the text content. Hint → hint attribute. Checked → the checked attribute; mixed → the indeterminate property. State → :focus-visible, the disabled attribute, and invalid → the error attribute (Error is its text).',
    slug: 'checkbox',
  }),
  properties: { Checked: CHECKED, State: STATES },
  guide: {
    intro: 'Checked shows the value. State shows how it reacts. In mockups, use State=default.',
    Checked: {
      unchecked: 'Unchecked',
      checked: 'Checked',
      mixed: 'Mixed: some items below it are checked',
    },
    State: stateLabels(STATES),
  },
  variants: grid({ name: 'Checked', values: CHECKED }, { name: 'State', values: STATES }, tree),
};
