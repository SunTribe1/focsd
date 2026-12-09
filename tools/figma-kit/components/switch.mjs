/**
 * focsd-switch as Figma variants. Mirrors packages/components/src/focsd-switch.js with
 * field-layout.js: a rectangular track and thumb, the label, the visible On/Off state, then messages.
 */
import { messages } from './field-parts.mjs';
import { describe, FOCUS_RING, frame, grid, stateLabels, text } from './shared.mjs';

const CHECKED = ['off', 'on'];
const STATES = ['default', 'focus', 'disabled', 'invalid'];

/** The track's 2px border plus the 2px inset around the thumb. */
const TRACK_INSET = 4;
const TRACK_BORDER = 2;
const THUMB_RADIUS = 3;

/** Disabled dims the track only (the label and state text keep their color in code). */
const DISABLED_OPACITY = 0.6;

const STATE_FONT = {
  family: 'fontFamily/font-mono',
  size: 'dimension/text-label-size',
  weight: 'number/text-label-weight',
  lineHeight: 'number/text-label-line-height',
};

/**
 * The track: the thumb sits at the start when off and slides to the end when on.
 * @param {boolean} on
 * @param {string} state
 */
function track(on, state) {
  const accent = on ? 'color/action' : 'color/edge';
  const size = { width: 'dimension/control-indicator', height: 'dimension/control-indicator' };
  const thumb = frame('thumb', { ...size, radius: THUMB_RADIUS, fill: on ? 'color/on-action' : 'color/ink-muted' });
  const gap = frame('travel', size);

  return frame(
    'control',
    {
      direction: 'HORIZONTAL',
      padX: TRACK_INSET,
      padY: TRACK_INSET,
      radius: 'dimension/radius-control',
      fill: on ? 'color/action' : 'color/surface-sunk',
      stroke: { color: state === 'invalid' ? 'color/critical' : accent, width: TRACK_BORDER },
      rings: state === 'focus' ? FOCUS_RING : [],
      opacity: state === 'disabled' ? DISABLED_OPACITY : 1,
    },
    on ? [gap, thumb] : [thumb, gap],
  );
}

/**
 * The layer tree of one variant.
 * @param {string} checked
 * @param {string} state
 */
const tree = (checked, state) =>
  frame('switch', { direction: 'VERTICAL', gap: 'dimension/space-1' }, [
    frame('row', { direction: 'HORIZONTAL', gap: 'dimension/space-3', minHeight: 'dimension/control-height' }, [
      track(checked === 'on', state),
      text('Label', { name: 'label', textProperty: 'Label' }),
      text(checked === 'on' ? 'On' : 'Off', { name: 'state', font: STATE_FONT, fill: 'color/ink-muted' }),
    ]),
    ...messages(state, false),
  ]);

export const switchControl = {
  name: 'Switch',
  tag: 'focsd-switch',
  description: describe({
    tag: 'focsd-switch',
    summary: 'turns a setting on or off right away, with the state shown in words.',
    markup: '<focsd-switch hint="Applies to new messages.">Email alerts</focsd-switch>',
    mapping:
      'Label → the text content. Hint → hint attribute. Checked=on → the checked attribute (On/Off is drawn by the component). State → :focus-visible, the disabled attribute, and invalid → the error attribute (Error is its text).',
    slug: 'switch',
  }),
  properties: { Checked: CHECKED, State: STATES },
  guide: {
    intro: 'Checked shows the setting off or on. State shows how it reacts. In mockups, use State=default.',
    Checked: {
      off: 'Off',
      on: 'On',
    },
    State: stateLabels(STATES),
  },
  variants: grid({ name: 'Checked', values: CHECKED }, { name: 'State', values: STATES }, tree),
};
