/**
 * focsd-alert-dialog as Figma variants. Mirrors packages/components/src/focsd-alert-dialog.js and
 * the dialog styles it shares (packages/primitives/src/styles/dialog.js): no close button, a 4px
 * critical top edge and ink body text. The actions are Button instances.
 */
import { buttonInstance, onScrim } from './overlay-parts.mjs';
import { border, describe, FONTS, grid, text } from './shared.mjs';

const FOCUS = ['none', 'cancel'];
const BACKDROP = ['none', 'scrim'];

/** 32rem, the dialog's inline size. */
const DIALOG_WIDTH = 512;

/** The top edge is four border widths. */
const TOP_EDGE = 4;

/**
 * The dialog: a critical bar on top, then the headline, body and actions with space-6 padding.
 * @param {string} focus
 */
function dialogSurface(focus) {
  return {
    type: 'frame',
    name: 'alert dialog',
    direction: 'VERTICAL',
    width: DIALOG_WIDTH,
    radius: 'dimension/radius-surface',
    fill: 'color/surface-raised',
    stroke: border('color/edge', ['Right', 'Bottom', 'Left']),
    clip: true,
    children: [
      { type: 'frame', name: 'top edge', height: TOP_EDGE, fill: 'color/critical', fillWidth: true },
      {
        type: 'frame',
        name: 'content',
        direction: 'VERTICAL',
        gap: 'dimension/space-3',
        padding: { top: 'dimension/space-6', right: 'dimension/space-6', bottom: 'dimension/space-6', left: 'dimension/space-6' },
        fillWidth: true,
        children: [
          text('Delete the Northwind workspace?', { name: 'headline', textProperty: 'Title', font: FONTS.subheading, fillWidth: true }),
          text('All 24 projects and their files are deleted for everyone. This cannot be undone.', {
            name: 'body',
            textProperty: 'Body',
            fillWidth: true,
          }),
          {
            type: 'frame',
            name: 'actions',
            direction: 'HORIZONTAL',
            align: 'MAX',
            gap: 'dimension/space-3',
            padding: { top: 'dimension/space-3' },
            fillWidth: true,
            children: [
              buttonInstance('plain', 'Keep workspace', focus === 'cancel' ? 'focus' : 'default'),
              buttonInstance('critical', 'Delete workspace'),
            ],
          },
        ],
      },
    ],
  };
}

/**
 * @param {string} focus
 * @param {string} backdrop
 */
function tree(focus, backdrop) {
  const surface = dialogSurface(focus);

  return backdrop === 'scrim' ? onScrim(surface, { padX: 'dimension/space-7', padY: 'dimension/space-7' }) : surface;
}

export const alertDialog = {
  name: 'Alert dialog',
  tag: 'focsd-alert-dialog',
  description: describe({
    tag: 'focsd-alert-dialog',
    summary: 'a modal that interrupts to confirm a destructive or urgent action. It has no close button; one of the actions answers it.',
    markup:
      '<focsd-alert-dialog headline="Delete the Northwind workspace?">\n  <p>All 24 projects are deleted for everyone.</p>\n  <focsd-button slot="actions" data-autofocus data-dialog-close>Keep workspace</focsd-button>\n  <focsd-button slot="actions" variant="critical">Delete workspace</focsd-button>\n</focsd-alert-dialog>',
    mapping:
      'Title → headline; Body → the default slot; the buttons → slot="actions". Focus=cancel → data-autofocus on the least destructive action, where focus lands on open. Backdrop=scrim → the ::backdrop while open. The shadow is not drawn.',
    slug: 'alert-dialog',
  }),
  properties: { Focus: FOCUS, Backdrop: BACKDROP },
  guide: {
    intro: 'Focus shows where keyboard focus lands on open; Backdrop adds the scrim. In mockups, use Focus=none and Backdrop=scrim.',
    Focus: { none: 'No focus ring shown', cancel: 'Focus on the safe action (keyboard)' },
    Backdrop: { none: 'Dialog only', scrim: 'On the scrim' },
  },
  variants: grid({ name: 'Focus', values: FOCUS }, { name: 'Backdrop', values: BACKDROP }, tree),
};
