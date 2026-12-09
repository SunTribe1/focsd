/**
 * One toast from focsd-toaster as Figma variants. Mirrors packages/components/src/focsd-toaster.js
 * and the toast markup in packages/primitives/src/overlays/toaster-base.js. The toaster itself is a
 * fixed corner stack that shows toasts from show(); it has no look of its own, so only a toast is
 * drawn. The shadow and the enter motion are not drawn.
 */
import { border, describe, FONTS, grid, icon, text } from './shared.mjs';

const TONES = ['neutral', 'positive', 'caution', 'critical'];
const ACTIONS = ['off', 'on'];

/** Between the 18rem minimum and the 26rem maximum. */
const WIDTH = 360;

/** The inline-start border is 4 × the border width; the others are 1px. */
const BAR_WIDTH = 4;

/** 1px border + space-2 + a 36px control + space-2 + 1px border. */
const HEIGHT = 54;

/** The bar plus space-4 inline-start padding. */
const PAD_START = BAR_WIDTH + 16;
const DISMISS_ICON_SIZE = 16;

/** The inline-start bar color per tone; neutral keeps the edge color. */
const BAR = { neutral: 'color/edge', positive: 'color/positive', caution: 'color/caution', critical: 'color/critical' };

/** The quiet dismiss button, the control height square. */
const dismiss = {
  type: 'frame',
  name: 'dismiss',
  width: 'dimension/control-height',
  height: 'dimension/control-height',
  radius: 'dimension/radius-control',
  children: [icon('x', 'color/ink', DISMISS_ICON_SIZE)],
};

/** The action: an underlined route-colored text button. */
const action = {
  type: 'frame',
  name: 'action',
  padX: 'dimension/space-2',
  minHeight: 'dimension/control-height',
  radius: 'dimension/radius-control',
  children: [text('Undo', { name: 'label', textProperty: 'Action', font: FONTS.label, fill: 'color/route', underline: true })],
};

/**
 * The layer tree of one variant.
 * @param {string} tone
 * @param {string} withAction
 */
function tree(tone, withAction) {
  return {
    type: 'frame',
    name: 'toast',
    width: WIDTH,
    height: HEIGHT,
    gap: 'dimension/space-3',
    padding: { left: PAD_START, right: 'dimension/space-2' },
    radius: 'dimension/radius-surface',
    fill: 'color/surface-raised',
    // The inline-start side is the 4px bar below, clipped to the corner radius.
    stroke: border('color/edge', ['Top', 'Right', 'Bottom']),
    clip: true,
    children: [
      { type: 'frame', name: 'tone bar', width: BAR_WIDTH, height: HEIGHT, fill: BAR[tone], absolute: true, x: 0, y: 0 },
      text('Message archived', { name: 'message', textProperty: 'Message', font: FONTS.small, grow: true }),
      ...(withAction === 'on' ? [action] : []),
      dismiss,
    ],
  };
}

export const toast = {
  name: 'Toast',
  tag: 'focsd-toaster',
  description: describe({
    tag: 'focsd-toaster',
    summary: 'short messages that appear in a corner of the screen and go away on their own.',
    markup:
      "<focsd-toaster></focsd-toaster>\n<script>document.querySelector('focsd-toaster').show({ message: 'Message archived', tone: 'positive', action: { label: 'Undo', onClick: undo } });</script>",
    mapping:
      'One toast from show(). Tone → the tone option (neutral is the default). Message → message. Action=on → the action option; Action → its label. Toasts stack at the bottom inline-end corner.',
    slug: 'toaster',
  }),
  properties: { Tone: TONES, Action: ACTIONS },
  guide: {
    intro:
      'Tone colors the bar at the start. Action adds one quick action, such as Undo. In mockups, place toasts in the bottom right corner.',
    Tone: {
      neutral: 'Neutral: the default',
      positive: 'Positive: it worked',
      caution: 'Caution: check this',
      critical: 'Critical: it failed',
    },
    Action: { off: 'Message only', on: 'With an action' },
  },
  variants: grid({ name: 'Tone', values: TONES }, { name: 'Action', values: ACTIONS }, tree),
};
