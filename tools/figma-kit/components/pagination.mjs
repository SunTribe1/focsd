/**
 * focsd-pagination as Figma variants. Mirrors packages/components/src/focsd-pagination.js and the
 * page list from pageItems() in packages/primitives/src/nav/pagination-base.js (ten pages, one
 * sibling on each side of the current page). Every value is a variable name from the plan.
 */
import { border, describe, font, FONTS, icon, text } from './shared.mjs';

const PAGES = ['first', 'middle', 'last'];
const TOTAL = 10;

/** The page shown as current for each variant. */
const CURRENT = { first: 1, middle: 5, last: TOTAL };

/** The previous and next chevrons: 1em of the small text, rounded up to the icon grid. */
const ICON_SIZE = 16;

/** Previous on the first page and next on the last are dimmed to 0.6. */
const DISABLED_OPACITY = 0.6;

/** The current page uses the label weight. */
const CURRENT_FONT = font('small', 'label', 'small');

/**
 * The page numbers and gaps, as pageItems() lists them with one sibling.
 * @param {number} page
 * @returns {(number | 'gap')[]}
 */
function pageItems(page) {
  const start = Math.max(2, page - 1);
  const end = Math.min(TOTAL - 1, page + 1);
  const middle = Array.from({ length: Math.max(0, end - start + 1) }, (_, i) => start + i);

  return [1, ...(start > 2 ? ['gap'] : []), ...middle, ...(end < TOTAL - 1 ? ['gap'] : []), TOTAL];
}

/**
 * One square control: a page number, or the previous or next chevron.
 * @param {string} name
 * @param {object} content
 * @param {{ current?: boolean, disabled?: boolean }} [options]
 */
function control(name, content, { current = false, disabled = false } = {}) {
  return {
    type: 'frame',
    name,
    padX: 'dimension/space-2',
    minWidth: 'dimension/control-height',
    minHeight: 'dimension/control-height',
    radius: 'dimension/radius-control',
    fill: current ? 'color/action' : 'color/surface',
    stroke: border(current ? 'color/action' : 'color/edge'),
    opacity: disabled ? DISABLED_OPACITY : 1,
    children: [content],
  };
}

/**
 * One item of the list.
 * @param {number | 'gap'} item
 * @param {number} page
 */
function pageControl(item, page) {
  if (item === 'gap')
    return {
      type: 'frame',
      name: 'gap',
      minWidth: 'dimension/control-height',
      minHeight: 'dimension/control-height',
      children: [text('…', { name: 'ellipsis', font: FONTS.small, fill: 'color/ink-muted' })],
    };

  const current = item === page;

  const label = text(String(item), {
    name: 'number',
    font: current ? CURRENT_FONT : FONTS.small,
    fill: current ? 'color/on-action' : 'color/ink',
  });

  return control(current ? 'page (current)' : 'page', label, { current });
}

/**
 * The list with the given page current.
 * @param {string} position
 */
function tree(position) {
  const page = CURRENT[position];
  const chevron = (name, disabled) => icon(name, disabled ? 'color/ink-muted' : 'color/ink', ICON_SIZE);

  return {
    type: 'frame',
    name: 'pagination',
    gap: 'dimension/space-1',
    children: [
      control('previous', chevron('chevron-left', page <= 1), { disabled: page <= 1 }),
      ...pageItems(page).map((item) => pageControl(item, page)),
      control('next', chevron('chevron-right', page >= TOTAL), { disabled: page >= TOTAL }),
    ],
  };
}

export const pagination = {
  name: 'Pagination',
  tag: 'focsd-pagination',
  description: describe({
    tag: 'focsd-pagination',
    summary: 'moves between the pages of a long list or set of results.',
    markup: '<focsd-pagination page="5" total="10" href="?page={page}"></focsd-pagination>',
    mapping:
      'Page → the page attribute (first is 1, last is total). The numbers and gaps follow from page, total and siblings (1 by default); they are not edited by hand.',
    slug: 'pagination',
  }),
  properties: { Page: PAGES },
  guide: {
    intro: 'Page sets which of ten pages is current; the numbers and gaps follow from it. In mockups, use Page=first.',
    Page: {
      first: 'First page: previous is dimmed',
      middle: 'A middle page: gaps on both sides',
      last: 'Last page: next is dimmed',
    },
  },
  variants: PAGES.map((position) => ({ props: { Page: position }, tree: tree(position) })),
};
