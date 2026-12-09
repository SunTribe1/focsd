/**
 * focsd-footer and focsd-footer-section as Figma variants. Mirrors
 * packages/components/src/focsd-footer.js and focsd-footer-section.js: the brand, a grid of link
 * sections and the legal row. The footer holds Footer section instances.
 */
import { border, describe, font, FONTS, text } from './shared.mjs';

const LINK_COUNTS = ['three', 'four'];
const LAYOUTS = ['wide', 'narrow'];

/** A desktop and a phone width; the footer fills its container in code. */
const WIDTHS = { wide: 960, narrow: 375 };

/** The brand column's minimum, 12rem; on wide screens it takes a quarter of the row. */
const BRAND_WIDTH = 216;

/** A section column: the 10rem minimum of the sections grid. */
const SECTION_WIDTH = 160;

/** Link text per section: heading, then links. */
const SECTIONS = [
  ['Product', ['Features', 'Pricing', 'Changelog', 'Status']],
  ['Company', ['About', 'Careers', 'Press', 'Contact']],
  ['Help', ['Docs', 'Guides', 'Community', 'Support']],
];

/**
 * A section: a small bold heading and a column of underlined route links, each at least the 24px
 * target tall.
 * @param {string} count
 */
function sectionTree(count) {
  const n = count === 'three' ? 3 : 4;
  const [heading, labels] = SECTIONS[0];

  return {
    type: 'frame',
    name: 'footer section',
    direction: 'VERTICAL',
    width: SECTION_WIDTH,
    children: [
      {
        type: 'frame',
        name: 'heading',
        padding: { bottom: 'dimension/space-2' },
        children: [text(heading, { name: 'heading text', textProperty: 'Heading', font: FONTS.label })],
      },
      ...labels.slice(0, n).map((label, i) => ({
        type: 'frame',
        name: 'link',
        padY: 'dimension/space-1',
        minHeight: 'dimension/target-min',
        children: [text(label, { name: 'label', textProperty: `Link ${i + 1}`, fill: 'color/route', underline: true })],
      })),
    ],
  };
}

export const footerSection = {
  name: 'Footer section',
  tag: 'focsd-footer-section',
  description: describe({
    tag: 'focsd-footer-section',
    summary: 'a titled group of links in a focsd-footer.',
    markup:
      '<focsd-footer-section heading="Product">\n  <a href="/features">Features</a>\n  <a href="/pricing">Pricing</a>\n</focsd-footer-section>',
    mapping: 'Heading → the heading attribute; Link 1 to Link 4 → the slotted links. Links shows three or four links.',
    slug: 'footer',
  }),
  properties: { Links: LINK_COUNTS },
  guide: {
    intro: 'Links sets how many links the section has. In mockups, use whichever fits.',
    Links: { three: 'Three links', four: 'Four links' },
  },
  variants: LINK_COUNTS.map((count) => ({ props: { Links: count }, tree: sectionTree(count) })),
};

/** The brand slot: a wordmark and a muted line. */
const brand = (width) => ({
  type: 'frame',
  name: 'brand',
  direction: 'VERTICAL',
  gap: 'dimension/space-2',
  ...(width ? { width } : { fillWidth: true }),
  children: [
    text('Northwind', { name: 'wordmark', textProperty: 'Brand', font: font('body', 'heading', 'body') }),
    text('Project tools for small teams.', { name: 'tagline', textProperty: 'Tagline', fill: 'color/ink-muted', fillWidth: true }),
  ],
});

/** The legal row: muted small text and route links, under a quiet line. */
const legal = {
  type: 'frame',
  name: 'legal',
  direction: 'HORIZONTAL',
  gap: 'dimension/space-5',
  padding: { top: 'dimension/space-4' },
  stroke: border('color/edge-quiet', ['Top']),
  fillWidth: true,
  children: [
    text('© 2026 Northwind Ltd.', { name: 'copyright', textProperty: 'Legal', font: FONTS.small, fill: 'color/ink-muted' }),
    text('Privacy', { name: 'privacy', font: FONTS.small, fill: 'color/route', underline: true }),
    text('Terms', { name: 'terms', font: FONTS.small, fill: 'color/route', underline: true }),
  ],
};

/**
 * Section instances with their sample links.
 * @param {number} links
 */
const sections = (links) =>
  SECTIONS.map(([heading, labels]) => ({
    type: 'instance',
    component: 'Footer section',
    props: { Links: links === 3 ? 'three' : 'four' },
    texts: { Heading: heading, ...Object.fromEntries(labels.slice(0, links).map((label, i) => [`Link ${i + 1}`, label])) },
  }));

/**
 * Wide: brand beside the sections. Narrow (under 768px): one column, space-4 at the sides.
 * @param {string} layout
 */
function footerTree(layout) {
  const wide = layout === 'wide';

  return {
    type: 'frame',
    name: 'footer',
    direction: 'VERTICAL',
    width: WIDTHS[layout],
    gap: 'dimension/space-6',
    padding: {
      top: 'dimension/space-6',
      right: wide ? 'dimension/space-5' : 'dimension/space-4',
      bottom: 'dimension/space-5',
      left: wide ? 'dimension/space-5' : 'dimension/space-4',
    },
    fill: 'color/surface',
    stroke: border('color/edge-quiet', ['Top']),
    children: [
      {
        type: 'frame',
        name: 'top',
        direction: wide ? 'HORIZONTAL' : 'VERTICAL',
        crossAlign: 'MIN',
        gap: 'dimension/space-6',
        fillWidth: true,
        children: [
          brand(wide ? BRAND_WIDTH : null),
          {
            type: 'frame',
            name: 'sections',
            direction: wide ? 'HORIZONTAL' : 'VERTICAL',
            crossAlign: 'MIN',
            gap: 'dimension/space-5',
            children: sections(wide ? 4 : 3),
          },
        ],
      },
      legal,
    ],
  };
}

export const footer = {
  name: 'Footer',
  tag: 'focsd-footer',
  description: describe({
    tag: 'focsd-footer',
    summary: 'the page footer: a brand, groups of links and a legal row.',
    markup:
      '<focsd-footer>\n  <span slot="brand">Northwind</span>\n  <focsd-footer-section heading="Product">…</focsd-footer-section>\n  <span slot="legal">© 2026 Northwind Ltd.</span>\n</focsd-footer>',
    mapping:
      'Layout follows the container: narrow is under 768px, where everything stacks. Brand and Tagline → slot="brand"; the sections → focsd-footer-section children (edit their links on the instances); Legal → slot="legal".',
    slug: 'footer',
  }),
  properties: { Layout: LAYOUTS },
  guide: {
    intro: 'Layout shows the footer on a wide or a narrow screen. In mockups, use Layout=wide on desktop and Layout=narrow on phones.',
    Layout: { wide: 'Wide: brand beside the sections', narrow: 'Narrow: one column' },
  },
  variants: LAYOUTS.map((layout) => ({ props: { Layout: layout }, tree: footerTree(layout) })),
};
