/**
 * Pieces shared by the AI kit specs (packages/ai/src/). The AI kit draws a few icons the system
 * set lacks (packages/ai/src/input-icons.js and message-actions.js); they are drawn here as SVG
 * layers from the same Tabler path data, since the kit's icon layer only knows the system set.
 */
import { font } from './shared.mjs';

/** Tabler path data the AI kit draws inline, keyed by the name the source uses. */
const PATHS = {
  // input-icons.js: paperclip, file and player-stop.
  attach: 'M15 7l-6.5 6.5a1.5 1.5 0 0 0 3 3l6.5-6.5a3 3 0 0 0-6-6l-6.5 6.5a4.5 4.5 0 0 0 9 9l6.5-6.5',
  file: 'M14 3v4a1 1 0 0 0 1 1h4M17 21h-10a2 2 0 0 1-2-2v-14a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2',
  stop: 'M5 7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2l0-10',
  // message-actions.js: reload, thumb-up and thumb-down.
  retry: 'M19.933 13.041a8 8 0 1 1-9.925-8.788c3.899-1 7.935 1.007 9.425 4.747M20 4v5h-5',
  up: 'M7 11v8a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3a4 4 0 0 0 4-4v-1a2 2 0 0 1 4 0v5h3a2 2 0 0 1 2 2l-1 5a2 3 0 0 1-2 2h-7a3 3 0 0 1-3-3',
  down: 'M7 13v-8a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h3a4 4 0 0 1 4 4v1a2 2 0 0 0 4 0v-5h3a2 2 0 0 0 2-2l-1-5a2 3 0 0 0-2-2h-7a3 3 0 0 0-3 3',
};

/**
 * An AI kit icon as an SVG layer: the same 24px grid, 2px stroke and round caps as the system icons,
 * stroked in a color variable and drawn at `size` pixels.
 * @param {keyof typeof PATHS} name
 * @param {string} color
 * @param {number} size
 */
export const pathIcon = (name, color, size) => ({
  type: 'svg',
  name: `icon/${name}`,
  color,
  svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${PATHS[name]}"/></svg>`,
});

/** A font in --focsd-font-mono, for tool names, file paths, sizes and code. */
export const mono = (size, weight = size, lineHeight = size) => ({ ...font(size, weight, lineHeight), family: 'fontFamily/font-mono' });

/**
 * The description for an AI kit element: like describe() in shared.mjs, but each element is
 * imported from @focsd-dev/ai, by its file named after the tag without `focsd-`.
 * @param {{ tag: string, summary: string, markup: string, mapping: string }} parts
 */
export const describeAi = ({ tag, summary, markup, mapping }) => {
  const slug = tag.replace(/^focsd-/, '');

  return [`${tag}: ${summary}`, `import '@focsd-dev/ai/${slug}.js';`, markup, mapping, `Docs: https://focsd.dev/components/${slug}/`].join(
    '\n',
  );
};
