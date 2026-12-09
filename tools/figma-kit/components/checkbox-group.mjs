/**
 * focsd-checkbox-group as Figma variants. Mirrors packages/components/src/focsd-checkbox-group.js
 * with packages/primitives/src/styles/fieldset.js (legend, hint, error, then the items) and the box
 * from focsd-checkbox.js and choice.js. The boxes are drawn here (not Checkbox instances) because
 * each Checkbox carries its own hint row, which a group does not show.
 */
import { describe, FOCUS_RING, font, FONTS, frame, grid, icon, stateLabels, text } from './shared.mjs';

const VALUES = ['none', 'some'];
const STATES = ['default', 'focus', 'disabled', 'invalid'];

const ITEMS = [
  ['Email', 'Option 1'],
  ['Text message', 'Option 2'],
  ['Phone call', 'Option 3'],
];

/** The native box's corner and border, as on the Checkbox. */
const BOX_RADIUS = 2;
const BOX_BORDER = 2;

/** The check mark inside the 16px box. */
const MARK_SIZE = 12;

/**
 * One checkbox: the box and its label on one control-height line.
 * @param {[string, string]} copy label and text property
 * @param {{ checked: boolean, state: string, focused: boolean }} options focused: the box with keyboard focus
 */
function item([label, textProperty], { checked, state, focused }) {
  const off = state === 'disabled';
  const accent = state === 'invalid' ? 'color/critical' : 'color/action';
  let colors = checked ? [accent, accent] : ['color/surface', state === 'invalid' ? accent : 'color/edge'];

  if (off) colors = checked ? ['color/ink-muted', 'color/ink-muted'] : ['color/surface', 'color/edge'];

  const box = frame(
    'control',
    {
      direction: 'HORIZONTAL',
      align: 'CENTER',
      width: 'dimension/control-indicator',
      height: 'dimension/control-indicator',
      radius: BOX_RADIUS,
      fill: colors[0],
      stroke: { color: colors[1], width: BOX_BORDER },
      hatch: off && !checked ? 'color/hatch' : null,
      rings: focused ? FOCUS_RING : [],
    },
    checked ? [icon('check', off ? 'color/surface' : 'color/on-action', MARK_SIZE)] : [],
  );

  return frame('checkbox', { direction: 'HORIZONTAL', gap: 'dimension/space-3', minHeight: 'dimension/control-height' }, [
    box,
    text(label, { name: 'label', textProperty, fill: off ? 'color/ink-muted' : 'color/ink' }),
  ]);
}

/**
 * The layer tree of one variant: legend, hint, error (text only, as in the fieldset), then items.
 * @param {string} value
 * @param {string} state
 */
const tree = (value, state) =>
  frame('checkbox group', { direction: 'VERTICAL', gap: 'dimension/space-2' }, [
    frame('legend', { padding: { bottom: 'dimension/space-1' } }, [
      text('Label', { name: 'legend', textProperty: 'Label', font: FONTS.label }),
    ]),
    text('Hint', { name: 'hint', textProperty: 'Hint', font: font('label', 'small'), fill: 'color/ink-muted' }),
    ...(state === 'invalid'
      ? [text('Choose at least one.', { name: 'error', textProperty: 'Error', font: font('label'), fill: 'color/critical' })]
      : []),
    frame(
      'items',
      { direction: 'VERTICAL', gap: 'dimension/space-1' },
      ITEMS.map((copy, i) => item(copy, { checked: value === 'some' && i < 2, state, focused: state === 'focus' && i === 0 })),
    ),
  ]);

export const checkboxGroup = {
  name: 'Checkbox group',
  tag: 'focsd-checkbox-group',
  description: describe({
    tag: 'focsd-checkbox-group',
    summary: 'a named group of checkboxes; each one submits on its own.',
    markup:
      '<focsd-checkbox-group label="Contact me by" hint="Choose all that apply.">\n  <focsd-checkbox name="email">Email</focsd-checkbox>\n  <focsd-checkbox name="sms">Text message</focsd-checkbox>\n</focsd-checkbox-group>',
    mapping:
      'Label → label attribute (the legend). Hint → hint attribute. Option 1–3 → the focsd-checkbox texts. Value=some → the first two have the checked attribute. State → :focus-visible on a checkbox, the disabled attribute, and invalid → the error attribute (Error is its text).',
    slug: 'checkbox-group',
  }),
  properties: { Value: VALUES, State: STATES },
  guide: {
    intro: 'Value shows nothing checked or two checked. State shows how the group reacts. In mockups, use State=default.',
    Value: { none: 'None: nothing checked', some: 'Some: the first two are checked' },
    State: stateLabels(STATES),
  },
  variants: grid({ name: 'Value', values: VALUES }, { name: 'State', values: STATES }, tree),
};
