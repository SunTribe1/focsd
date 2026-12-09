/**
 * focsd-toggle as Figma variants. Mirrors packages/components/src/focsd-toggle.js: the plain button
 * from packages/primitives/src/styles/button.js, and when pressed a sunk fill, an ink border and the
 * selection bar along the bottom, so color is never the only cue.
 */
import { border, describe, FOCUS_RING, FONTS, frame, grid, stateLabels, text } from './shared.mjs';

const PRESSED = ['off', 'on'];
const STATES = ['default', 'hover', 'focus', 'disabled'];

/**
 * Fill, border and text color. Pressed wins over hover and disabled in code (it comes later in the
 * cascade), so a pressed toggle keeps its fill and border when disabled; only its text mutes.
 * @param {boolean} pressed
 * @param {string} state
 */
function colors(pressed, state) {
  const ink = state === 'disabled' ? 'color/ink-muted' : 'color/ink';

  if (pressed) return ['color/surface-sunk', 'color/ink', ink];

  if (state === 'hover') return ['color/surface-sunk', 'color/edge', ink];

  return ['color/surface', 'color/edge', ink];
}

/**
 * One toggle. The pressed bar is a layer along the bottom (the inset box-shadow in code), so the
 * control stacks the label row over it. Focus replaces the bar with the focus ring.
 * @param {string} pressed
 * @param {string} state
 * @param {{ label?: string, textProperty?: string }} [copy]
 */
export function toggleTree(pressed, state, copy = {}) {
  const on = pressed === 'on';
  const [fill, edge, ink] = colors(on, state);
  const bar = on && state !== 'focus';

  return frame(
    'control',
    {
      direction: 'VERTICAL',
      minHeight: 'dimension/control-height',
      radius: 'dimension/radius-control',
      fill,
      stroke: border(edge),
      // Clip the bar's square ends to the rounded corners; never with focus, so the ring shows.
      clip: bar,
      hatch: state === 'disabled' && !on ? 'color/hatch' : null,
      rings: state === 'focus' ? FOCUS_RING : [],
    },
    [
      frame('row', { direction: 'HORIZONTAL', gap: 'dimension/space-2', padX: 'dimension/space-inline-control', grow: true }, [
        text(copy.label ?? 'Bold', { name: 'label', textProperty: copy.textProperty ?? 'Label', font: FONTS.label, fill: ink }),
      ]),
      ...(bar ? [frame('bar', { height: 'dimension/selection-bar-width', fill: 'color/action', fillWidth: true })] : []),
    ],
  );
}

export const toggle = {
  name: 'Toggle',
  tag: 'focsd-toggle',
  description: describe({
    tag: 'focsd-toggle',
    summary: 'a button that stays pressed until pressed again.',
    markup: '<focsd-toggle pressed>Bold</focsd-toggle>',
    mapping: 'Pressed=on → the pressed attribute (aria-pressed). State → hover, :focus-visible and the disabled attribute.',
    slug: 'toggle',
  }),
  properties: { Pressed: PRESSED, State: STATES },
  guide: {
    intro: 'Pressed shows the setting off or on. State shows how it reacts. In mockups, use State=default.',
    Pressed: { off: 'Not pressed', on: 'Pressed: fill, ink border and bar' },
    State: stateLabels(STATES),
  },
  variants: grid({ name: 'Pressed', values: PRESSED }, { name: 'State', values: STATES }, toggleTree),
};
