/**
 * focsd-split-button as Figma variants. Mirrors packages/components/src/focsd-split-button.js: a
 * main focsd-button (styles from packages/primitives/src/styles/button.js) joined to a menu button
 * with a chevron. The open menu is focsd-menu's surface and is not drawn here.
 */
import { border, describe, FOCUS_RING, FONTS, grid, icon, stateLabels, text } from './shared.mjs';

const VARIANTS = ['plain', 'action', 'quiet', 'critical'];
const STATES = ['default', 'hover', 'focus', 'disabled'];

/** The chevron is 1em of the inherited body text. */
const CHEVRON_SIZE = 16;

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

const DISABLED = ['color/surface', 'color/edge', 'color/ink-muted'];

/**
 * The layer tree of one variant. Hover is shown on the main button. The inner frame clips both
 * buttons to the rounded outer corners (a frame has one radius); the outer frame carries the focus
 * ring so the clip does not cut it off.
 * @param {string} variant
 * @param {string} state
 */
function tree(variant, state) {
  const disabled = state === 'disabled';
  const [rest, hover] = disabled ? [DISABLED, DISABLED] : [COLORS[variant].default, COLORS[variant].hover];
  const [mainFill, , ink] = state === 'hover' ? hover : rest;
  const [menuFill, edge] = rest;

  const main = {
    type: 'frame',
    name: 'main',
    direction: 'HORIZONTAL',
    gap: 'dimension/space-2',
    padX: 'dimension/space-inline-control',
    minHeight: 'dimension/control-height',
    fill: mainFill,
    hatch: disabled ? 'color/hatch' : null,
    children: [
      text('Save', { name: 'label', textProperty: 'Label', font: FONTS.label, fill: ink, underline: variant === 'quiet' && !disabled }),
    ],
  };

  // The line between the two is always the edge color, whatever the variant.
  const menuButton = {
    type: 'frame',
    name: 'menu-button',
    direction: 'HORIZONTAL',
    padX: 'dimension/space-2',
    minHeight: 'dimension/control-height',
    minWidth: 'dimension/control-height',
    fill: menuFill,
    stroke: border('color/edge', ['Left']),
    hatch: disabled ? 'color/hatch' : null,
    children: [icon('chevron-down', ink, CHEVRON_SIZE)],
  };

  return {
    type: 'frame',
    name: 'split button',
    radius: 'dimension/radius-control',
    rings: state === 'focus' ? FOCUS_RING : [],
    children: [
      {
        type: 'frame',
        name: 'group',
        direction: 'HORIZONTAL',
        radius: 'dimension/radius-control',
        stroke: edge ? border(edge) : null,
        clip: true,
        children: [main, menuButton],
      },
    ],
  };
}

export const splitButton = {
  name: 'Split button',
  tag: 'focsd-split-button',
  description: describe({
    tag: 'focsd-split-button',
    summary: 'a main action joined to a menu button that opens related actions.',
    markup:
      '<focsd-split-button label="Save" variant="action">\n  <focsd-menu-item value="draft">Save as draft</focsd-menu-item>\n  <focsd-menu-item value="copy">Save a copy</focsd-menu-item>\n</focsd-split-button>',
    mapping:
      'Label → label attribute. Variant → variant attribute (plain is the default). State → hover, :focus-visible and the disabled attribute. The menu items are focsd-menu-item children.',
    slug: 'split-button',
  }),
  properties: { Variant: VARIANTS, State: STATES },
  guide: {
    intro: 'Variant sets the emphasis. State shows how it reacts. The chevron opens the menu. In mockups, use State=default.',
    Variant: {
      plain: 'Plain: the default',
      action: 'Action: the one main action',
      quiet: 'Quiet: low emphasis',
      critical: 'Critical: deletes or cannot be undone',
    },
    State: { ...stateLabels(STATES), hover: 'Hover (on the main button)' },
  },
  variants: grid({ name: 'Variant', values: VARIANTS }, { name: 'State', values: STATES }, tree),
};
