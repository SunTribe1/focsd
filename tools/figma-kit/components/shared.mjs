/**
 * Building blocks for component specs. A spec is plain data that render.js draws in Figma.
 *
 * Node types (every size, spacing or color is a variable name from plan.mjs, or a plain number of
 * pixels when no token fits):
 * - frame: { type: 'frame', name, direction: 'HORIZONTAL' | 'VERTICAL', align, crossAlign, gap,
 *   padX, padY, padding: { top, right, bottom, left }, width, height, minWidth, minHeight, radius,
 *   fill, stroke: { color, width, sides?: ['Top' | 'Right' | 'Bottom' | 'Left'] }, hatch, rings,
 *   clip, opacity, children }
 * - text: { type: 'text', name, text, font, fill, width?, align?, underline?, textProperty? }
 *   textProperty makes the text an editable component property (shared by every variant).
 * - icon: { type: 'icon', name (a Tabler icon in packages/primitives/src/internal/tabler-paths.js), color, size }
 * - svg: { type: 'svg', name, svg (markup, any colors), color? (variable for every stroke), fill?
 *   (variable for every fill), width?, height? } for vector art such as chart lines or a donut.
 * - instance: { type: 'instance', component (name of a component earlier in COMPONENTS), props, texts }
 * Any child may also carry fillWidth: true (stretch across its parent), grow: true (take free space),
 * or absolute: true with x and y (pixels from the parent's top left; ignores auto layout, so layers can overlap).
 *
 * A component: { name, tag, description, properties: { Row: [...], Column?: [...] }, guide, variants }.
 * One or two variant properties: the first lays out rows on the sheet, the second columns.
 */

/** A font from the type scale: `font('small', 'label')` is small text in the label weight. */
export const font = (size, weight = size, lineHeight = size) => ({
  family: 'fontFamily/font-sans',
  size: `dimension/text-${size}-size`,
  weight: `number/text-${weight}-weight`,
  lineHeight: `number/text-${lineHeight}-line-height`,
});

export const FONTS = {
  body: font('body'),
  small: font('small'),
  label: font('small', 'label'),
  subheading: font('subheading'),
  heading: font('heading'),
};

/** The two-tone focus ring from DESIGN.md: a 1px gap in the focus-inner color, then a 1px ring. */
export const FOCUS_RING = [
  { color: 'color/focus-inner', spread: 1 },
  { color: 'color/focus-outer', spread: 2 },
];

export const BORDER = 'dimension/border-width';

/** A 1px border in a color, on every side unless `sides` names some. */
export const border = (color, sides) => ({ color, width: BORDER, sides });

/** A text layer. */
export const text = (content, options = {}) => ({
  type: 'text',
  name: options.name ?? content,
  text: content,
  font: options.font ?? FONTS.body,
  fill: options.fill ?? 'color/ink',
  ...options,
});

/** A Tabler icon. */
export const icon = (name, color = 'color/ink', size = 20) => ({ type: 'icon', name, color, size });

/** A frame. */
export const frame = (name, options = {}, children = []) => ({ type: 'frame', name, ...options, children });

const STATE_LABELS = {
  default: 'Default',
  hover: 'Hover',
  focus: 'Focus (keyboard)',
  disabled: 'Disabled',
  invalid: 'Invalid',
  checked: 'Checked',
  unchecked: 'Unchecked',
  mixed: 'Mixed',
};

/** Sheet labels for state values (the shared wording), in the order given. */
export const stateLabels = (values) => Object.fromEntries(values.map((value) => [value, STATE_LABELS[value] ?? value]));

/**
 * The description designers see in Dev Mode and the assets panel: the tag, how to import it,
 * sample markup, how the Figma properties map to code, and the docs page.
 */
export const describe = ({ tag, summary, markup, mapping, slug }) =>
  [`${tag}: ${summary}`, `import '@focsd-dev/components/${tag}.js';`, markup, mapping, `Docs: https://focsd.dev/components/${slug}/`].join(
    '\n',
  );

/** Every combination of two property value lists, as variant entries built by `tree`. */
export const grid = (rows, columns, tree) =>
  rows.values.flatMap((row) =>
    columns.values.map((column) => ({ props: { [rows.name]: row, [columns.name]: column }, tree: tree(row, column) })),
  );
