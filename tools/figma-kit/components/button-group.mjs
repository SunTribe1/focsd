/**
 * focsd-button-group as Figma variants. Mirrors packages/components/src/focsd-button-group.js: the
 * buttons from packages/primitives/src/styles/button.js joined edge to edge, rounded only at the
 * outer corners, with one shared border between neighbors.
 */
import { border, describe, FONTS, grid, text } from './shared.mjs';

const VARIANTS = ['plain', 'action', 'critical'];
const COUNTS = ['2', '3'];

/** The buttons in the group: label, text property. */
const LABELS = [
  ['Day', 'Button 1'],
  ['Week', 'Button 2'],
  ['Month', 'Button 3'],
];

/** Colors per variant: [fill, border, text]. The border doubles as the line between buttons. */
const COLORS = {
  plain: ['color/surface', 'color/edge', 'color/ink'],
  action: ['color/action', 'color/action', 'color/on-action'],
  critical: ['color/surface', 'color/critical', 'color/critical'],
};

/**
 * One button in the group: square corners, with a line on its end side unless it is the last.
 * @param {string} variant
 * @param {[string, string]} copy
 * @param {boolean} last
 */
function segment(variant, [label, textProperty], last) {
  const [fill, edge, ink] = COLORS[variant];

  return {
    type: 'frame',
    name: 'button',
    direction: 'HORIZONTAL',
    gap: 'dimension/space-2',
    padX: 'dimension/space-inline-control',
    minHeight: 'dimension/control-height',
    fill,
    stroke: last ? null : border(edge, ['Right']),
    children: [text(label, { name: 'label', textProperty, font: FONTS.label, fill: ink })],
  };
}

/**
 * The layer tree of one variant. The group clips its buttons to its rounded corners and draws the
 * outer border, since a frame has one radius for all four corners.
 * @param {string} variant
 * @param {string} count
 */
function tree(variant, count) {
  const items = LABELS.slice(0, Number(count));

  return {
    type: 'frame',
    name: 'group',
    direction: 'HORIZONTAL',
    radius: 'dimension/radius-control',
    stroke: border(COLORS[variant][1]),
    clip: true,
    children: items.map((copy, i) => segment(variant, copy, i === items.length - 1)),
  };
}

export const buttonGroup = {
  name: 'Button group',
  tag: 'focsd-button-group',
  description: describe({
    tag: 'focsd-button-group',
    summary: 'a named row of related buttons, joined edge to edge.',
    markup:
      '<focsd-button-group label="Range">\n  <focsd-button>Day</focsd-button>\n  <focsd-button>Week</focsd-button>\n  <focsd-button>Month</focsd-button>\n</focsd-button-group>',
    mapping:
      'Variant → the variant attribute on each focsd-button (the same on all). Count → how many buttons. Button 1 to Button 3 are their labels. Always set label on the group.',
    slug: 'button-group',
  }),
  properties: { Variant: VARIANTS, Count: COUNTS },
  guide: {
    intro: 'Variant sets the emphasis of every button. Count is how many buttons. In mockups, use Variant=plain.',
    Variant: {
      plain: 'Plain: the default',
      action: 'Action: the main set of actions',
      critical: 'Critical: actions that delete or cannot be undone',
    },
    Count: { 2: 'Two buttons', 3: 'Three buttons' },
  },
  variants: grid({ name: 'Variant', values: VARIANTS }, { name: 'Count', values: COUNTS }, tree),
};
