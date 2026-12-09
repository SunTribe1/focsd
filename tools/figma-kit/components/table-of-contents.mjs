/**
 * focsd-table-of-contents as Figma variants. Mirrors packages/components/src/focsd-table-of-contents.js
 * (the list in packages/primitives/src/nav/table-of-contents-base.js): links to a page's headings,
 * nested by level, with a bar on the start side of the section in view.
 */
import { describe, font, FONTS, text } from './shared.mjs';

const CURRENTS = ['first', 'nested', 'last'];

/** A typical side-column width. */
const WIDTH = 220;

/** The link's start border: 2px, transparent until the link is current. */
const BAR_WIDTH = 2;

/** The start padding is space-3 plus the 2px border, which sits inside the box here. */
const LINK_PAD_START = 14;

/** The current link uses the label weight. */
const CURRENT_FONT = font('small', 'label', 'small');

/** The headings: label, text property, nested under the one before. */
const HEADINGS = [
  ['Overview', 'Heading 1', false],
  ['Install', 'Heading 2', false],
  ['With npm', 'Heading 3', true],
  ['From a CDN', 'Heading 4', true],
  ['Usage', 'Heading 5', false],
  ['Theming', 'Heading 6', false],
];

/** The heading index that is current per variant. */
const CURRENT_INDEX = { first: 0, nested: 2, last: 5 };

/**
 * One link.
 * @param {[string, string, boolean]} heading
 * @param {boolean} current
 */
function link([label, textProperty, nested], current) {
  return {
    type: 'frame',
    name: current ? 'link (current)' : 'link',
    align: 'MIN',
    // A nested list adds space-3 before its links.
    padding: { top: 'dimension/space-1', bottom: 'dimension/space-1', left: LINK_PAD_START },
    minHeight: 'dimension/target-min',
    stroke: current ? { color: 'color/action', width: BAR_WIDTH, sides: ['Left'] } : null,
    fillWidth: true,
    children: [
      text(label, {
        name: 'label',
        textProperty,
        font: current ? CURRENT_FONT : FONTS.small,
        fill: current ? 'color/ink' : 'color/ink-muted',
      }),
    ],
    nested,
  };
}

/**
 * The list with one section in view.
 * @param {string} which
 */
function tree(which) {
  const links = HEADINGS.map((heading, i) => link(heading, i === CURRENT_INDEX[which]));

  return {
    type: 'frame',
    name: 'table of contents',
    direction: 'VERTICAL',
    width: WIDTH,
    children: links.map(({ nested, ...node }) =>
      nested ? { type: 'frame', name: 'nested', padding: { left: 'dimension/space-3' }, fillWidth: true, children: [node] } : node,
    ),
  };
}

export const tableOfContents = {
  name: 'Table of contents',
  tag: 'focsd-table-of-contents',
  description: describe({
    tag: 'focsd-table-of-contents',
    summary: "links to a page's headings that mark the section in view.",
    markup: '<focsd-table-of-contents for="#article"></focsd-table-of-contents>',
    mapping:
      'Current → the link with aria-current="location", set while you scroll. The links come from the target\'s headings (h2 and h3 by default); Heading 1 to Heading 6 are their text.',
    slug: 'table-of-contents',
  }),
  properties: { Current: CURRENTS },
  guide: {
    intro:
      'Current marks the section in view; Heading 1 to Heading 6 are editable text. Place it beside long pages. In mockups, use Current=first.',
    Current: { first: 'First section in view', nested: 'A nested section in view', last: 'Last section in view' },
  },
  variants: CURRENTS.map((which) => ({ props: { Current: which }, tree: tree(which) })),
};
