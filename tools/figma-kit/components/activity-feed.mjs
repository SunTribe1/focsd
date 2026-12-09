/**
 * focsd-activity-feed and focsd-activity-item as Figma variants. Mirrors
 * packages/components/src/focsd-activity-feed.js and focsd-activity-item.js with
 * packages/primitives/src/data/activity-item-base.js and the tone colors from styles/tone.js: the
 * actor's avatar with the event icon on its corner (or the icon alone in a tinted square), the
 * sentence and the time.
 */
import { border, describe, font, FONTS, grid, icon } from './shared.mjs';

const MEDIA = ['avatar', 'icon'];
const TONES = ['neutral', 'info', 'positive', 'caution', 'critical'];
const FEEDS = ['people', 'mixed'];

/** A typical feed width; it fills its container in code. */
const FEED_WIDTH = 360;

/** The media box and the lone icon square are 1.75rem, the small avatar's size. */
const MEDIA_SIZE = 28;

/** The corner badge is 1rem, set 0.25rem below and 0.375rem past the avatar's corner. */
const BADGE_SIZE = 16;
const BADGE_X = MEDIA_SIZE - BADGE_SIZE + 6;
const BADGE_Y = MEDIA_SIZE - BADGE_SIZE + 4;

/** Icons: 0.875rem alone, 0.625rem in the badge. */
const ICON_SIZE = 14;
const BADGE_ICON_SIZE = 10;

/** Per tone: [tint, edge, ink, sample icon]. */
const TONE = {
  neutral: ['color/surface-sunk', 'color/edge-quiet', 'color/ink', 'edit'],
  info: ['color/info-tint', 'color/info', 'color/info', 'info'],
  positive: ['color/positive-tint', 'color/positive', 'color/positive', 'check'],
  caution: ['color/caution-tint', 'color/caution', 'color/caution', 'alert-triangle'],
  critical: ['color/critical-tint', 'color/critical', 'color/critical', 'x'],
};

/** The time: label size in the regular weight. */
const TIME_FONT = font('label', 'body', 'label');

/** The small avatar with the event icon in a ring on its corner. */
function avatarMedia(tone, initials) {
  const [, edge, ink, name] = TONE[tone];

  return {
    type: 'frame',
    name: 'media',
    width: MEDIA_SIZE,
    height: MEDIA_SIZE,
    children: [
      { type: 'instance', component: 'Avatar', props: { Size: 's', Content: 'initials' }, texts: { Initials: initials } },
      {
        type: 'frame',
        name: 'icon',
        width: BADGE_SIZE,
        height: BADGE_SIZE,
        radius: BADGE_SIZE / 2,
        fill: 'color/surface',
        stroke: border(edge),
        absolute: true,
        x: BADGE_X,
        y: BADGE_Y,
        children: [icon(name, ink, BADGE_ICON_SIZE)],
      },
    ],
  };
}

/** The event icon alone, in a tinted square. */
function iconMedia(tone) {
  const [tint, edge, ink, name] = TONE[tone];

  return {
    type: 'frame',
    name: 'icon',
    width: MEDIA_SIZE,
    height: MEDIA_SIZE,
    radius: 'dimension/radius-tag',
    fill: tint,
    stroke: border(edge),
    children: [icon(name, ink, ICON_SIZE)],
  };
}

/**
 * The sentence: the actor in bold, then the event; or the message alone when there is no actor.
 * Code wraps it as one paragraph; here the two parts sit side by side.
 */
function sentence(media, copy) {
  if (media === 'icon')
    return { type: 'text', name: 'text', text: copy.message, textProperty: copy.props[2], font: FONTS.small, fill: 'color/ink' };

  return {
    type: 'frame',
    name: 'text',
    direction: 'HORIZONTAL',
    crossAlign: 'MIN',
    gap: 'dimension/space-1',
    children: [
      {
        type: 'text',
        name: 'actor',
        text: copy.actor,
        textProperty: copy.props[0],
        font: font('small', 'label', 'small'),
        fill: 'color/ink',
      },
      { type: 'text', name: 'event', text: copy.event, textProperty: copy.props[1], font: FONTS.small, fill: 'color/ink' },
    ],
  };
}

/** Sample texts and property names for a lone item. */
const COPY = {
  initials: 'AL',
  actor: 'Ada Lovelace',
  event: 'approved the release',
  message: 'The nightly build passed',
  time: '2 hours ago',
  props: ['Actor', 'Event', 'Message', 'Time'],
};

/**
 * One item.
 * @param {string} media
 * @param {string} tone
 * @param {typeof COPY} [copy]
 */
function itemTree(media, tone, copy = COPY) {
  return {
    type: 'frame',
    name: 'activity item',
    direction: 'HORIZONTAL',
    align: 'MIN',
    crossAlign: 'MIN',
    gap: 'dimension/space-3',
    children: [
      media === 'avatar' ? avatarMedia(tone, copy.initials) : iconMedia(tone),
      {
        type: 'frame',
        name: 'content',
        direction: 'VERTICAL',
        gap: 'dimension/space-1',
        children: [
          sentence(media, copy),
          { type: 'text', name: 'time', text: copy.time, textProperty: copy.props[3], font: TIME_FONT, fill: 'color/ink-muted' },
        ],
      },
    ],
  };
}

export const activityItem = {
  name: 'Activity item',
  tag: 'focsd-activity-item',
  description: describe({
    tag: 'focsd-activity-item',
    summary: 'one event in a focsd-activity-feed: who did what, and when.',
    markup:
      '<focsd-activity-item actor="Ada Lovelace" datetime="2026-03-03T09:00:00Z" icon="check" tone="positive">approved the release</focsd-activity-item>',
    mapping:
      'Media=avatar → actor attribute (Actor; the initials come from it; avatar sets a photo). Media=icon → no actor; Message is the text. Tone → tone attribute, the icon colors. The icon → icon attribute. Time → datetime, shown as relative time in code.',
    slug: 'activity-feed',
  }),
  properties: { Media: MEDIA, Tone: TONES },
  guide: {
    intro: 'Media shows a person or a system event. Tone colors the icon. In mockups, use Media=avatar and Tone=neutral.',
    Media: { avatar: 'Avatar: a person did it', icon: 'Icon: a system event, no actor' },
    Tone: {
      neutral: 'Neutral: the default',
      info: 'Info: something to know',
      positive: 'Positive: done or approved',
      caution: 'Caution: needs attention',
      critical: 'Critical: failed or removed',
    },
  },
  variants: grid({ name: 'Media', values: MEDIA }, { name: 'Tone', values: TONES }, (media, tone) => itemTree(media, tone)),
};

/** The events in the feed: media and tone per feed, then the texts. */
const EVENTS = [
  {
    people: ['avatar', 'neutral'],
    mixed: ['avatar', 'neutral'],
    initials: 'AL',
    actor: 'Ada Lovelace',
    event: 'edited the brief',
    time: '5 minutes ago',
  },
  {
    people: ['avatar', 'positive'],
    mixed: ['icon', 'positive'],
    initials: 'GH',
    actor: 'Grace Hopper',
    event: 'approved the release',
    message: 'The nightly build passed',
    time: '2 hours ago',
  },
  {
    people: ['avatar', 'neutral'],
    mixed: ['avatar', 'critical'],
    initials: 'KJ',
    actor: 'Katherine Johnson',
    event: 'closed 3 issues',
    time: 'Yesterday',
  },
];

/**
 * The feed: items space-3 apart, each after the first under a quiet rule.
 * @param {string} feed
 */
function feedTree(feed) {
  return {
    type: 'frame',
    name: 'activity feed',
    direction: 'VERTICAL',
    width: FEED_WIDTH,
    gap: 'dimension/space-3',
    children: EVENTS.map((event, i) => {
      const [media, tone] = event[feed];
      const n = i + 1;
      const copy = { ...event, message: event.message ?? event.event, props: [`Actor ${n}`, `Event ${n}`, `Message ${n}`, `Time ${n}`] };

      return {
        ...itemTree(media, tone, copy),
        padding: i > 0 ? { top: 'dimension/space-3' } : undefined,
        stroke: i > 0 ? border('color/edge-quiet', ['Top']) : undefined,
        fillWidth: true,
      };
    }),
  };
}

export const activityFeed = {
  name: 'Activity feed',
  tag: 'focsd-activity-feed',
  description: describe({
    tag: 'focsd-activity-feed',
    summary: 'a list of recent events, separated by quiet rules.',
    markup:
      '<focsd-activity-feed label="Recent activity">\n  <focsd-activity-item actor="Ada Lovelace" datetime="2026-03-03T09:00:00Z">edited the brief</focsd-activity-item>\n  <focsd-activity-item datetime="2026-03-03T07:00:00Z" icon="check" tone="positive">The nightly build passed</focsd-activity-item>\n</focsd-activity-feed>',
    mapping:
      "Each event → a focsd-activity-item child. Feed=mixed shows a system event (no actor) among people. The numbered texts are each item's Actor, Event, Message and Time.",
    slug: 'activity-feed',
  }),
  properties: { Feed: FEEDS },
  guide: {
    intro: "Feed shows only people, or people and system events. Edit each item's numbered texts. In mockups, use Feed=people.",
    Feed: { people: 'People: every event has an actor', mixed: 'Mixed: with a system event' },
  },
  variants: FEEDS.map((feed) => ({ props: { Feed: feed }, tree: feedTree(feed) })),
};
