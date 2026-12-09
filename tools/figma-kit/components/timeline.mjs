/**
 * focsd-timeline and focsd-timeline-item as Figma variants. Mirrors
 * packages/components/src/focsd-timeline.js and focsd-timeline-item.js with the rail width from
 * packages/primitives/src/styles/timeline.js and the tone colors from styles/tone.js: a 2px rail on
 * the inline start, each item's marker centered on it, then the time, heading and body.
 */
import { describe, font, FONTS, grid, icon } from './shared.mjs';

const TONES = ['neutral', 'info', 'positive', 'caution', 'critical'];
const MARKERS = ['dot', 'icon'];

/** The rail is 2px (timelineRail); the marker border is the same width. */
const RAIL = 2;

/** --focsd-timeline-marker-size: 12px, or 1.75rem (28px) with an icon. */
const MARKER_SIZES = { dot: 12, icon: 28 };

/** The dot sits 0.35em (of 15px body text) down, on the first line; an icon marker sits at the top. */
const MARKER_TOP = { dot: 5, icon: 0 };

/** The icon is half the marker. */
const MARKER_ICON_SIZE = 14;

/**
 * Where the content starts past the rail (the rail is drawn inside this padding): space-4 plus the
 * rail for dots. Icon markers are 32px across, so the text starts 8px past the ring instead; in code
 * it sits 1px from the ring, which reads as touching.
 */
const CONTENT_INSET = { dot: 18, icon: 26 };

/** The body text width on the sheet. */
const BODY_WIDTH = 260;

/** Per tone: [marker edge, icon color, sample icon]. Neutral markers use the quiet edge, like the rail. */
const TONE = {
  neutral: ['color/edge-quiet', 'color/ink', 'star'],
  info: ['color/info', 'color/info', 'info'],
  positive: ['color/positive', 'color/positive', 'check'],
  caution: ['color/caution', 'color/caution', 'alert-triangle'],
  critical: ['color/critical', 'color/critical', 'alert-circle'],
};

/** The time: label size in the mono font, regular weight. */
const TIME_FONT = { ...font('label', 'body', 'label'), family: 'fontFamily/font-mono' };

/** The outer marker size: the marker plus its border on both sides. */
const outerSize = (marker) => MARKER_SIZES[marker] + RAIL * 2;

/** The item's left padding, so the marker (at x 0) centers on the rail. */
const markerInset = (marker) => outerSize(marker) / 2 - RAIL / 2;

/** The marker: a ring on the surface, or a larger ring holding the icon. */
function markerTree(tone, marker) {
  const [edge, ink, name] = TONE[tone];
  const size = outerSize(marker);

  return {
    type: 'frame',
    name: 'marker',
    width: size,
    height: size,
    radius: size / 2,
    fill: 'color/surface',
    stroke: { color: edge, width: RAIL },
    absolute: true,
    x: 0,
    y: MARKER_TOP[marker],
    children: marker === 'icon' ? [icon(name, ink, MARKER_ICON_SIZE)] : [],
  };
}

/**
 * One item: the rail with the content beside it, and the marker over the rail.
 * @param {string} tone
 * @param {string} marker
 * @param {{ texts?: string[], props?: string[], last?: boolean }} [copy]
 */
function itemTree(tone, marker, copy = {}) {
  const [time, heading, body] = copy.texts ?? ['Mar 3, 2026', 'Order shipped', 'Two parcels left the warehouse.'];
  const [timeProperty, headingProperty, bodyProperty] = copy.props ?? ['Time', 'Heading', 'Body'];

  return {
    type: 'frame',
    name: 'timeline item',
    direction: 'HORIZONTAL',
    crossAlign: 'MIN',
    padding: { left: markerInset(marker) },
    children: [
      {
        type: 'frame',
        name: 'content',
        direction: 'VERTICAL',
        gap: 'dimension/space-1',
        // The gap to the next item is padding here, so the rail runs on unbroken.
        padding: { left: CONTENT_INSET[marker], bottom: copy.last === false ? 'dimension/space-4' : undefined },
        stroke: { color: 'color/edge-quiet', width: RAIL, sides: ['Left'] },
        children: [
          { type: 'text', name: 'time', text: time, textProperty: timeProperty, font: TIME_FONT, fill: 'color/ink-muted' },
          { type: 'text', name: 'heading', text: heading, textProperty: headingProperty, font: font('body', 'label'), fill: 'color/ink' },
          { type: 'text', name: 'body', text: body, textProperty: bodyProperty, font: FONTS.body, fill: 'color/ink', width: BODY_WIDTH },
        ],
      },
      markerTree(tone, marker),
    ],
  };
}

export const timelineItem = {
  name: 'Timeline item',
  tag: 'focsd-timeline-item',
  description: describe({
    tag: 'focsd-timeline-item',
    summary: 'one event in a focsd-timeline: a marker on the rail, the time, a heading and a body.',
    markup:
      '<focsd-timeline-item datetime="2026-03-03" heading="Order shipped" tone="info">Two parcels left the warehouse.</focsd-timeline-item>',
    mapping:
      'Tone → tone attribute (neutral is the default). Marker=icon → the icon attribute or slot="icon". Time → datetime (formatted in code), Heading → heading, Body → the default slot. The rail belongs to focsd-timeline.',
    slug: 'timeline',
  }),
  properties: { Tone: TONES, Marker: MARKERS },
  guide: {
    intro: 'Tone colors the marker. Marker shows a dot or an icon. In mockups, use Tone=neutral and Marker=dot.',
    Tone: {
      neutral: 'Neutral: the default',
      info: 'Info: something to know',
      positive: 'Positive: done',
      caution: 'Caution: needs attention',
      critical: 'Critical: failed',
    },
    Marker: { dot: 'Dot: 12px ring', icon: 'Icon: 28px ring with an icon' },
  },
  variants: grid({ name: 'Tone', values: TONES }, { name: 'Marker', values: MARKERS }, (tone, marker) => itemTree(tone, marker)),
};

/** The events in the Timeline set: tone, time, heading, body. */
const EVENTS = [
  ['neutral', 'Mar 1, 2026', 'Order placed', 'Paid by card.'],
  ['info', 'Mar 3, 2026', 'Order shipped', 'Two parcels left the warehouse.'],
  ['positive', 'Mar 5, 2026', 'Delivered', 'Signed for at the front desk.'],
];

/**
 * The timeline: items on one rail.
 * @param {string} marker
 */
function timelineTree(marker) {
  return {
    type: 'frame',
    name: 'timeline',
    direction: 'VERTICAL',
    children: EVENTS.map(([tone, ...texts], i) =>
      itemTree(tone, marker, {
        texts,
        props: [`Time ${i + 1}`, `Heading ${i + 1}`, `Body ${i + 1}`],
        last: i === EVENTS.length - 1,
      }),
    ),
  };
}

export const timeline = {
  name: 'Timeline',
  tag: 'focsd-timeline',
  description: describe({
    tag: 'focsd-timeline',
    summary: 'a list of events in time order on a vertical rail.',
    markup:
      '<focsd-timeline label="Order history">\n  <focsd-timeline-item datetime="2026-03-01" heading="Order placed">Paid by card.</focsd-timeline-item>\n  <focsd-timeline-item datetime="2026-03-03" heading="Order shipped" tone="info">Two parcels left the warehouse.</focsd-timeline-item>\n</focsd-timeline>',
    mapping:
      'Each event → a focsd-timeline-item child. Marker=icon → each item has an icon attribute. Time, Heading and Body 1 to 3 are the item texts.',
    slug: 'timeline',
  }),
  properties: { Marker: MARKERS },
  guide: {
    intro: 'A rail of events; Time, Heading and Body 1 to 3 are editable text. In mockups, use Marker=dot.',
    Marker: { dot: 'Dot markers', icon: 'Icon markers' },
  },
  variants: MARKERS.map((marker) => ({ props: { Marker: marker }, tree: timelineTree(marker) })),
};
