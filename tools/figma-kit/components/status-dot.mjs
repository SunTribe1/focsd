/**
 * focsd-status-dot as Figma variants. Mirrors packages/components/src/focsd-status-dot.js and the
 * glyphs in packages/primitives/src/display/status-dot-base.js: a shape per status, so the status
 * never rests on color alone. The pulse is not drawn.
 */
import { describe, FONTS, grid } from './shared.mjs';

const STATUSES = ['online', 'offline', 'busy', 'warning', 'error', 'neutral'];
const LABELS = ['hidden', 'visible'];

/** The dot is 0.625rem; the glyphs are drawn on a 10 × 10 grid. */
const SIZE = 10;

/** Per status: [color, glyph path (STATUS_GLYPHS), default label]. */
const STATUS = {
  online: ['color/positive', 'M5 0a5 5 0 1 0 0 10a5 5 0 1 0 0-10z', 'Online'],
  offline: ['color/ink-muted', 'M5 0a5 5 0 1 0 0 10a5 5 0 1 0 0-10zM5 2.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5z', 'Offline'],
  busy: ['color/critical', 'M1 1h8v8H1z', 'Busy'],
  warning: ['color/caution', 'M5 .5l4.8 9H.2z', 'Warning'],
  error: ['color/critical', 'M2 .6l3 3 3-3L9.4 2l-3 3 3 3L8 9.4l-3-3-3 3L.6 8l3-3-3-3z', 'Error'],
  neutral: ['color/ink-muted', 'M0 3.5h10v3H0z', 'Neutral'],
};

/**
 * The layer tree of one variant.
 * @param {string} status
 * @param {string} label
 */
function tree(status, label) {
  const [color, path, word] = STATUS[status];

  return {
    type: 'frame',
    name: 'status dot',
    gap: 'dimension/space-2',
    children: [
      {
        type: 'svg',
        name: 'dot',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}"><path d="${path}" fill="#000" fill-rule="evenodd"/></svg>`,
        fill: color,
      },
      ...(label === 'visible'
        ? [{ type: 'text', name: 'label', text: word, textProperty: 'Label', font: FONTS.small, fill: 'color/ink' }]
        : []),
    ],
  };
}

export const statusDot = {
  name: 'Status dot',
  tag: 'focsd-status-dot',
  description: describe({
    tag: 'focsd-status-dot',
    summary: 'a small shape that shows a status, such as online or busy.',
    markup: '<focsd-status-dot status="online" label="Server 3" label-visible></focsd-status-dot>',
    mapping:
      'Status → status attribute (neutral is the default). Label=visible → the label-visible attribute; the text is label, or the status name. A hidden label is still read.',
    slug: 'status-dot',
  }),
  properties: { Status: STATUSES, Label: LABELS },
  guide: {
    intro:
      'Status sets the shape and color. Label shows the words beside it. In mockups, use Label=visible unless the status is clear from nearby text.',
    Status: {
      online: 'Online: filled circle',
      offline: 'Offline: ring',
      busy: 'Busy: square',
      warning: 'Warning: triangle',
      error: 'Error: cross',
      neutral: 'Neutral: dash, the default',
    },
    Label: { hidden: 'Dot only (the label is still read)', visible: 'Dot and label' },
  },
  variants: grid({ name: 'Status', values: STATUSES }, { name: 'Label', values: LABELS }, tree),
};
