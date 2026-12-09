/**
 * focsd-floating-panel as Figma variants. Mirrors packages/components/src/focsd-floating-panel.js:
 * the floating surface (packages/primitives/src/styles/surface.js), a header with the title, the
 * move handle and the close button (styles/close.js), and the body.
 */
import { closeButton } from './overlay-parts.mjs';
import { border, describe, FOCUS_RING, font, icon, text } from './shared.mjs';

/** Which header button is hovered or focused: [control, state]. */
const STATES = {
  default: [null, 'default'],
  'move hover': ['move', 'hover'],
  'move focus': ['move', 'focus'],
  'close hover': ['close', 'hover'],
  'close focus': ['close', 'focus'],
};

/** 22rem, the panel's default inline size. */
const PANEL_WIDTH = 352;

/** The move icon is 1.1rem. */
const MOVE_ICON_SIZE = 18;

/**
 * The move handle: a quiet square the height of a control, like the close button.
 * @param {string} state
 */
const moveHandle = (state) => ({
  type: 'frame',
  name: 'move-handle',
  width: 'dimension/control-height',
  height: 'dimension/control-height',
  radius: 'dimension/radius-control',
  fill: state === 'hover' ? 'color/surface-sunk' : null,
  rings: state === 'focus' ? FOCUS_RING : [],
  children: [icon('move', state === 'hover' ? 'color/ink' : 'color/ink-muted', MOVE_ICON_SIZE)],
});

/**
 * The panel, with a header button in the given state.
 * @param {string} value a key of STATES
 */
function tree(value) {
  const [control, state] = STATES[value];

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
        name: 'header',
        direction: 'HORIZONTAL',
        gap: 'dimension/space-1',
        padding: { top: 'dimension/space-1', right: 'dimension/space-1', bottom: 'dimension/space-1', left: 'dimension/space-4' },
        stroke: border('color/edge-quiet', ['Bottom']),
        fillWidth: true,
        children: [
          text('Layers', { name: 'title', textProperty: 'Title', font: font('body', 'label', 'body'), grow: true }),
          moveHandle(control === 'move' ? state : 'default'),
          closeButton(control === 'close' ? state : 'default'),
        ],
      },
      {
        type: 'frame',
        name: 'body',
        direction: 'VERTICAL',
        padX: 'dimension/space-4',
        padY: 'dimension/space-4',
        fillWidth: true,
        children: [
          text('Drag the header or use the move button and arrow keys to place this panel anywhere.', {
            name: 'body text',
            textProperty: 'Body',
            fillWidth: true,
          }),
        ],
      },
    ],
  };
}

export const floatingPanel = {
  name: 'Floating panel',
  tag: 'focsd-floating-panel',
  description: describe({
    tag: 'focsd-floating-panel',
    summary: 'a non-modal panel the person can move around the screen, for tools that stay open while they work.',
    markup: '<focsd-floating-panel label="Layers" open>\n  <p>Panel content</p>\n</focsd-floating-panel>',
    mapping:
      'Title → the label attribute; Body → the default slot. State shows hover and keyboard focus on the move handle or the close button. The shadow is not drawn.',
    slug: 'floating-panel',
  }),
  properties: { State: Object.keys(STATES) },
  guide: {
    intro: 'State shows how the header buttons react. In mockups, use State=default.',
    State: {
      default: 'Default',
      'move hover': 'Hover on the move handle',
      'move focus': 'Focus (keyboard) on the move handle: arrow keys move the panel',
      'close hover': 'Hover on the close button',
      'close focus': 'Focus (keyboard) on the close button',
    },
  },
  variants: Object.keys(STATES).map((value) => ({ props: { State: value }, tree: tree(value) })),
};
