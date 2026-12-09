/**
 * focsd-attachment-tile as Figma variants. Mirrors packages/ai/src/attachment-tile.js: one attached
 * file with a type icon, its name, its size in mono, a status word while uploading or after a
 * failure, and an optional remove button. The file icon comes from packages/ai/src/input-icons.js.
 */
import { border, font, grid, icon, text } from './shared.mjs';
import { describeAi, mono, pathIcon } from './ai-parts.mjs';

const STATUSES = ['ready', 'uploading', 'error'];
const REMOVE = ['off', 'on'];

/** min-block-size: 44px. */
const MIN_HEIGHT = 44;

/** The type icon is 1em of the body text; drawn at 16px. */
const ICON_SIZE = 16;

/** The remove button is a compact 28px square, above the 24px minimum target. */
const REMOVE_SIZE = 28;
const REMOVE_ICON_SIZE = 16;

/** The status words; ready shows none. */
const STATUS_WORDS = { uploading: 'Uploading', error: 'Upload failed' };

/** The size and status text: label size in the body weight. */
const META_FONT = font('label', 'body', 'label');

/** The quiet remove button. */
const removeButton = {
  type: 'frame',
  name: 'remove',
  width: REMOVE_SIZE,
  height: REMOVE_SIZE,
  radius: 'dimension/radius-control',
  children: [icon('x', 'color/ink', REMOVE_ICON_SIZE)],
};

/**
 * The layer tree of one variant.
 * @param {string} status
 * @param {string} remove
 */
function tree(status, remove) {
  const failed = status === 'error';
  const word = STATUS_WORDS[status];

  return {
    type: 'frame',
    name: 'tile',
    gap: 'dimension/space-2',
    minHeight: MIN_HEIGHT,
    padding: { left: 'dimension/space-3', right: 'dimension/space-2' },
    radius: 'dimension/radius-control',
    fill: 'color/surface-raised',
    stroke: border(failed ? 'color/critical' : 'color/edge-quiet'),
    children: [
      pathIcon('file', 'color/ink-muted', ICON_SIZE),
      text('quarterly-report.pdf', { name: 'name', textProperty: 'File name' }),
      text('2.4 MB', { name: 'size', textProperty: 'Size', font: mono('label', 'body', 'label'), fill: 'color/ink-muted' }),
      ...(word ? [text(word, { name: 'status', font: META_FONT, fill: failed ? 'color/critical' : 'color/ink-muted' })] : []),
      ...(remove === 'on' ? [removeButton] : []),
    ],
  };
}

export const attachmentTile = {
  name: 'Attachment tile',
  tag: 'focsd-attachment-tile',
  description: describeAi({
    tag: 'focsd-attachment-tile',
    summary: 'one attached file with its name, size and type icon.',
    markup:
      '<div role="list">\n  <focsd-attachment-tile name="quarterly-report.pdf" size="2516582" media-type="application/pdf" removable></focsd-attachment-tile>\n</div>',
    mapping:
      'Status → status attribute (ready is the default). Remove=on → removable attribute. File name → name; Size → size in bytes, shown formatted. An image/* media-type shows a photo icon instead.',
  }),
  properties: { Status: STATUSES, Remove: REMOVE },
  guide: {
    intro: 'Status shows the upload state. Remove adds the remove button. In mockups, use Status=ready.',
    Status: { ready: 'Ready: the default', uploading: 'Uploading', error: 'Upload failed' },
    Remove: { off: 'No remove button', on: 'Removable, as in the composer' },
  },
  variants: grid({ name: 'Status', values: STATUSES }, { name: 'Remove', values: REMOVE }, tree),
};
