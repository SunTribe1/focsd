/**
 * focsd-drawer as Figma variants. Mirrors packages/components/src/focsd-drawer.js and the dialog
 * styles it shares (packages/primitives/src/styles/dialog.js, close.js). The actions are Button
 * instances.
 */
import { buttonInstance, closeButton, onScrim } from './overlay-parts.mjs';
import { border, describe, FONTS, grid, text } from './shared.mjs';

const PLACEMENTS = ['end', 'start', 'bottom'];
const BACKDROP = ['none', 'scrim'];

/** 26rem, the drawer's inline size on the start or end edge. */
const SIDE_WIDTH = 416;

/** The stand-in viewport: the drawer is as tall as it. */
const VIEWPORT = { width: 800, height: 520 };

/** The headline row: the title leaves the close button room, as in focsd-dialog. */
const header = {
  type: 'frame',
  name: 'header',
  direction: 'HORIZONTAL',
  crossAlign: 'MIN',
  gap: 'dimension/space-2',
  fillWidth: true,
  children: [
    {
      type: 'frame',
      name: 'headline',
      direction: 'VERTICAL',
      padding: { top: 'dimension/space-3', bottom: 'dimension/space-3' },
      grow: true,
      children: [text('Filters', { name: 'title', textProperty: 'Title', font: FONTS.subheading, fillWidth: true })],
    },
    closeButton(),
  ],
};

/**
 * The body (ink, not muted, in a drawer) and the actions at the end.
 * @param {boolean} side the body grows to push the actions to the bottom edge
 */
function content(side) {
  return {
    type: 'frame',
    name: 'content',
    direction: 'VERTICAL',
    padding: { right: 'dimension/space-3' },
    fillWidth: true,
    grow: side,
    children: [
      {
        type: 'frame',
        name: 'body',
        direction: 'VERTICAL',
        fillWidth: true,
        grow: side,
        children: [
          text('Show projects by status, owner and last update. Filters apply when you press Apply.', {
            name: 'body text',
            textProperty: 'Body',
            fillWidth: true,
          }),
        ],
      },
      {
        type: 'frame',
        name: 'actions',
        direction: 'HORIZONTAL',
        align: 'MAX',
        gap: 'dimension/space-3',
        padding: { top: 'dimension/space-5' },
        fillWidth: true,
        children: [buttonInstance('plain', 'Reset'), buttonInstance('action', 'Apply filters')],
      },
    ],
  };
}

/**
 * The drawer surface. Like the dialog it pads space-3 at the top and end for the close button.
 * @param {string} placement
 */
function drawerSurface(placement) {
  const side = placement !== 'bottom';

  return {
    type: 'frame',
    name: 'drawer',
    direction: 'VERTICAL',
    width: side ? SIDE_WIDTH : VIEWPORT.width,
    height: side ? VIEWPORT.height : undefined,
    padding: { top: 'dimension/space-3', right: 'dimension/space-3', bottom: 'dimension/space-6', left: 'dimension/space-6' },
    // Square on the side edges. The bottom drawer rounds only its top corners in code.
    radius: side ? 0 : 'dimension/radius-surface',
    fill: 'color/surface-raised',
    stroke: border('color/edge'),
    children: [header, content(side)],
  };
}

/**
 * @param {string} placement
 * @param {string} backdrop
 */
function tree(placement, backdrop) {
  const surface = drawerSurface(placement);

  if (backdrop === 'none') return surface;

  if (placement === 'bottom') return onScrim(surface, { ...VIEWPORT, align: 'MAX' });

  return onScrim(surface, { ...VIEWPORT, direction: 'HORIZONTAL', align: placement === 'end' ? 'MAX' : 'MIN', crossAlign: 'MIN' });
}

export const drawer = {
  name: 'Drawer',
  tag: 'focsd-drawer',
  description: describe({
    tag: 'focsd-drawer',
    summary: 'a modal dialog that slides in from an edge, for secondary tasks such as filters or details.',
    markup:
      '<focsd-drawer headline="Filters">\n  <p>Show projects by status, owner and last update.</p>\n  <focsd-button slot="actions">Reset</focsd-button>\n  <focsd-button slot="actions" variant="action">Apply filters</focsd-button>\n</focsd-drawer>',
    mapping:
      'Placement → the placement attribute (end is the default; start and end follow the reading direction). Title → headline; Body → the default slot; the buttons → slot="actions". Backdrop=scrim → the ::backdrop while open. The shadow is not drawn.',
    slug: 'drawer',
  }),
  properties: { Placement: PLACEMENTS, Backdrop: BACKDROP },
  guide: {
    intro: 'Placement picks the edge; Backdrop adds the scrim over the page. In mockups, use Placement=end and Backdrop=scrim.',
    Placement: { end: 'End edge: the default', start: 'Start edge', bottom: 'Bottom edge: full width' },
    Backdrop: { none: 'Drawer only', scrim: 'On the scrim' },
  },
  variants: grid({ name: 'Placement', values: PLACEMENTS }, { name: 'Backdrop', values: BACKDROP }, tree),
};
