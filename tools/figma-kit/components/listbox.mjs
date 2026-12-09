/**
 * focsd-option, focsd-option-group and focsd-listbox as Figma variants. Mirrors
 * packages/components/src/focsd-option.js, focsd-option-group.js and focsd-listbox.js with the
 * shared option, group and active-option styles in packages/primitives/src/styles/listbox.js and
 * field-layout.js. The option row helpers are exported for the combobox and multi-select popups.
 */
import { messages } from './field-parts.mjs';
import { border, describe, font, FOCUS_RING, FONTS, frame, grid, icon, stateLabels, text } from './shared.mjs';

const OPTION_STATES = ['default', 'hover', 'selected', 'focus', 'disabled'];
const POSITIONS = ['first', 'following'];
const MODES = ['single', 'multiple'];
const LIST_STATES = ['default', 'focus', 'disabled', 'invalid'];

/** A lone option or group is as wide as a typical popup. */
const OPTION_MIN_WIDTH = 192;

/** A realistic listbox width on the sheet (it fills its container in code). */
const LISTBOX_WIDTH = 280;

/**
 * Start padding: space-3 plus the 3px selection bar, kept in the padding so the text does not move
 * when the bar appears.
 */
const OPTION_PAD_START = 15;

/** A selected option's label is heavier. */
const SELECTED_FONT = font('body', 'label', 'body');

/** The check column of a multiple listbox: 1em square at body size. */
const CHECK_SIZE = 'dimension/text-body-size';

/** The active option's ring (drawn inside the row) and the selected option's start-side bar. */
const OPTION_STROKES = {
  focus: border('color/focus-outer'),
  selected: { color: 'color/action', width: 'dimension/selection-bar-width', sides: ['Left'] },
};

/**
 * The check column of a multiple listbox: a check when chosen, else empty space.
 * @param {boolean} on
 * @param {string} color
 */
const checkColumn = (on, color) =>
  frame(
    'check',
    { direction: 'HORIZONTAL', align: 'CENTER', width: CHECK_SIZE, height: CHECK_SIZE },
    on ? [icon('check', color, CHECK_SIZE)] : [],
  );

/**
 * One option row.
 * - selected: the selection bar on the start side and a heavier label.
 * - focus: the active option (keyboard), a sunk fill and a ring drawn inside the row.
 * - disabled: hatched, muted text.
 * @param {string} state one of OPTION_STATES
 * @param {{ label?: string, textProperty?: string, check?: 'on' | 'off' | null, muted?: boolean, fillWidth?: boolean }} [options]
 */
export function optionRow(state, options = {}) {
  const disabled = state === 'disabled';
  const selected = state === 'selected' || options.check === 'on';
  const color = disabled || options.muted ? 'color/ink-muted' : 'color/ink';
  const check = options.check ? [checkColumn(options.check === 'on', color)] : [];

  return frame(
    'option',
    {
      direction: 'HORIZONTAL',
      align: 'MIN',
      gap: 'dimension/space-2',
      padding: { left: OPTION_PAD_START, right: 'dimension/space-3' },
      minHeight: 'dimension/control-height',
      radius: 'dimension/radius-control',
      fill: { hover: 'color/surface-sunk', focus: 'color/surface-sunk', disabled: 'color/surface' }[state] ?? null,
      stroke: OPTION_STROKES[state] ?? null,
      hatch: disabled ? 'color/hatch' : null,
      fillWidth: options.fillWidth ?? false,
    },
    [
      ...check,
      text(options.label ?? 'Option', {
        name: 'label',
        textProperty: options.textProperty ?? 'Label',
        font: selected && state !== 'disabled' ? SELECTED_FONT : FONTS.body,
        fill: color,
      }),
    ],
  );
}

/**
 * A group's muted label; groups after other options get a quiet rule above.
 * @param {string} label
 * @param {string} textProperty
 */
export const groupLabel = (label, textProperty) =>
  frame(
    'group label',
    { padding: { top: 'dimension/space-2', right: 'dimension/space-3', bottom: 'dimension/space-1', left: 'dimension/space-3' } },
    [text(label, { name: 'label', textProperty, font: font('label'), fill: 'color/ink-muted' })],
  );

/**
 * A group: the rule (when it follows other options), its label and its options.
 * @param {boolean} following
 * @param {object[]} children option rows
 * @param {string} [label]
 * @param {string} [textProperty]
 */
export const groupFrame = (following, children, label = 'Citrus', textProperty = 'Group') =>
  frame(
    'group',
    {
      direction: 'VERTICAL',
      fillWidth: true,
      padding: following ? { top: 'dimension/space-1' } : undefined,
      stroke: following ? border('color/edge-quiet', ['Top']) : undefined,
    },
    [groupLabel(label, textProperty), ...children],
  );

export const option = {
  name: 'Option',
  tag: 'focsd-option',
  description: describe({
    tag: 'focsd-option',
    summary: 'one choice in a listbox, select or combobox.',
    markup: '<focsd-option value="apple">Apple</focsd-option>',
    mapping:
      'Label → the text content. State → hover, aria-selected (set by the list), :focus-visible or the active option, and the disabled attribute.',
    slug: 'listbox',
  }),
  properties: { State: OPTION_STATES },
  guide: {
    intro: 'State shows how an option reacts. In mockups, use State=default, and State=selected for the chosen one.',
    State: {
      ...stateLabels(OPTION_STATES),
      selected: 'Selected: the chosen value',
      focus: 'Focus (keyboard, the active option)',
    },
  },
  variants: OPTION_STATES.map((state) => ({ props: { State: state }, tree: { ...optionRow(state), minWidth: OPTION_MIN_WIDTH } })),
};

export const optionGroup = {
  name: 'Option group',
  tag: 'focsd-option-group',
  description: describe({
    tag: 'focsd-option-group',
    summary: 'a labeled group of options in a list.',
    markup: '<focsd-option-group label="Citrus"><focsd-option value="lemon">Lemon</focsd-option></focsd-option-group>',
    mapping: 'Group → label attribute. Position=following → the group comes after other options, so a quiet rule sits above it.',
    slug: 'listbox',
  }),
  properties: { Position: POSITIONS },
  guide: {
    intro: 'Position shows a group at the top of a list or after other options. In mockups, use Position=following.',
    Position: { first: 'First: no rule above', following: 'Following: a quiet rule above' },
  },
  variants: POSITIONS.map((position) => ({
    props: { Position: position },
    tree: {
      ...groupFrame(position === 'following', [
        optionRow('default', { label: 'Lemon', textProperty: 'Option 1', fillWidth: true }),
        optionRow('default', { label: 'Orange', textProperty: 'Option 2', fillWidth: true }),
      ]),
      fillWidth: false,
      minWidth: OPTION_MIN_WIDTH,
    },
  })),
};

/**
 * The rows of the sample list: two loose options, then a group with one disabled option.
 * @param {string} mode
 * @param {string} state
 */
function listRows(mode, state) {
  const multiple = mode === 'multiple';
  const off = state === 'disabled';

  // A disabled list is hatched as a whole; its options only turn muted.
  const row = (label, textProperty, chosen, rowState = 'default') =>
    optionRow(rowState === 'default' && chosen ? 'selected' : rowState, {
      label,
      textProperty,
      check: multiple ? (chosen ? 'on' : 'off') : null,
      muted: off,
      fillWidth: true,
    });

  return [
    row('Apple', 'Option 1', true),
    row('Banana', 'Option 2', multiple),
    groupFrame(true, [row('Lemon', 'Option 3', false), row('Orange (sold out)', 'Option 4', false, 'disabled')]),
  ];
}

/**
 * The layer tree of one listbox variant: label, the bordered list, then messages.
 * @param {string} mode
 * @param {string} state
 */
const listboxTree = (mode, state) =>
  frame('listbox', { direction: 'VERTICAL', gap: 'dimension/space-1', width: LISTBOX_WIDTH }, [
    text('Label', { name: 'label', textProperty: 'Label', font: FONTS.label }),
    frame(
      'list',
      {
        direction: 'VERTICAL',
        padX: 'dimension/space-1',
        padY: 'dimension/space-1',
        radius: 'dimension/radius-control',
        fill: 'color/surface',
        stroke: border(state === 'invalid' ? 'color/critical' : 'color/edge'),
        hatch: state === 'disabled' ? 'color/hatch' : null,
        rings: state === 'focus' ? FOCUS_RING : [],
        fillWidth: true,
      },
      listRows(mode, state),
    ),
    ...messages(state),
  ]);

export const listbox = {
  name: 'Listbox',
  tag: 'focsd-listbox',
  description: describe({
    tag: 'focsd-listbox',
    summary: 'an always-visible list of options for a form value, one or several.',
    markup:
      '<focsd-listbox label="Fruit" value="apple">\n  <focsd-option value="apple">Apple</focsd-option>\n  <focsd-option-group label="Citrus">\n    <focsd-option value="lemon">Lemon</focsd-option>\n  </focsd-option-group>\n</focsd-listbox>',
    mapping:
      'Label, Hint → label and hint attributes. Option 1–4 → the focsd-option texts; Group → the focsd-option-group label. Mode=multiple → the multiple attribute (check marks). State → :focus-visible on the list, the disabled attribute, and invalid → the error attribute (Error is its text).',
    slug: 'listbox',
  }),
  properties: { Mode: MODES, State: LIST_STATES },
  guide: {
    intro: 'Mode picks one or several values. State shows how the list reacts. In mockups, use State=default.',
    Mode: { single: 'Single: one value, shown by the selection bar', multiple: 'Multiple: several values, shown by check marks' },
    State: stateLabels(LIST_STATES),
  },
  variants: grid({ name: 'Mode', values: MODES }, { name: 'State', values: LIST_STATES }, listboxTree),
};
