/**
 * focsd-bottom-sheet as Figma variants. Mirrors packages/components/src/focsd-bottom-sheet.js: the
 * panel with its drag handle, headline and close button (packages/primitives/src/styles/close.js).
 */
import { closeButton, onScrim } from './overlay-parts.mjs';
import { border, describe, FOCUS_RING, font, grid, text } from './shared.mjs';

const HANDLES = ['default', 'focus'];
const BACKDROP = ['scrim', 'none'];

/** 40rem, the sheet's widest size. */
const SHEET_WIDTH = 640;

/** The default snap point, half the viewport. */
const SHEET_HEIGHT = 340;

/** The stand-in viewport. */
const VIEWPORT = { width: 720, height: 680 };

/** The handle's hit area is 3rem by the 24px target; the grip inside it is 2.5rem by 0.3125rem. */
const HANDLE_WIDTH = 48;
const GRIP = { width: 40, height: 5 };

/**
 * The drag handle, a slider that changes the sheet's height.
 * @param {string} state
 */
const handle = (state) => ({
  type: 'frame',
  name: 'handle',
  width: HANDLE_WIDTH,
  height: 'dimension/target-min',
  radius: 'dimension/radius-control',
  rings: state === 'focus' ? FOCUS_RING : [],
  children: [{ type: 'frame', name: 'grip', ...GRIP, radius: 'dimension/radius-control', fill: 'color/edge' }],
});

/**
 * The header: the handle centered on top, then the headline and the close button.
 * @param {string} state
 */
const header = (state) => ({
  type: 'frame',
  name: 'header',
  direction: 'VERTICAL',
  crossAlign: 'CENTER',
  padding: { top: 'dimension/space-1', right: 'dimension/space-2', bottom: 'dimension/space-2', left: 'dimension/space-4' },
  fillWidth: true,
  children: [
    handle(state),
    {
      type: 'frame',
      name: 'title row',
      direction: 'HORIZONTAL',
      fillWidth: true,
      children: [
        text('Trip details', { name: 'headline', textProperty: 'Title', font: font('heading', 'label', 'heading'), grow: true }),
        closeButton(),
      ],
    },
  ],
});

/** The body: the default slot, space-4 at the sides and bottom. */
const body = {
  type: 'frame',
  name: 'body',
  direction: 'VERTICAL',
  padding: { right: 'dimension/space-4', bottom: 'dimension/space-4', left: 'dimension/space-4' },
  fillWidth: true,
  children: [
    text('Lisbon to Porto, Friday 14 March. Drag the handle up to see every stop.', {
      name: 'body text',
      textProperty: 'Body',
      fillWidth: true,
    }),
  ],
};

/**
 * The sheet panel: a raised surface open at the bottom edge.
 * @param {string} state
 */
function sheet(state) {
  return {
    type: 'frame',
    name: 'panel',
    direction: 'VERTICAL',
    width: SHEET_WIDTH,
    height: SHEET_HEIGHT,
    padding: { bottom: 'dimension/space-2' },
    // Code rounds only the top corners; Figma takes one radius per frame.
    radius: 'dimension/radius-surface',
    fill: 'color/surface-raised',
    stroke: border('color/edge', ['Top', 'Right', 'Left']),
    clip: true,
    children: [header(state), body],
  };
}

/**
 * @param {string} state
 * @param {string} backdrop
 */
function tree(state, backdrop) {
  const panel = sheet(state);

  // Modal sheets sit on the scrim; non-modal ones over the page with none.
  return backdrop === 'scrim' ? onScrim(panel, { ...VIEWPORT, align: 'MAX' }) : panel;
}

export const bottomSheet = {
  name: 'Bottom sheet',
  tag: 'focsd-bottom-sheet',
  description: describe({
    tag: 'focsd-bottom-sheet',
    summary: 'a panel that slides up from the bottom edge, with a handle to resize it between snap points.',
    markup:
      '<focsd-bottom-sheet label="Trip details" snap-points="50%,90%">\n  <p>Lisbon to Porto, Friday 14 March.</p>\n</focsd-bottom-sheet>',
    mapping:
      'Title → the label attribute; Body → the default slot. Backdrop=none → the non-modal attribute (scrim is the modal default). Handle=focus → the handle (a slider) has keyboard focus; arrow keys change the snap point. The shadow is not drawn.',
    slug: 'bottom-sheet',
  }),
  properties: { Handle: HANDLES, Backdrop: BACKDROP },
  guide: {
    intro:
      'Handle shows the resize handle at rest or focused; Backdrop shows a modal or non-modal sheet. In mockups, use Handle=default and Backdrop=scrim.',
    Handle: { default: 'Default', focus: 'Focus (keyboard, on the handle)' },
    Backdrop: { scrim: 'Modal: on the scrim, the default', none: 'Non-modal: the page stays usable' },
  },
  variants: grid({ name: 'Handle', values: HANDLES }, { name: 'Backdrop', values: BACKDROP }, tree),
};
