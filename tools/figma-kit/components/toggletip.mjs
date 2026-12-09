/**
 * focsd-toggletip as Figma variants. Mirrors packages/components/src/focsd-toggletip.js and the
 * markup in packages/primitives/src/overlays/toggletip-base.js: a round info button that opens a
 * short note on click, on the floating surface from styles/surface.js. The shadow is not drawn.
 */
import { border, describe, FOCUS_RING, FONTS, icon, stateLabels, text } from './shared.mjs';

const STATES = ['default', 'hover', 'focus', 'open'];

/** The button is 1.5rem round; its info icon 1rem. */
const BUTTON = 24;
const ICON_SIZE = 16;

/** A typical note width; the note grows to 20rem at most. */
const NOTE_WIDTH = 240;

/**
 * The info button.
 * @param {string} state
 */
function button(state) {
  const active = state === 'hover' || state === 'open';

  return {
    type: 'frame',
    name: 'button',
    width: BUTTON,
    height: BUTTON,
    radius: BUTTON / 2,
    fill: active ? 'color/surface-sunk' : null,
    rings: state === 'focus' ? FOCUS_RING : [],
    children: [icon('info', active ? 'color/ink' : 'color/ink-muted', ICON_SIZE)],
  };
}

/** The open note, on the floating surface. */
const panel = {
  type: 'frame',
  name: 'panel',
  padX: 'dimension/space-4',
  padY: 'dimension/space-3',
  radius: 'dimension/radius-surface',
  fill: 'color/surface-raised',
  stroke: border('color/edge'),
  children: [
    text('Your workspace ID is shared with support when you ask for help.', {
      name: 'note',
      textProperty: 'Note',
      font: FONTS.small,
      width: NOTE_WIDTH,
    }),
  ],
};

/**
 * The layer tree of one state.
 * @param {string} state
 */
function tree(state) {
  if (state !== 'open') return button(state);

  return {
    type: 'frame',
    name: 'toggletip',
    direction: 'VERTICAL',
    crossAlign: 'CENTER',
    gap: 'dimension/space-2',
    children: [panel, button(state)],
  };
}

export const toggletip = {
  name: 'Toggletip',
  tag: 'focsd-toggletip',
  description: describe({
    tag: 'focsd-toggletip',
    summary: 'an info button that opens a short note on click, tap or Enter.',
    markup:
      '<focsd-toggletip label="About workspace IDs">Your workspace ID is shared with support when you ask for help.</focsd-toggletip>',
    mapping:
      'State → hover, :focus-visible and open (aria-expanded). Note → the default slot; it may hold links. The label attribute names the button. The note opens above; placement moves it.',
    slug: 'toggletip',
  }),
  properties: { State: STATES },
  guide: {
    intro: 'State shows the button closed and open. In mockups, use State=default, or State=open to show the note.',
    State: { ...stateLabels(STATES), open: 'Open: the note is shown' },
  },
  variants: STATES.map((state) => ({ props: { State: state }, tree: tree(state) })),
};
