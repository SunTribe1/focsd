/**
 * focsd-radio-group with three focsd-radio options as Figma variants. Mirrors
 * packages/components/src/focsd-radio-group.js and focsd-radio.js with field-layout.js: the group
 * label, the options stacked, then the hint and messages.
 */
import { messages } from './field-parts.mjs';
import { describe, FOCUS_RING, FONTS, frame, grid, stateLabels, text } from './shared.mjs';

const VALUES = ['none', 'selected'];
const STATES = ['default', 'focus', 'disabled', 'invalid'];
const OPTIONS = ['Option 1', 'Option 2', 'Option 3'];

/** Fully round (Figma clamps the radius to half the size). */
const ROUND = 999;

/** The indicator's border, and the dot at 40% of the indicator (16px at default density). */
const RING_WIDTH = 2;
const DOT = 6;

/**
 * The round indicator: edge border (action once checked, critical when the group is invalid).
 * @param {boolean} checked
 * @param {string} state
 */
function indicator(checked, state) {
  const accent = checked ? 'color/action' : 'color/edge';
  const dot = frame('dot', { width: DOT, height: DOT, radius: ROUND, fill: 'color/action' });

  return frame(
    'indicator',
    {
      direction: 'HORIZONTAL',
      align: 'CENTER',
      width: 'dimension/control-indicator',
      height: 'dimension/control-indicator',
      radius: ROUND,
      fill: 'color/surface',
      stroke: { color: state === 'invalid' ? 'color/critical' : accent, width: RING_WIDTH },
    },
    checked ? [dot] : [],
  );
}

/**
 * One radio: the indicator and its label; the roving tab stop carries the focus ring.
 * @param {string} label
 * @param {number} index
 * @param {string} state
 * @param {boolean} checked
 */
const radio = (label, index, state, checked) =>
  frame(
    'radio',
    {
      direction: 'HORIZONTAL',
      gap: 'dimension/space-3',
      minHeight: 'dimension/control-height',
      radius: 'dimension/radius-control',
      rings: state === 'focus' && index === 0 ? FOCUS_RING : [],
    },
    [
      indicator(checked, state),
      text(label, { name: 'label', textProperty: label, fill: state === 'disabled' ? 'color/ink-muted' : 'color/ink' }),
    ],
  );

/**
 * The layer tree of one variant. Selected checks the first option, which is also the tab stop.
 * @param {string} value
 * @param {string} state
 */
const tree = (value, state) =>
  frame('radio group', { direction: 'VERTICAL', gap: 'dimension/space-1' }, [
    text('Label', { name: 'label', textProperty: 'Label', font: FONTS.label }),
    frame(
      'group',
      { direction: 'VERTICAL', gap: 'dimension/space-1' },
      OPTIONS.map((label, index) => radio(label, index, state, value === 'selected' && index === 0)),
    ),
    ...messages(state, false),
  ]);

export const radioGroup = {
  name: 'Radio group',
  tag: 'focsd-radio-group',
  description: describe({
    tag: 'focsd-radio-group',
    summary: 'picks one option from a short list that is always visible.',
    markup:
      '<focsd-radio-group label="Delivery" value="standard"><focsd-radio value="standard">Standard</focsd-radio><focsd-radio value="express">Express</focsd-radio></focsd-radio-group>',
    mapping:
      'Label, Hint → label and hint attributes. Option 1–3 → the focsd-radio texts. Value=selected → the value attribute matching the first radio. State → :focus-visible on the tab stop radio, the disabled attribute on each focsd-radio, and invalid → the error attribute (Error is its text).',
    slug: 'radio-group',
  }),
  properties: { Value: VALUES, State: STATES },
  guide: {
    intro: 'Value shows the group with no choice or one. State shows how it reacts. In mockups, use State=default.',
    Value: {
      none: 'None: nothing chosen yet',
      selected: 'Selected: the first option is chosen',
    },
    State: stateLabels(STATES),
  },
  variants: grid({ name: 'Value', values: VALUES }, { name: 'State', values: STATES }, tree),
};
