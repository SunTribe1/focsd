/**
 * focsd-badge as Figma variants. Mirrors packages/components/src/focsd-badge.js with the tone colors
 * from packages/primitives/src/styles/tone.js. Only the label badge; the dot and count indicators sit
 * on another element and are not drawn here.
 */
import { border, describe, font } from './shared.mjs';

const TONES = ['neutral', 'info', 'positive', 'caution', 'critical'];

/** min-block-size: 1.5rem. */
const MIN_HEIGHT = 24;

/** Colors per tone: [tint, edge, ink]. */
const COLORS = {
  neutral: ['color/surface-sunk', 'color/edge-quiet', 'color/ink'],
  info: ['color/info-tint', 'color/info', 'color/info'],
  positive: ['color/positive-tint', 'color/positive', 'color/positive'],
  caution: ['color/caution-tint', 'color/caution', 'color/caution'],
  critical: ['color/critical-tint', 'color/critical', 'color/critical'],
};

/**
 * The layer tree of one tone.
 * @param {string} tone
 */
function tree(tone) {
  const [tint, edge, ink] = COLORS[tone];

  return {
    type: 'frame',
    name: 'badge',
    padX: 'dimension/space-2',
    minHeight: MIN_HEIGHT,
    radius: 'dimension/radius-tag',
    fill: tint,
    stroke: border(edge),
    children: [{ type: 'text', name: 'label', text: 'Badge', textProperty: 'Label', font: font('label'), fill: ink }],
  };
}

export const badge = {
  name: 'Badge',
  tag: 'focsd-badge',
  description: describe({
    tag: 'focsd-badge',
    summary: 'a short status or category label.',
    markup: '<focsd-badge tone="positive">Paid</focsd-badge>',
    mapping: 'Tone → tone attribute (neutral is the default). Label → the text content.',
    slug: 'badge',
  }),
  properties: { Tone: TONES },
  guide: {
    intro:
      'Tone says what kind of status the label is. Pair the color with words. In mockups, use Tone=neutral unless the status needs one.',
    Tone: {
      neutral: 'Neutral: the default',
      info: 'Info: something to know',
      positive: 'Positive: done or healthy',
      caution: 'Caution: needs attention soon',
      critical: 'Critical: failed or blocked',
    },
  },
  variants: TONES.map((tone) => ({ props: { Tone: tone }, tree: tree(tone) })),
};
