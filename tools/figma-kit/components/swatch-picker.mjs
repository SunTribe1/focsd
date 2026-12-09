/**
 * focsd-swatch-picker as Figma variants. Mirrors packages/components/src/focsd-swatch-picker.js
 * with field-layout.js: the label, then a row of color chips (each centered in a 44px target), and
 * an optional custom color button at the end. The sample colors are the accent palette.
 */
import { border, describe, FONTS, frame, grid, icon, stateLabels, text } from './shared.mjs';

const CUSTOM = ['off', 'empty', 'chosen'];
const STATES = ['default', 'disabled'];
const COLORS = ['color/accent-1', 'color/accent-2', 'color/accent-3', 'color/accent-4', 'color/accent-5', 'color/accent-6'];

/** The swatch checked when no custom color is chosen. */
const CHECKED = 1;

/** The chip: 2rem; the target around it: 2.75rem (44px). */
const CHIP = 32;
const TARGET = 44;

/** The check or plus: 0.875rem inside a 2px surface circle. */
const MARK = 14;
const MARK_PAD = 2;
const ROUND = 999;

/** A checked chip: a 2px surface gap, then a 2px ink ring (two 1px rings, 2–4px out). */
const CHECKED_RING = [
  { color: 'color/ink', spread: 3 },
  { color: 'color/ink', spread: 4 },
];

/** Disabled swatches are dimmed. */
const DISABLED_OPACITY = 0.5;

/**
 * The mark on a chip: a check or a plus on a small surface circle.
 * @param {string} name
 */
const mark = (name) =>
  frame('check', { direction: 'HORIZONTAL', padX: MARK_PAD, padY: MARK_PAD, radius: ROUND, fill: 'color/surface' }, [
    icon(name, 'color/ink', MARK),
  ]);

/**
 * One swatch or the custom button: the chip centered in its target.
 * @param {string} name
 * @param {string} fill
 * @param {{ checked?: boolean, markName?: string | null, off: boolean }} options
 */
const swatch = (name, fill, { checked = false, markName = null, off }) =>
  frame(name, { direction: 'HORIZONTAL', align: 'CENTER', width: TARGET, height: TARGET, opacity: off ? DISABLED_OPACITY : 1 }, [
    frame(
      'chip',
      {
        direction: 'HORIZONTAL',
        align: 'CENTER',
        width: CHIP,
        height: CHIP,
        radius: 'dimension/radius-control',
        fill,
        stroke: border('color/edge'),
        rings: checked ? CHECKED_RING : [],
      },
      markName ? [mark(markName)] : [],
    ),
  ]);

/**
 * The layer tree of one variant.
 * @param {string} custom
 * @param {string} state
 */
function tree(custom, state) {
  const off = state === 'disabled';
  const chosen = custom === 'chosen';

  const swatches = COLORS.map((fill, i) => {
    const checked = !chosen && i === CHECKED;

    return swatch('swatch', fill, { checked, markName: checked ? 'check' : null, off });
  });

  const customButton =
    custom === 'off' ? [] : [swatch('custom', chosen ? 'color/route' : 'color/surface', { markName: chosen ? 'check' : 'plus', off })];

  return frame('swatch picker', { direction: 'VERTICAL', gap: 'dimension/space-1' }, [
    text('Label', { name: 'label', textProperty: 'Label', font: FONTS.label }),
    frame('row', { direction: 'HORIZONTAL' }, [...swatches, ...customButton]),
  ]);
}

export const swatchPicker = {
  name: 'Swatch picker',
  tag: 'focsd-swatch-picker',
  description: describe({
    tag: 'focsd-swatch-picker',
    summary: 'picks a color from a set of swatches, with an optional custom color.',
    markup:
      '<focsd-swatch-picker label="Label color" value="green" allow-custom>\n  <focsd-option value="red">Red</focsd-option>\n  <focsd-option value="green">Green</focsd-option>\n</focsd-swatch-picker>',
    mapping:
      'Label → label attribute. The chips are the options or the swatches property. Custom=empty or chosen → the allow-custom attribute; chosen → the value is a color that is not a swatch. State=disabled → the disabled attribute. Hint and messages are not drawn.',
    slug: 'swatch-picker',
  }),
  properties: { Custom: CUSTOM, State: STATES },
  guide: {
    intro: 'Custom shows the custom color button and whether one is chosen. State shows it on or disabled. In mockups, use State=default.',
    Custom: {
      off: 'Off: swatches only',
      empty: 'Empty: the custom button, no custom color yet',
      chosen: 'Chosen: a custom color is the value',
    },
    State: stateLabels(STATES),
  },
  variants: grid({ name: 'Custom', values: CUSTOM }, { name: 'State', values: STATES }, tree),
};
