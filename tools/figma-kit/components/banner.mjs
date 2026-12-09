/**
 * focsd-banner as Figma variants. Mirrors packages/components/src/focsd-banner.js, the tone icons in
 * packages/primitives/src/display/banner-base.js, the tone colors from styles/tone.js and the close
 * button from styles/close.js.
 */
import { border, describe, FONTS, grid, icon, text } from './shared.mjs';

const TONES = ['neutral', 'info', 'positive', 'caution', 'critical'];
const KINDS = ['message', 'closable', 'action'];

/** A typical page width; the banner spans its container in code. */
const WIDTH = 720;

/** The tone icon is 1.25rem; the close icon 1.125rem. */
const ICON_SIZE = 20;
const CLOSE_ICON_SIZE = 18;

/** Per tone: [tint, edge, icon color, icon] (TONE_ICON in banner-base.js). */
const TONE = {
  neutral: ['color/surface-sunk', 'color/edge-quiet', 'color/ink', 'info'],
  info: ['color/info-tint', 'color/info', 'color/info', 'info'],
  positive: ['color/positive-tint', 'color/positive', 'color/positive', 'check'],
  caution: ['color/caution-tint', 'color/caution', 'color/caution', 'alert-triangle'],
  critical: ['color/critical-tint', 'color/critical', 'color/critical', 'alert-circle'],
};

/** The quiet close button, the control height square. */
const closeButton = {
  type: 'frame',
  name: 'close',
  width: 'dimension/control-height',
  height: 'dimension/control-height',
  radius: 'dimension/radius-control',
  children: [icon('x', 'color/ink-muted', CLOSE_ICON_SIZE)],
};

/** The headline, the message and (for Kind=action) the actions slot, on one row. */
function content(kind) {
  return {
    type: 'frame',
    name: 'content',
    crossAlign: 'CENTER',
    gap: 'dimension/space-3',
    padY: 'dimension/space-1',
    grow: true,
    children: [
      text('Scheduled maintenance', { name: 'headline', textProperty: 'Title', font: FONTS.label }),
      text('The service is read-only on Sunday from 2 to 4 a.m.', { name: 'body', textProperty: 'Body', font: FONTS.small, grow: true }),
      ...(kind === 'action'
        ? [{ type: 'instance', component: 'Button', props: { Variant: 'plain', State: 'default' }, texts: { Label: 'Details' } }]
        : []),
    ],
  };
}

/**
 * The layer tree of one variant.
 * @param {string} tone
 * @param {string} kind
 */
function tree(tone, kind) {
  const [tint, edge, ink, name] = TONE[tone];

  return {
    type: 'frame',
    name: 'banner',
    crossAlign: 'MIN',
    width: WIDTH,
    gap: 'dimension/space-3',
    padX: 'dimension/space-4',
    padY: 'dimension/space-3',
    fill: tint,
    stroke: border(edge, ['Top', 'Bottom']),
    children: [
      { type: 'frame', name: 'icon', padding: { top: 'dimension/space-1' }, children: [icon(name, ink, ICON_SIZE)] },
      content(kind),
      ...(kind === 'message' ? [] : [closeButton]),
    ],
  };
}

export const banner = {
  name: 'Banner',
  tag: 'focsd-banner',
  description: describe({
    tag: 'focsd-banner',
    summary: 'a full-width message across the top of a page or a section.',
    markup:
      '<focsd-banner tone="caution" headline="Scheduled maintenance" closable>\n  The service is read-only on Sunday from 2 to 4 a.m.\n  <focsd-button slot="actions">Details</focsd-button>\n</focsd-banner>',
    mapping:
      'Tone → tone attribute (neutral is the default; it sets the icon too). Title → headline attribute. Body → the default slot. Kind=closable → closable attribute; Kind=action adds a button in slot="actions" too.',
    slug: 'banner',
  }),
  properties: { Tone: TONES, Kind: KINDS },
  guide: {
    intro: 'Tone says what kind of message it is. Kind adds a close button or an action. In mockups, stretch it to the page width.',
    Tone: {
      neutral: 'Neutral: the default',
      info: 'Info: something to know',
      positive: 'Positive: it worked',
      caution: 'Caution: check before going on',
      critical: 'Critical: it failed or is blocked',
    },
    Kind: { message: 'Message only', closable: 'Closable: the person can dismiss it', action: 'With an action and a close button' },
  },
  variants: grid({ name: 'Tone', values: TONES }, { name: 'Kind', values: KINDS }, tree),
};
