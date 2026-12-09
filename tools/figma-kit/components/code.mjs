/**
 * focsd-code as Figma variants. Mirrors packages/components/src/focsd-code.js and
 * packages/primitives/src/data/code-base.js: a header with the label and the copy button
 * (focsd-copy-button.js), then the scrollable code viewport in the mono font.
 */
import { border, describe, font, icon, stateLabels } from './shared.mjs';

const STATES = ['default', 'hover', 'focus'];

/** A typical width; the block fills its container in code. */
const WIDTH = 400;

/** The copy icon is 1.1rem. */
const COPY_ICON_SIZE = 18;

/** The viewport's 1px outer ring when focused; the rest of space-4 (16px) pads the code inside it. */
const RING_WIDTH = 1;
const CODE_PADDING = 15;

/** The code: 0.875rem mono. Code sets line-height 1.6; the nearest scale value is body's 1.55. */
const MONO = { family: 'fontFamily/font-mono', size: 14, weight: 'number/text-body-weight', lineHeight: 'number/text-body-line-height' };

/** The header: the label, then the quiet copy button (its hover fill is the surface). */
function header(state) {
  return {
    type: 'frame',
    name: 'header',
    direction: 'HORIZONTAL',
    gap: 'dimension/space-2',
    padding: { top: 'dimension/space-1', right: 'dimension/space-1', bottom: 'dimension/space-1', left: 'dimension/space-3' },
    stroke: border('color/edge-quiet', ['Bottom']),
    fillWidth: true,
    children: [
      { type: 'text', name: 'label', text: 'Install', textProperty: 'Label', font: font('label'), fill: 'color/ink', grow: true },
      {
        type: 'frame',
        name: 'copy',
        width: 'dimension/control-height',
        height: 'dimension/control-height',
        radius: 'dimension/radius-control',
        fill: state === 'hover' ? 'color/surface' : null,
        children: [icon('copy', 'color/ink', COPY_ICON_SIZE)],
      },
    ],
  };
}

/**
 * The viewport. Focus draws the inset ring: 1px focus-outer outside, 1px focus-inner inside it.
 * @param {string} state
 */
function viewport(state) {
  const focus = state === 'focus';

  return {
    type: 'frame',
    name: 'viewport',
    direction: 'VERTICAL',
    padX: RING_WIDTH,
    padY: RING_WIDTH,
    stroke: focus ? { color: 'color/focus-outer', width: RING_WIDTH } : null,
    fillWidth: true,
    children: [
      {
        type: 'frame',
        name: 'code',
        direction: 'VERTICAL',
        padX: CODE_PADDING,
        padY: CODE_PADDING,
        stroke: focus ? { color: 'color/focus-inner', width: RING_WIDTH } : null,
        fillWidth: true,
        children: [
          {
            type: 'text',
            name: 'code',
            text: "pnpm add @focsd-dev/components\nimport '@focsd-dev/components/focsd-code.js';",
            textProperty: 'Code',
            font: MONO,
            fill: 'color/ink',
          },
        ],
      },
    ],
  };
}

/**
 * The layer tree of one state.
 * @param {string} state
 */
function tree(state) {
  return {
    type: 'frame',
    name: 'code',
    direction: 'VERTICAL',
    width: WIDTH,
    radius: 'dimension/radius-surface',
    fill: 'color/surface-sunk',
    stroke: border('color/edge-quiet'),
    clip: true,
    children: [header(state), viewport(state)],
  };
}

export const code = {
  name: 'Code',
  tag: 'focsd-code',
  description: describe({
    tag: 'focsd-code',
    summary: 'a labeled block of code with a copy button; the code scrolls and takes keyboard focus.',
    markup: '<focsd-code label="Install" language="sh">pnpm add @focsd-dev/components</focsd-code>',
    mapping:
      'Label → label attribute. Code → the text content. State=hover → the copy button under the pointer; State=focus → the code viewport focused from the keyboard.',
    slug: 'code',
  }),
  properties: { State: STATES },
  guide: {
    intro: 'State shows how the block reacts. Label and Code are editable text. In mockups, use State=default.',
    State: { ...stateLabels(STATES), hover: 'Hover on the copy button', focus: 'Focus (keyboard, on the code)' },
  },
  variants: STATES.map((state) => ({ props: { State: state }, tree: tree(state) })),
};
