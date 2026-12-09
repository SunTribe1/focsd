/**
 * focsd-tree and focsd-tree-item as Figma variants. Mirrors packages/components/src/focsd-tree.js and
 * focsd-tree-item.js (the template and indent in packages/primitives/src/data/tree-item-base.js): rows
 * with a chevron for items that have children, indented by depth, one row selected.
 */
import { describe, FOCUS_RING, font, FONTS, grid, icon, stateLabels, text } from './shared.mjs';

const STATES = ['default', 'hover', 'selected', 'focus', 'disabled'];
const KINDS = ['leaf', 'collapsed', 'expanded'];
const EXPANDS = ['closed', 'open'];

/** The toggle column is 1.5rem wide; the chevron is 1em of the small text, rounded up. */
const TOGGLE_WIDTH = 24;
const CHEVRON_SIZE = 16;

/** --focsd-tree-indent: 1.25rem per level. */
const INDENT = 20;

/** min-inline-size: 16rem. */
const WIDTH = 256;

/** The selected row uses the label weight. */
const SELECTED_FONT = font('small', 'label', 'small');

/**
 * One row: the toggle column (a chevron on a parent), then the label.
 * @param {string} state
 * @param {string} kind
 * @param {{ label?: string, textProperty?: string, level?: number }} [copy]
 */
function rowTree(state, kind, copy = {}) {
  const selected = state === 'selected';
  const color = state === 'disabled' ? 'color/ink-muted' : 'color/ink';
  const chevron = { collapsed: 'chevron-right', expanded: 'chevron-down' }[kind];

  return {
    type: 'frame',
    name: 'tree item',
    align: 'MIN',
    gap: 'dimension/space-1',
    padding: { left: (copy.level ?? 0) * INDENT, right: 'dimension/space-3' },
    minHeight: 'dimension/control-height',
    radius: 'dimension/radius-control',
    fill: state === 'hover' || selected ? 'color/surface-sunk' : null,
    stroke: selected ? { color: 'color/action', width: 'dimension/selection-bar-width', sides: ['Left'] } : null,
    rings: state === 'focus' ? FOCUS_RING : [],
    children: [
      { type: 'frame', name: 'toggle', width: TOGGLE_WIDTH, children: chevron ? [icon(chevron, color, CHEVRON_SIZE)] : [] },
      text(copy.label ?? 'Documents', {
        name: 'label',
        textProperty: copy.textProperty ?? 'Label',
        font: selected ? SELECTED_FONT : FONTS.small,
        fill: color,
      }),
    ],
  };
}

export const treeItem = {
  name: 'Tree item',
  tag: 'focsd-tree-item',
  description: describe({
    tag: 'focsd-tree-item',
    summary: 'one row in a focsd-tree, which may hold more rows.',
    markup:
      '<focsd-tree-item label="Documents" value="docs" expanded>\n  <focsd-tree-item label="Invoices" value="invoices"></focsd-tree-item>\n</focsd-tree-item>',
    mapping:
      'State → hover, aria-selected (the tree value), :focus-visible and the disabled attribute. Kind → no child items (leaf), or child items with expanded off or on. Label → label attribute.',
    slug: 'tree',
  }),
  properties: { State: STATES, Kind: KINDS },
  guide: {
    intro: 'State shows how a row reacts; Kind shows a row with no children, or a closed or open parent. In mockups, use State=default.',
    State: { ...stateLabels(STATES), selected: 'Selected: the tree value' },
    Kind: { leaf: 'Leaf: no children', collapsed: 'Parent, closed', expanded: 'Parent, open' },
  },
  variants: grid({ name: 'State', values: STATES }, { name: 'Kind', values: KINDS }, (state, kind) => ({
    ...rowTree(state, kind),
    width: WIDTH,
  })),
};

/**
 * The rows per variant: label, text property, kind, level, state. Closed shows only the top level.
 * @param {boolean} open
 */
const rows = (open) => [
  ['Documents', 'Item 1', open ? 'expanded' : 'collapsed', 0, 'default'],
  ...(open
    ? [
        ['Reports', 'Item 2', 'collapsed', 1, 'default'],
        ['Invoices', 'Item 3', 'leaf', 1, 'selected'],
      ]
    : []),
  ['Photos', 'Item 4', 'collapsed', 0, 'default'],
  ['Notes', 'Item 5', 'leaf', 0, open ? 'default' : 'selected'],
];

/**
 * The tree, with its first folder closed or open.
 * @param {string} expand
 */
function treeTree(expand) {
  return {
    type: 'frame',
    name: 'tree',
    direction: 'VERTICAL',
    width: WIDTH,
    children: rows(expand === 'open').map(([label, textProperty, kind, level, state]) => ({
      ...rowTree(state, kind, { label, textProperty, level }),
      fillWidth: true,
    })),
  };
}

export const tree = {
  name: 'Tree',
  tag: 'focsd-tree',
  description: describe({
    tag: 'focsd-tree',
    summary: 'a list of nested items, such as folders, that open and close.',
    markup:
      '<focsd-tree label="Files" value="invoices">\n  <focsd-tree-item label="Documents" expanded>\n    <focsd-tree-item label="Invoices" value="invoices"></focsd-tree-item>\n  </focsd-tree-item>\n</focsd-tree>',
    mapping:
      'Expand=open → expanded on the first item. The selected row → the tree value. Item 1 to Item 5 are the item labels. Each level indents 1.25rem (--focsd-tree-indent).',
    slug: 'tree',
  }),
  properties: { Expand: EXPANDS },
  guide: {
    intro: 'Expand shows the first folder closed or open; Item 1 to Item 5 are editable text. In mockups, use Expand=open.',
    Expand: { closed: 'Top level only', open: 'First folder open' },
  },
  variants: EXPANDS.map((expand) => ({ props: { Expand: expand }, tree: treeTree(expand) })),
};
