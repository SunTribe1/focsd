/**
 * focsd-popover as Figma variants. Mirrors packages/components/src/focsd-popover.js: the floating
 * surface from packages/primitives/src/styles/surface.js and the close button from styles/close.js.
 * The trigger is a Button instance.
 */
import { buttonInstance, closeButton } from './overlay-parts.mjs';
import { border, describe, FONTS, grid, text } from './shared.mjs';

const CLOSE = ['off', 'on'];
const VIEWS = ['panel', 'anchored'];

/** A typical panel: wider than the 16rem minimum, narrower than the 28rem maximum. */
const PANEL_WIDTH = 288;

/** The sample content: a title and a short explanation, the default slot in code. */
const content = {
  type: 'frame',
  name: 'content',
  direction: 'VERTICAL',
  gap: 'dimension/space-3',
  grow: true,
  children: [
    text('Shared with 4 people', { name: 'title', textProperty: 'Title', font: FONTS.label, fillWidth: true }),
    text('Anyone with the link can view. Only editors can change the file.', {
      name: 'body',
      textProperty: 'Body',
      font: FONTS.small,
      fill: 'color/ink-muted',
      fillWidth: true,
    }),
  ],
};

/**
 * The panel. The close button sits space-2 from the corner; the content keeps space-4 padding and
 * leaves the button room (control height + space-3 on the end side).
 * @param {boolean} closable
 */
function panel(closable) {
  return {
    type: 'frame',
    name: 'panel',
    direction: 'HORIZONTAL',
    crossAlign: 'MIN',
    width: PANEL_WIDTH,
    gap: 'dimension/space-1',
    padding: closable
      ? { top: 'dimension/space-2', right: 'dimension/space-2', bottom: 'dimension/space-4', left: 'dimension/space-4' }
      : { top: 'dimension/space-4', right: 'dimension/space-4', bottom: 'dimension/space-4', left: 'dimension/space-4' },
    radius: 'dimension/radius-surface',
    fill: 'color/surface-raised',
    stroke: border('color/edge'),
    children: closable ? [{ ...content, padding: { top: 'dimension/space-2' } }, closeButton()] : [content],
  };
}

/**
 * The panel alone, or opened below its trigger (space-2 apart).
 * @param {string} close
 * @param {string} view
 */
function tree(close, view) {
  const surface = panel(close === 'on');

  if (view === 'panel') return surface;

  return {
    type: 'frame',
    name: 'popover',
    direction: 'VERTICAL',
    gap: 'dimension/space-2',
    children: [buttonInstance('plain', 'Share'), surface],
  };
}

export const popover = {
  name: 'Popover',
  tag: 'focsd-popover',
  description: describe({
    tag: 'focsd-popover',
    summary: 'a non-modal panel of extra content opened from a button.',
    markup:
      '<focsd-popover label="Sharing" closable>\n  <focsd-button slot="trigger">Share</focsd-button>\n  <p>Anyone with the link can view.</p>\n</focsd-popover>',
    mapping:
      'Close=on → the closable attribute. View=anchored shows the slot="trigger" button above the panel (it flips above when there is no room). Title and Body are sample content for the default slot. The shadow is not drawn.',
    slug: 'popover',
  }),
  properties: { Close: CLOSE, View: VIEWS },
  guide: {
    intro: 'Close adds a close button; View shows the panel alone or under its trigger. In mockups, use View=anchored.',
    Close: { off: 'No close button: Escape or a click outside closes it', on: 'Closable: with a close button' },
    View: { panel: 'Panel only', anchored: 'Under its trigger' },
  },
  variants: grid({ name: 'Close', values: CLOSE }, { name: 'View', values: VIEWS }, tree),
};
