/**
 * focsd-notification-center as Figma variants. Mirrors
 * packages/components/src/focsd-notification-center.js: the bell (a plain focsd-icon-button) with
 * the unread count, and the panel on the floating surface (packages/primitives/src/styles/surface.js)
 * with its head, the notification list and the empty message.
 */
import { border, describe, font, FONTS, icon, text } from './shared.mjs';

const VIEWS = ['closed', 'unread', 'read', 'empty'];

/** 24rem, the panel's default inline size. */
const PANEL_WIDTH = 384;

/** "Mark all as read" and each Dismiss are 2.75rem targets. */
const TARGET = 44;

/** The count badge: 1rem tall, 0.1875rem side padding, 0.6875rem text, 0.125rem from the bell's corner. */
const BADGE = { height: 16, padX: 3, fontSize: 11, inset: 2 };

/** The unread dot is 0.5rem, about 0.4em below the title's top. */
const DOT = { size: 8, top: 6 };

/** The bell button's side at the default density (control-height), for placing the badge. */
const CONTROL_HEIGHT = 36;
const BELL_SIZE = 20;
const TONE_ICON_SIZE = 16;

/** Taller than any item; the item clips the bar to its own height. */
const TONE_BAR_HEIGHT = 200;
const DISMISS_ICON_SIZE = 18;

/** The bell from notification-center-base.js (Tabler "bell"). */
const BELL_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2-3v-3a7 7 0 0 1 4-6M9 17v1a3 3 0 0 0 6 0v-1"/></svg>';

/** The notifications: title, body, time, tone, text property prefix. */
const ITEMS = [
  ['Payment failed', 'The card ending 4242 was declined.', '5 minutes ago', 'critical', '1'],
  ['Lukas commented on Q4 plan', '“Can we move the launch to March?”', '2 hours ago', 'neutral', '2'],
  ['Export finished', 'Your 2026 report is ready to download.', 'Yesterday', 'positive', '3'],
];

/** Tones shown with an icon and a bar on the start edge. */
const TONE = { critical: 'alert-circle', caution: 'alert-triangle', positive: 'check' };
const TONE_BAR = { critical: 'color/critical', caution: 'color/caution', positive: 'color/positive', info: 'color/info' };

/**
 * The bell button with the unread count.
 * @param {boolean} unread
 */
function trigger(unread) {
  return {
    type: 'frame',
    name: 'trigger',
    width: 'dimension/control-height',
    height: 'dimension/control-height',
    radius: 'dimension/radius-control',
    fill: 'color/surface',
    stroke: border('color/edge'),
    children: [
      { type: 'svg', name: 'bell', svg: BELL_SVG, color: 'color/ink', width: BELL_SIZE, height: BELL_SIZE },
      ...(unread
        ? [
            {
              type: 'frame',
              name: 'badge',
              minWidth: BADGE.height,
              height: BADGE.height,
              padX: BADGE.padX,
              radius: BADGE.height / 2,
              fill: 'color/critical-tint',
              stroke: border('color/critical'),
              absolute: true,
              x: CONTROL_HEIGHT - BADGE.inset - BADGE.height,
              y: BADGE.inset,
              children: [
                text('2', { name: 'count', textProperty: 'Count', font: { ...font('small', 'label', 'label'), size: BADGE.fontSize } }),
              ],
            },
          ]
        : []),
    ],
  };
}

/** The tone bar on the start edge (an inset shadow in code), clipped by the item. */
const toneBar = (tone) => ({
  type: 'frame',
  name: 'tone bar',
  width: 'dimension/selection-bar-width',
  height: TONE_BAR_HEIGHT,
  fill: TONE_BAR[tone],
  absolute: true,
  x: 0,
  y: 0,
});

/** The unread dot's column, space-3 wide. */
const dotColumn = (unread) => ({
  type: 'frame',
  name: 'dot column',
  width: 'dimension/space-3',
  padding: { top: DOT.top },
  children: unread ? [{ type: 'frame', name: 'dot', width: DOT.size, height: DOT.size, radius: DOT.size / 2, fill: 'color/route' }] : [],
});

/** A notification's Dismiss button, a 44px target. */
const dismiss = {
  type: 'frame',
  name: 'dismiss',
  width: TARGET,
  height: TARGET,
  radius: 'dimension/radius-control',
  children: [icon('x', 'color/ink', DISMISS_ICON_SIZE)],
};

/**
 * The title (bold while unread, after the tone icon), the body and the time.
 * @param {string[]} item
 * @param {boolean} unread
 */
function itemText([title, body, time, tone, n], unread) {
  const toneIcon = TONE[tone];

  return {
    type: 'frame',
    name: 'text',
    direction: 'VERTICAL',
    grow: true,
    children: [
      {
        type: 'frame',
        name: 'title',
        direction: 'HORIZONTAL',
        gap: 'dimension/space-1',
        fillWidth: true,
        children: [
          ...(toneIcon ? [icon(toneIcon, TONE_BAR[tone], TONE_ICON_SIZE)] : []),
          text(title, {
            name: 'title text',
            textProperty: `Title ${n}`,
            font: font('body', unread ? 'heading' : 'body', 'small'),
            grow: true,
          }),
        ],
      },
      text(body, { name: 'body', textProperty: `Body ${n}`, font: FONTS.small, fillWidth: true }),
      text(time, { name: 'time', textProperty: `Time ${n}`, font: FONTS.small, fill: 'color/ink-muted' }),
    ],
  };
}

/**
 * One notification.
 * @param {string[]} item
 * @param {boolean} unread
 * @param {boolean} last
 */
function itemTree(item, unread, last) {
  const tone = item[3];

  return {
    type: 'frame',
    name: unread ? 'item unread' : 'item',
    direction: 'HORIZONTAL',
    crossAlign: 'MIN',
    gap: 'dimension/space-2',
    padding: { top: 'dimension/space-3', right: 'dimension/space-2', bottom: 'dimension/space-3', left: 'dimension/space-3' },
    stroke: last ? null : border('color/edge-quiet', ['Bottom']),
    clip: true,
    fillWidth: true,
    children: [...(TONE_BAR[tone] ? [toneBar(tone)] : []), dotColumn(unread), itemText(item, unread), dismiss],
  };
}

/** The message when there are no notifications. */
const empty = {
  type: 'frame',
  name: 'empty',
  direction: 'VERTICAL',
  crossAlign: 'CENTER',
  padX: 'dimension/space-4',
  padY: 'dimension/space-6',
  fillWidth: true,
  children: [text('No notifications yet.', { name: 'empty text', textProperty: 'Empty', fill: 'color/ink-muted', align: 'CENTER' })],
};

/** "Mark all as read": route-colored small text on a 44px target. */
const markAll = {
  type: 'frame',
  name: 'mark-all',
  minHeight: TARGET,
  minWidth: TARGET,
  padX: 'dimension/space-2',
  radius: 'dimension/radius-control',
  children: [text('Mark all as read', { name: 'label', font: FONTS.small, fill: 'color/route' })],
};

/**
 * The open panel: the head, then the list or the empty message.
 * @param {string} view
 */
function panel(view) {
  const unread = view === 'unread';
  const list = view === 'empty' ? [empty] : ITEMS.map((item, i) => itemTree(item, unread && i < 2, i === ITEMS.length - 1));

  return {
    type: 'frame',
    name: 'panel',
    direction: 'VERTICAL',
    width: PANEL_WIDTH,
    radius: 'dimension/radius-surface',
    fill: 'color/surface-raised',
    stroke: border('color/edge'),
    clip: true,
    children: [
      {
        type: 'frame',
        name: 'head',
        direction: 'HORIZONTAL',
        align: 'SPACE_BETWEEN',
        gap: 'dimension/space-2',
        padding: { top: 'dimension/space-2', right: 'dimension/space-2', bottom: 'dimension/space-2', left: 'dimension/space-4' },
        stroke: border('color/edge-quiet', ['Bottom']),
        fillWidth: true,
        children: [
          text('Notifications', { name: 'heading', textProperty: 'Heading', font: font('label', 'heading', 'label') }),
          ...(unread ? [markAll] : []),
        ],
      },
      ...list,
    ],
  };
}

/** @param {string} view */
function tree(view) {
  if (view === 'closed') return trigger(true);

  return {
    type: 'frame',
    name: 'notification center',
    direction: 'VERTICAL',
    crossAlign: 'MAX',
    gap: 'dimension/space-2',
    children: [trigger(view === 'unread'), panel(view)],
  };
}

export const notificationCenter = {
  name: 'Notification center',
  tag: 'focsd-notification-center',
  description: describe({
    tag: 'focsd-notification-center',
    summary: "a bell button with the unread count that opens a panel of the app's notifications.",
    markup:
      '<focsd-notification-center>\n  <focsd-notification id="n1" title="Payment failed" body="The card ending 4242 was declined." time="2026-12-02T09:55:00Z" tone="critical"></focsd-notification>\n</focsd-notification-center>',
    mapping:
      'View=closed → the bell alone; unread, read and empty → the open panel. Count → the number of unread notifications (max caps it as "9+"). Title, Body and Time → each notification\'s title, body and time; tone="critical", "caution" or "positive" adds the icon and the bar. The shadow is not drawn.',
    slug: 'notification-center',
  }),
  properties: { View: VIEWS },
  guide: {
    intro: 'View shows the bell, or the open panel with unread, read or no notifications. In mockups, use View=closed in the header.',
    View: {
      closed: 'Closed: the bell with the unread count',
      unread: 'Open, with unread notifications',
      read: 'Open, everything read',
      empty: 'Open, no notifications',
    },
  },
  variants: VIEWS.map((view) => ({ props: { View: view }, tree: tree(view) })),
};
