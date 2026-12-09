/**
 * focsd-icon-button as Figma variants. Mirrors packages/components/src/focsd-icon-button.js: the
 * button styles from packages/primitives/src/styles/button.js on a square the control height wide.
 */
import { BORDER, describe, FOCUS_RING, grid, stateLabels } from './shared.mjs';

const VARIANTS = ['plain', 'action', 'quiet', 'critical'];
const STATES = ['default', 'hover', 'focus', 'disabled'];

/** The icon is 1.25rem, the control's font size. */
const ICON_SIZE = 20;

/** Colors per variant and state: [fill, border, icon]. `null` fill or border is transparent. */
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

  const [fill, border, ink] = disabled
    ? ['color/surface', 'color/edge', 'color/ink-muted']
    : COLORS[variant][state === 'hover' ? 'hover' : 'default'];

  return {
    type: 'frame',
    name: 'control',
    width: 'dimension/control-height',
    height: 'dimension/control-height',
    radius: 'dimension/radius-control',
    fill,
    stroke: border ? { color: border, width: BORDER } : null,
    hatch: disabled ? 'color/hatch' : null,
    rings: state === 'focus' ? FOCUS_RING : [],
    children: [{ type: 'icon', name: 'settings', color: ink, size: ICON_SIZE }],
  };
}

export const iconButton = {
  name: 'Icon button',
  tag: 'focsd-icon-button',
  description: describe({
    tag: 'focsd-icon-button',
    summary: 'a square button that shows only an icon; label names it for screen readers.',
    markup: '<focsd-icon-button icon="settings" label="Settings"></focsd-icon-button>',
    mapping:
      'Variant → variant attribute (plain is the default). State → hover, :focus-visible and the disabled attribute. The icon → icon attribute; always set label.',
    slug: 'icon-button',
  }),
  properties: { Variant: VARIANTS, State: STATES },
  guide: {
    intro: 'Variant sets the emphasis. State shows how it reacts. Swap the icon layer to change it. In mockups, use State=default.',
    Variant: {
      plain: 'Plain: the default',
      action: 'Action: the one main action',
      quiet: 'Quiet: low emphasis, toolbars',
      critical: 'Critical: deletes or cannot be undone',
    },
    State: stateLabels(STATES),
  },
  variants: grid({ name: 'Variant', values: VARIANTS }, { name: 'State', values: STATES }, tree),
};
