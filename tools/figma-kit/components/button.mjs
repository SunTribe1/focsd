/**
 * focsd-button as Figma variants. Mirrors packages/primitives/src/styles/button.js: every value is a
 * variable name from the plan (see plan.mjs), so a theme or density switch restyles the kit.
 */
import { BORDER, describe, FOCUS_RING, FONTS, grid, stateLabels } from './shared.mjs';

const VARIANTS = ['plain', 'action', 'quiet', 'critical'];
const STATES = ['default', 'hover', 'focus', 'disabled'];

/** Colors per variant and state: [fill, border, text]. `null` fill or border is transparent. */
const COLORS = {
  plain: {
    default: ['color/surface', 'color/edge', 'color/ink'],
    hover: ['color/surface-sunk', 'color/edge', 'color/ink'],
  },
  action: {
    default: ['color/action', 'color/action', 'color/on-action'],
    hover: ['color/action-hover', 'color/action-hover', 'color/on-action'],
  },
  quiet: {
    default: [null, null, 'color/ink'],
    hover: [null, null, 'color/ink'],
  },
  critical: {
    default: ['color/surface', 'color/critical', 'color/critical'],
    hover: ['color/critical-tint', 'color/critical', 'color/critical'],
  },
};

/**
 * The layer tree of one variant.
 * @param {string} variant
 * @param {string} state
 */
function tree(variant, state) {
  const disabled = state === 'disabled';

  const [fill, border, text] = disabled
    ? ['color/surface', 'color/edge', 'color/ink-muted']
    : COLORS[variant][state === 'hover' ? 'hover' : 'default'];

  return {
    type: 'frame',
    name: 'control',
    direction: 'HORIZONTAL',
    gap: 'dimension/space-2',
    padX: 'dimension/space-inline-control',
    minHeight: 'dimension/control-height',
    radius: 'dimension/radius-control',
    fill,
    stroke: border ? { color: border, width: BORDER } : null,
    hatch: disabled ? 'color/hatch' : null,
    rings: state === 'focus' ? FOCUS_RING : [],
    children: [
      {
        type: 'text',
        name: 'label',
        text: 'Button',
        textProperty: 'Label',
        font: FONTS.label,
        fill: text,
        underline: variant === 'quiet' && !disabled,
      },
    ],
  };
}

export const button = {
  name: 'Button',
  tag: 'focsd-button',
  description: describe({
    tag: 'focsd-button',
    summary: 'a button that runs an action.',
    markup: '<focsd-button variant="action">Save</focsd-button>',
    mapping: 'Variant → variant attribute (plain is the default). State → hover, :focus-visible and the disabled attribute.',
    slug: 'button',
  }),
  properties: { Variant: VARIANTS, State: STATES },
  guide: {
    intro: 'Variant sets the emphasis. State shows how it reacts. In mockups, use State=default.',
    Variant: {
      plain: 'Plain: the default',
      action: 'Action: the one main action',
      quiet: 'Quiet: low emphasis',
      critical: 'Critical: deletes or cannot be undone',
    },
    State: stateLabels(STATES),
  },
  variants: grid({ name: 'Variant', values: VARIANTS }, { name: 'State', values: STATES }, tree),
};
