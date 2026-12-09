/**
 * focsd-dialog as Figma variants. Mirrors packages/primitives/src/styles/dialog.js and close.js:
 * every value is a variable name from the plan (see plan.mjs). The actions are Button instances.
 */
import { border, describe, FONTS, grid, icon, text } from './shared.mjs';

const CLOSE = ['with', 'without'];
const BACKDROP = ['none', 'scrim'];

/** 32rem, the dialog's inline size. */
const DIALOG_WIDTH = 512;
const CLOSE_ICON_SIZE = 18;

/** The close (×) button: a quiet square the height of a control. */
const closeButton = {
  type: 'frame',
  name: 'close',
  direction: 'HORIZONTAL',
  width: 'dimension/control-height',
  height: 'dimension/control-height',
  radius: 'dimension/radius-control',
  children: [icon('x', 'color/ink-muted', CLOSE_ICON_SIZE)],
};

/** A Button instance in the actions row. */
const action = (variant, label) => ({
  type: 'instance',
  component: 'Button',
  props: { Variant: variant, State: 'default' },
  texts: { Label: label },
});

/**
 * The headline row. The close button sits space-3 from the corner, so the dialog pads the top and
 * end by space-3 and the headline and content add space-3 to reach space-6.
 * @param {boolean} withClose
 */
function header(withClose) {
  return {
    type: 'frame',
    name: 'header',
    direction: 'HORIZONTAL',
    align: 'MIN',
    crossAlign: 'MIN',
    gap: 'dimension/space-2',
    fillWidth: true,
    children: [
      {
        type: 'frame',
        name: 'headline',
        direction: 'VERTICAL',
        padding: { top: 'dimension/space-3', right: withClose ? 0 : 'dimension/space-3', bottom: 'dimension/space-3' },
        grow: true,
        children: [text('Remove Lukas Brandt?', { name: 'title', textProperty: 'Title', font: FONTS.subheading, fillWidth: true })],
      },
      ...(withClose ? [closeButton] : []),
    ],
  };
}

/**
 * The dialog surface.
 * @param {boolean} withClose
 */
function dialogSurface(withClose) {
  return {
    type: 'frame',
    name: 'dialog',
    direction: 'VERTICAL',
    width: DIALOG_WIDTH,
    padding: { top: 'dimension/space-3', right: 'dimension/space-3', bottom: 'dimension/space-6', left: 'dimension/space-6' },
    radius: 'dimension/radius-surface',
    fill: 'color/surface-raised',
    stroke: border('color/edge'),
    children: [
      header(withClose),
      {
        type: 'frame',
        name: 'content',
        direction: 'VERTICAL',
        padding: { right: 'dimension/space-3' },
        fillWidth: true,
        children: [
          text('Lukas loses access to 8 projects immediately. Their files stay in the workspace.', {
            name: 'body',
            textProperty: 'Body',
            fill: 'color/ink-muted',
            fillWidth: true,
          }),
          {
            type: 'frame',
            name: 'actions',
            direction: 'HORIZONTAL',
            align: 'MAX',
            gap: 'dimension/space-3',
            padding: { top: 'dimension/space-5' },
            fillWidth: true,
            children: [action('plain', 'Keep member'), action('critical', 'Remove Lukas')],
          },
        ],
      },
    ],
  };
}

/**
 * The dialog, alone or centered on the scrim.
 * @param {string} close
 * @param {string} backdrop
 */
function tree(close, backdrop) {
  const surface = dialogSurface(close === 'with');

  if (backdrop === 'none') return surface;

  return {
    type: 'frame',
    name: 'backdrop',
    direction: 'VERTICAL',
    crossAlign: 'CENTER',
    padX: 'dimension/space-7',
    padY: 'dimension/space-7',
    fill: 'color/scrim',
    children: [surface],
  };
}

export const dialog = {
  name: 'Dialog',
  tag: 'focsd-dialog',
  description: describe({
    tag: 'focsd-dialog',
    summary: 'a modal dialog for a focused decision. The title asks the question; the body states the consequence.',
    markup:
      '<focsd-dialog headline="Remove Lukas Brandt?">\n  <p>Lukas loses access to 8 projects immediately.</p>\n  <focsd-button slot="actions" data-dialog-close>Keep member</focsd-button>\n  <focsd-button slot="actions" variant="critical" data-dialog-close>Remove Lukas</focsd-button>\n</focsd-dialog>',
    mapping:
      'Title → the headline attribute; Body → the default slot; the buttons → slot="actions". Close=without → the no-close attribute. Backdrop=scrim → the ::backdrop while open (the shadow is not drawn).',
    slug: 'dialog',
  }),
  properties: { Close: CLOSE, Backdrop: BACKDROP },
  guide: {
    intro:
      'Close shows or hides the close (×) button; Backdrop adds the scrim behind it. In mockups, use Close=with and Backdrop=none over your screen, or Backdrop=scrim for a full view.',
    Close: { with: 'With close button: the default', without: 'Without: must be answered with an action' },
    Backdrop: { none: 'Dialog only', scrim: 'On the scrim' },
  },
  variants: grid({ name: 'Close', values: CLOSE }, { name: 'Backdrop', values: BACKDROP }, tree),
};
