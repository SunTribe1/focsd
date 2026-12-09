/**
 * focsd-icon as one Figma variant per Tabler icon the library ships
 * (packages/primitives/src/internal/tabler-paths.js). Swap the Name property to change the icon.
 */
import { tablerPaths } from '../../../packages/primitives/src/internal/tabler-paths.js';
import { describe, frame, icon as iconNode } from './shared.mjs';

const NAMES = Object.keys(tablerPaths);

export const icon = {
  name: 'Icon',
  tag: 'focsd-icon',
  description: describe({
    tag: 'focsd-icon',
    summary: 'an outline icon from the Tabler set, drawn in the current text color.',
    markup: '<focsd-icon name="search"></focsd-icon>',
    mapping: 'Name → name attribute. Color follows the text color; size follows the font size.',
    slug: 'icon',
  }),
  properties: { Name: NAMES },
  guide: {
    intro: 'One variant per icon. Pick the icon with the Name property; recolor it with a color variable.',
    Name: Object.fromEntries(NAMES.map((name) => [name, name])),
  },
  variants: NAMES.map((name) => ({
    props: { Name: name },
    tree: frame('icon', { width: 24, height: 24 }, [iconNode(name, 'color/ink', 24)]),
  })),
};
