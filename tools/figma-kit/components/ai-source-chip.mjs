/**
 * focsd-source-chip as Figma variants. Mirrors packages/ai/src/source-chip.js: "[n] title" as a
 * link in the route color, with the host name in muted text. A URL that is not allowed renders as
 * plain ink text instead of a link.
 */
import { FONTS, grid, text } from './shared.mjs';
import { describeAi } from './ai-parts.mjs';

const LINKS = ['link', 'plain'];
const NUMBERS = ['on', 'off'];

/**
 * The layer tree of one variant.
 * @param {string} link
 * @param {string} number
 */
function tree(link, number) {
  const isLink = link === 'link';
  const ink = isLink ? 'color/route' : 'color/ink';
  // The underline is on the whole link, so the host is underlined too.
  const words = (content, options) => text(content, { font: FONTS.small, fill: ink, underline: isLink, ...options });

  return {
    type: 'frame',
    name: 'link',
    gap: 'dimension/space-1',
    minHeight: 'dimension/target-min',
    children: [
      ...(number === 'on' ? [words('[1]', { name: 'index', textProperty: 'Number' })] : []),
      words('Design tokens guide', { name: 'title', textProperty: 'Title' }),
      // A URL that is not allowed has no host to show.
      ...(isLink ? [words('focsd.dev', { name: 'host', textProperty: 'Host', fill: 'color/ink-muted' })] : []),
    ],
  };
}

export const sourceChip = {
  name: 'Source chip',
  tag: 'focsd-source-chip',
  description: describeAi({
    tag: 'focsd-source-chip',
    summary: 'a numbered link to a source the answer used, with its host name.',
    markup: '<focsd-source-chip href="https://focsd.dev/tokens/" label="Design tokens guide" index="1"></focsd-source-chip>',
    mapping:
      'Link=link → an allowed href (https, http, mailto, / or #); Link=plain → any other href. Number → index attribute (0 hides it). Title → label attribute. Host comes from href; it is hidden when it equals the title, and for plain text.',
  }),
  properties: { Link: LINKS, Number: NUMBERS },
  guide: {
    intro: 'Link shows a working link or plain text. Number shows the [n] marker. In mockups, use Link=link and Number=on.',
    Link: { link: 'Link: an allowed URL', plain: 'Plain: the URL is not allowed, so it is not a link' },
    Number: { on: 'With the [n] number', off: 'Without a number' },
  },
  variants: grid({ name: 'Link', values: LINKS }, { name: 'Number', values: NUMBERS }, tree),
};
