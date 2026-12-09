/**
 * focsd-alert as Figma variants. Mirrors packages/components/src/focsd-alert.js with the tone colors
 * from packages/primitives/src/styles/tone.js and the close button from styles/close.js.
 */
import { border, describe, FONTS, grid, icon } from './shared.mjs';

const TONES = ['neutral', 'info', 'positive', 'caution', 'critical'];
const CLOSE = ['off', 'on'];

/** A typical alert width; the alert fills its container in code. */
const WIDTH = 400;

/** The text width: WIDTH less padding, the 20px icon, the gaps and (when closable) the close button. */
const TEXT_WIDTH = { off: 336, on: 292 };

/** The tone icon is 1.25rem; the close icon 1.125rem. */
const ICON_SIZE = 20;
const CLOSE_ICON_SIZE = 18;

/** Per tone: [tint, edge, icon color, default icon] (TONE_ICON in alert-base.js). */
const TONE = {
  neutral: ['color/surface-sunk', 'color/edge-quiet', 'color/ink', 'info'],
  info: ['color/info-tint', 'color/info', 'color/info', 'info'],
  positive: ['color/positive-tint', 'color/positive', 'color/positive', 'check'],
  caution: ['color/caution-tint', 'color/caution', 'color/caution', 'alert-triangle'],
  critical: ['color/critical-tint', 'color/critical', 'color/critical', 'alert-circle'],
};

/** The headline and body. */
function content(close) {
  const width = TEXT_WIDTH[close];

  return {
    type: 'frame',
    name: 'content',
    direction: 'VERTICAL',
    children: [
      { type: 'text', name: 'headline', text: 'Changes saved', textProperty: 'Title', font: FONTS.label, fill: 'color/ink', width },
      {
        type: 'text',
        name: 'body',
        text: 'Your profile is up to date.',
        textProperty: 'Body',
        font: FONTS.small,
        fill: 'color/ink',
        width,
      },
    ],
  };
}

/** The quiet close button, the control height square. */
const closeButton = {
  type: 'frame',
  name: 'close',
  width: 'dimension/control-height',
  height: 'dimension/control-height',
  radius: 'dimension/radius-control',
  children: [icon('x', 'color/ink-muted', CLOSE_ICON_SIZE)],
};

/**
 * The layer tree of one variant.
 * @param {string} tone
 * @param {string} close
 */
function tree(tone, close) {
  const [tint, edge, ink, name] = TONE[tone];
  const closable = close === 'on';

  return {
    type: 'frame',
    name: 'alert',
    crossAlign: 'MIN',
    width: WIDTH,
    gap: 'dimension/space-3',
    padding: {
      top: closable ? 'dimension/space-3' : 'dimension/space-4',
      right: closable ? 'dimension/space-3' : 'dimension/space-4',
      bottom: closable ? 'dimension/space-3' : 'dimension/space-4',
      left: 'dimension/space-4',
    },
    radius: 'dimension/radius-surface',
    fill: tint,
    stroke: border(edge),
    children: [
      { type: 'frame', name: 'icon', padding: closable ? { top: 'dimension/space-1' } : {}, children: [icon(name, ink, ICON_SIZE)] },
      content(close),
      ...(closable ? [closeButton] : []),
    ],
  };
}

export const alert = {
  name: 'Alert',
  tag: 'focsd-alert',
  description: describe({
    tag: 'focsd-alert',
    summary: 'an inline message with a tone icon, an optional headline and a close button.',
    markup: '<focsd-alert tone="positive" headline="Changes saved">Your profile is up to date.</focsd-alert>',
    mapping:
      'Tone → tone attribute (neutral is the default; it sets the icon too). Title → headline attribute. Body → the default slot. Close=on → closable attribute.',
    slug: 'alert',
  }),
  properties: { Tone: TONES, Close: CLOSE },
  guide: {
    intro: 'Tone says what kind of message it is. Close adds a dismiss button. In mockups, pick the tone that fits the message.',
    Tone: {
      neutral: 'Neutral: the default',
      info: 'Info: something to know',
      positive: 'Positive: it worked',
      caution: 'Caution: check before going on',
      critical: 'Critical: it failed or is blocked',
    },
    Close: { off: 'No close button', on: 'Closable: the person can dismiss it' },
  },
  variants: grid({ name: 'Tone', values: TONES }, { name: 'Close', values: CLOSE }, tree),
};
