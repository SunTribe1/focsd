/**
 * focsd-data-grid as Figma variants. Mirrors packages/data-grid/src/view/styles.js, header.js,
 * cells.js and grid.js: a bordered grid with a header row on the ground color, body rows split by
 * quiet lines, status cells with a toned dot, and the row count under it.
 */
import { border, FONTS, frame, icon, text } from './shared.mjs';

const STATES = ['default', 'sorted', 'selected'];

/** Row height (--_row-height: 2.75rem). */
const ROW_HEIGHT = 44;

/** Column widths in pixels: name, status, region, amount. The select column fits its box. */
const COLUMNS = [
  { key: 'name', header: 'Name', width: 200 },
  { key: 'status', header: 'Status', width: 140 },
  { key: 'region', header: 'Region', width: 150 },
  { key: 'amount', header: 'Amount', width: 120, numeric: true },
];

const SELECT_WIDTH = 44;

/** The native checkbox (1.125rem) and its corner. */
const CHECKBOX = 18;
const CHECKBOX_RADIUS = 2;

/** The status dot (0.625rem, round). */
const DOT = 10;

/** The sort arrow. */
const SORT_ICON = 16;

/** The selected row's inset bar along its bottom (box-shadow: inset 0 -2px 0 action). */
const SELECTED_BAR = 2;

const TONES = { Active: 'color/positive', Pending: 'color/caution', Overdue: 'color/critical', Paused: 'color/ink-muted' };

/** Sample rows: name, status, region, amount (and the amount as a number for sorting). */
const ROWS = [
  ['Amara Okafor', 'Active', 'Europe', '$12,400', 12400],
  ['Diego Santos', 'Pending', 'South America', '$8,150', 8150],
  ['Mei Chen', 'Overdue', 'Asia Pacific', '$3,920', 3920],
  ['Lena Fischer', 'Active', 'Europe', '$15,700', 15700],
  ['Tomás Rivera', 'Paused', 'North America', '$6,300', 6300],
];

/** The row shown selected in the selected state. */
const SELECTED_ROW = 1;

/** A cell: padded, centered vertically, numeric cells aligned to the end. */
const cell = (name, width, children, options = {}) =>
  frame(
    name,
    { direction: 'HORIZONTAL', align: 'MIN', gap: 'dimension/space-2', padX: 'dimension/space-3', width, height: ROW_HEIGHT, ...options },
    children,
  );

/** The native checkbox of the select column: unchecked, checked, or mixed (select all, some selected). */
const checkbox = (checked) =>
  frame(
    'checkbox',
    {
      align: 'CENTER',
      width: CHECKBOX,
      height: CHECKBOX,
      radius: CHECKBOX_RADIUS,
      fill: checked ? 'color/action' : 'color/surface',
      stroke: border(checked ? 'color/action' : 'color/edge'),
    },
    checked ? [icon(checked === 'mixed' ? 'minus' : 'check', 'color/on-action', 14)] : [],
  );

/** The select column's cell: the checkbox, centered, no padding. */
const selectCell = (checked, fill) => cell('select', SELECT_WIDTH, [checkbox(checked)], { align: 'CENTER', padX: 0, fill });

/** The header row: ground fill, label-weight text, a strong line under it. */
function headerRow(state) {
  const cells = COLUMNS.map(({ header, width, numeric }) => {
    const sorted = state === 'sorted' && numeric;

    return cell(
      header,
      width,
      [text(header, { name: 'header label', font: FONTS.label }), ...(sorted ? [icon('arrow-up', 'color/ink', SORT_ICON)] : [])],
      { align: numeric ? 'MAX' : 'MIN', fill: 'color/ground' },
    );
  });

  return frame('header row', { direction: 'HORIZONTAL', fill: 'color/ground', stroke: border('color/edge', ['Bottom']) }, [
    // Select all: mixed while some rows are selected.
    ...(state === 'selected' ? [selectCell('mixed', 'color/ground')] : []),
    ...cells,
  ]);
}

/** One body row. Selected rows sit on the sunk surface with the action bar along the bottom. */
function bodyRow([name, status, region, amount], index, state) {
  const selected = state === 'selected' && index === SELECTED_ROW;
  const fill = selected ? 'color/surface-sunk' : 'color/surface';
  const small = (content) => text(content, { name: 'cell text', font: FONTS.small });

  return frame(
    'row',
    {
      direction: 'HORIZONTAL',
      fill,
      stroke: selected ? { color: 'color/action', width: SELECTED_BAR, sides: ['Bottom'] } : border('color/edge-quiet', ['Bottom']),
    },
    [
      ...(state === 'selected' ? [selectCell(selected, fill)] : []),
      cell('name', COLUMNS[0].width, [small(name)], { fill }),
      cell(
        'status',
        COLUMNS[1].width,
        [frame('status dot', { width: DOT, height: DOT, radius: DOT / 2, fill: TONES[status] }), small(status)],
        { fill },
      ),
      cell('region', COLUMNS[2].width, [small(region)], { fill }),
      cell('amount', COLUMNS[3].width, [small(amount)], { align: 'MAX', fill }),
    ],
  );
}

/**
 * The layer tree of one variant.
 * @param {string} state
 */
function tree(state) {
  const rows = state === 'sorted' ? ROWS.toSorted((a, b) => a[4] - b[4]) : ROWS;

  return frame('data grid', { direction: 'VERTICAL', gap: 'dimension/space-3' }, [
    frame(
      'grid',
      {
        direction: 'VERTICAL',
        radius: 'dimension/radius-surface',
        fill: 'color/surface',
        stroke: border('color/edge-quiet'),
        clip: true,
      },
      [headerRow(state), ...rows.map((row, i) => bodyRow(row, i, state))],
    ),
    text(`Rows 1–${ROWS.length} of ${ROWS.length}`, { name: 'count', textProperty: 'Count', font: FONTS.small, fill: 'color/ink-muted' }),
  ]);
}

export const dataGrid = {
  name: 'Data grid',
  tag: 'focsd-data-grid',
  description: [
    'focsd-data-grid: an interactive grid of rows and columns with sorting, filtering, selection, editing and keyboard navigation.',
    "import '@focsd-dev/data-grid';",
    '<focsd-data-grid label="Accounts" selection="multiple"></focsd-data-grid>\n<script>grid.columns = [{ id: "name", header: "Name" }, …]; grid.rows = [ … ];</script>',
    'State=sorted → a sorted column (click its header): the arrow shows the direction. State=selected → selection="multiple" adds the checkbox column (select all is mixed while some rows are selected); selected rows are sunk with a bar along the bottom. Count → the footer text.',
    'Docs: https://focsd.dev/components/data-grid/',
  ].join('\n'),
  properties: { State: STATES },
  guide: {
    intro:
      'State shows the grid plain, sorted by Amount, or with a selected row. Cell text is sample data; edit it in place. In mockups, use State=default.',
    State: {
      default: 'Default',
      sorted: 'Sorted: Amount, lowest first',
      selected: 'Selected: checkbox column, second row selected',
    },
  },
  variants: STATES.map((state) => ({ props: { State: state }, tree: tree(state) })),
};
