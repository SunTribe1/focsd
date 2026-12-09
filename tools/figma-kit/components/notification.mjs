/**
 * focsd-notification as Figma variants. focsd-notification shows nothing itself: this draws the
 * item focsd-notification-center renders for it, from packages/components/src/focsd-notification-center.js
 * and the #item markup in packages/primitives/src/overlays/notification-center-base.js. It is drawn
 * as the last item in the list, which has no bottom divider.
 */
import { describe, font, FONTS, grid, icon, text } from './shared.mjs';

const READ = ['unread', 'read'];
const TONES = ['neutral', 'info', 'positive', 'caution', 'critical'];

/** The panel's default width, 24rem. */
const WIDTH = 384;

/** The dot column is space-3 wide; the dot 0.5rem, 0.4em below the top of the title line. */
const DOT_COLUMN = 12;
const DOT = 8;
const DOT_TOP = 6;

/** Dismiss is a 2.75rem touch target. */
const TARGET = 44;
const DISMISS_ICON_SIZE = 16;
const TONE_ICON_SIZE = 16;

/** The text column: WIDTH less the padding (12 + 8), the dot column, the two gaps and the dismiss target. */
const TEXT_WIDTH = WIDTH - 20 - DOT_COLUMN - 16 - TARGET;

/** Per tone: [inline-start bar color, tone icon]. Neutral has no bar; neutral and info have no icon. */
const TONE = {
  neutral: [null, null],
  info: ['color/info', null],
  positive: ['color/positive', 'check'],
  caution: ['color/caution', 'alert-triangle'],
  critical: ['color/critical', 'alert-circle'],
};

/** The unread dot, or the empty dot column. */
const dot = (unread) => ({
  type: 'frame',
  name: 'dot column',
  direction: 'VERTICAL',
  width: DOT_COLUMN,
  padding: { top: DOT_TOP },
  children: unread ? [{ type: 'frame', name: 'dot', width: DOT, height: DOT, radius: DOT / 2, fill: 'color/route' }] : [],
});

/** The title, with the tone icon before it; unread titles are bolder. */
function title(unread, iconName, color) {
  const label = text('Export finished', {
    name: 'title',
    textProperty: 'Title',
    font: unread ? font('body', 'heading', 'body') : FONTS.body,
  });

  if (!iconName) return { ...label, width: TEXT_WIDTH };

  return { type: 'frame', name: 'title row', gap: 'dimension/space-1', children: [icon(iconName, color, TONE_ICON_SIZE), label] };
}

/**
 * The layer tree of one variant.
 * @param {string} read
 * @param {string} tone
 */
function tree(read, tone) {
  const unread = read === 'unread';
  const [bar, iconName] = TONE[tone];

  return {
    type: 'frame',
    name: 'notification',
    crossAlign: 'MIN',
    width: WIDTH,
    gap: 'dimension/space-2',
    padding: { top: 'dimension/space-3', right: 'dimension/space-2', bottom: 'dimension/space-3', left: 'dimension/space-3' },
    fill: 'color/surface-raised',
    stroke: bar ? { color: bar, width: 'dimension/selection-bar-width', sides: ['Left'] } : null,
    children: [
      dot(unread),
      {
        type: 'frame',
        name: 'text',
        direction: 'VERTICAL',
        width: TEXT_WIDTH,
        children: [
          title(unread, iconName, bar),
          text('Your report is ready to download.', { name: 'body', textProperty: 'Body', font: FONTS.small, width: TEXT_WIDTH }),
          text('5 minutes ago', { name: 'time', textProperty: 'Time', font: FONTS.small, fill: 'color/ink-muted' }),
        ],
      },
      {
        type: 'frame',
        name: 'dismiss',
        width: TARGET,
        height: TARGET,
        radius: 'dimension/radius-control',
        children: [icon('x', 'color/ink', DISMISS_ICON_SIZE)],
      },
    ],
  };
}

export const notification = {
  name: 'Notification',
  tag: 'focsd-notification',
  description: describe({
    tag: 'focsd-notification',
    summary: 'one notification, shown as an item in the focsd-notification-center panel.',
    markup:
      '<focsd-notification-center>\n  <focsd-notification id="n1" title="Export finished" body="Your report is ready to download." time="2026-12-02T10:00:00Z" tone="positive"></focsd-notification>\n</focsd-notification-center>',
    mapping:
      'Read → the read attribute (unread adds the dot and a bolder title). Tone → tone attribute (neutral is the default). Title, Body and Time → the title, body and time attributes; time shows as relative time.',
    slug: 'notification-center',
  }),
  properties: { Read: READ, Tone: TONES },
  guide: {
    intro:
      'Read shows whether the person has seen it. Tone adds a bar and, for status tones, an icon. In mockups, stack items in the notification panel.',
    Read: { unread: 'Unread: dot and bold title', read: 'Read' },
    Tone: {
      neutral: 'Neutral: the default',
      info: 'Info: something to know',
      positive: 'Positive: it worked',
      caution: 'Caution: check this',
      critical: 'Critical: it failed',
    },
  },
  variants: grid({ name: 'Read', values: READ }, { name: 'Tone', values: TONES }, tree),
};
