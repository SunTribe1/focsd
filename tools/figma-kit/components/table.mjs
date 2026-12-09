/**
 * focsd-table as Figma variants. Mirrors packages/components/src/focsd-table.js and
 * packages/primitives/src/data/table-base.js: a captioned table in a bordered scroll region, with
 * sortable headers. Every value is a variable name from the plan (see plan.mjs).
 */
import { border, describe, FONTS, frame, icon, text } from './shared.mjs';

const SORTS = ['none', 'ascending', 'descending'];

/** The columns: key, label, width in pixels, numeric (end-aligned, mono), sortable, header text property. */
const COLUMNS = [
  { key: 'name', label: 'Name', width: 200, numeric: false, sortable: true, textProperty: 'Column 1' },
  { key: 'role', label: 'Role', width: 140, numeric: false, sortable: false, textProperty: 'Column 2' },
  { key: 'projects', label: 'Projects', width: 120, numeric: true, sortable: true, textProperty: 'Column 3' },
];

/** The sample rows, in source order. The variants sort them by name. */
const ROWS = [
  { name: 'Grace Hopper', role: 'Admin', projects: '8' },
  { name: 'Ada Lovelace', role: 'Owner', projects: '12' },
  { name: 'Katherine Johnson', role: 'Viewer', projects: '3' },
  { name: 'Alan Turing', role: 'Editor', projects: '5' },
];

/** The column the variants sort by. */
const SORT_KEY = 'name';

/** Numeric cells: small mono text with tabular figures. */
const MONO_SMALL = { ...FONTS.small, family: 'fontFamily/font-mono' };

/** The sort arrow is 1em of the label text. */
const SORT_ICON_SIZE = 'dimension/text-label-size';

/** Same icons as the code: chevron when unsorted, an arrow for the direction. */
const SORT_ICONS = { none: 'chevron-down', ascending: 'arrow-up', descending: 'arrow-down' };

/**
 * A header cell: label-size muted text on ground. A sortable header is a button at least
 * target-min tall with the sort icon; plain headers get the same minimum so the row lines up.
 * @param {object} column
 * @param {string} sort
 */
function headerCell(column, sort) {
  const direction = column.key === SORT_KEY ? sort : 'none';
  const label = text(column.label, { name: 'label', textProperty: column.textProperty, font: FONTS.label, fill: 'color/ink-muted' });

  const content = frame(
    column.sortable ? 'sort' : 'content',
    { direction: 'HORIZONTAL', gap: 'dimension/space-1', minHeight: 'dimension/target-min' },
    [label, ...(column.sortable ? [icon(SORT_ICONS[direction], 'color/ink-muted', SORT_ICON_SIZE)] : [])],
  );

  return frame(
    'header',
    {
      direction: 'HORIZONTAL',
      align: column.numeric ? 'MAX' : 'MIN',
      width: column.width,
      padX: 'dimension/space-3',
      padY: 'dimension/space-2',
    },
    [content],
  );
}

/** A body cell: small text, padded space-3; numeric cells are mono and end-aligned. */
const bodyCell = (column, value) =>
  frame(
    'cell',
    {
      direction: 'HORIZONTAL',
      align: column.numeric ? 'MAX' : 'MIN',
      width: column.width,
      padX: 'dimension/space-3',
      padY: 'dimension/space-3',
    },
    [text(value, { name: column.key, font: column.numeric ? MONO_SMALL : FONTS.small })],
  );

/** The rows in the order a sort shows them. */
function sortedRows(sort) {
  if (sort === 'none') return ROWS;

  const ascending = ROWS.toSorted((a, b) => a[SORT_KEY].localeCompare(b[SORT_KEY]));

  return sort === 'ascending' ? ascending : ascending.toReversed();
}

/**
 * The layer tree of one variant. Even rows are zebra-striped; the last row has no bottom border.
 * @param {string} sort
 */
function tree(sort) {
  const rows = sortedRows(sort);

  const headerRow = frame(
    'header row',
    { direction: 'HORIZONTAL', align: 'MIN', fill: 'color/ground', stroke: border('color/edge', ['Bottom']) },
    COLUMNS.map((column) => headerCell(column, sort)),
  );

  const bodyRows = rows.map((row, i) =>
    frame(
      'row',
      {
        direction: 'HORIZONTAL',
        align: 'MIN',
        fill: i % 2 === 1 ? 'color/ground' : null,
        stroke: i < rows.length - 1 ? border('color/edge-quiet', ['Bottom']) : null,
      },
      COLUMNS.map((column) => bodyCell(column, row[column.key])),
    ),
  );

  return frame(
    'viewport',
    { direction: 'VERTICAL', radius: 'dimension/radius-surface', fill: 'color/surface', stroke: border('color/edge-quiet'), clip: true },
    [
      frame(
        'caption',
        {
          direction: 'HORIZONTAL',
          padding: { top: 'dimension/space-3', right: 'dimension/space-3', bottom: 'dimension/space-2', left: 'dimension/space-3' },
        },
        [text('Team members', { name: 'caption', textProperty: 'Caption', font: FONTS.label })],
      ),
      headerRow,
      ...bodyRows,
    ],
  );
}

export const table = {
  name: 'Table',
  tag: 'focsd-table',
  description: describe({
    tag: 'focsd-table',
    summary: 'a captioned data table with sortable columns in a scroll region.',
    markup:
      "<focsd-table caption=\"Team members\"></focsd-table>\n<script>\n  table.columns = [{ key: 'name', label: 'Name', sortable: true }, { key: 'projects', label: 'Projects', numeric: true, sortable: true }];\n  table.rows = [{ name: 'Ada Lovelace', projects: 12 }];\n</script>",
    mapping:
      'Caption → caption attribute. Column 1 to Column 3 → each column label. Sort → sort-key="name" with sort-direction. Numeric columns (numeric: true) are mono and end-aligned. Rows come from the rows property.',
    slug: 'table',
  }),
  properties: { Sort: SORTS },
  guide: {
    intro: 'Sort shows the Name column unsorted or sorted. Caption and the column labels are editable. In mockups, use Sort=none.',
    Sort: { none: 'Not sorted: source order', ascending: 'Sorted A to Z', descending: 'Sorted Z to A' },
  },
  variants: SORTS.map((sort) => ({ props: { Sort: sort }, tree: tree(sort) })),
};
