/**
 * focsd-toolbar as Figma variants. Mirrors packages/components/src/focsd-toolbar.js (roving focus in
 * packages/primitives/src/nav/toolbar-base.js): a bordered strip of controls that arrow keys move
 * between. The controls are sample content: quiet icon buttons styled as in
 * packages/primitives/src/styles/button.js, drawn here so each can show its own icon.
 */
import { border, describe, FOCUS_RING, grid } from './shared.mjs';

const ORIENTATIONS = ['horizontal', 'vertical'];
const FOCUSES = ['none', 'first'];

/** The icon is 1.25rem, the control's font size. */
const ICON_SIZE = 20;

/** The sample controls' icons. */
const ICONS = ['plus', 'edit', 'copy', 'trash', 'more'];

/**
 * A quiet icon button.
 * @param {string} iconName
 * @param {boolean} focused
 */
const control = (iconName, focused) => ({
  type: 'frame',
  name: `control ${iconName}`,
  width: 'dimension/control-height',
  height: 'dimension/control-height',
  radius: 'dimension/radius-control',
  rings: focused ? FOCUS_RING : [],
  children: [{ type: 'icon', name: iconName, color: 'color/ink', size: ICON_SIZE }],
});

/**
 * The toolbar in an orientation, with focus on its first control or nowhere.
 * @param {string} orientation
 * @param {string} focus
 */
function tree(orientation, focus) {
  return {
    type: 'frame',
    name: 'toolbar',
    direction: orientation === 'vertical' ? 'VERTICAL' : 'HORIZONTAL',
    gap: 'dimension/space-1',
    padX: 'dimension/space-1',
    padY: 'dimension/space-1',
    radius: 'dimension/radius-control',
    fill: 'color/surface',
    stroke: border('color/edge-quiet'),
    children: ICONS.map((iconName, i) => control(iconName, focus === 'first' && i === 0)),
  };
}

export const toolbar = {
  name: 'Toolbar',
  tag: 'focsd-toolbar',
  description: describe({
    tag: 'focsd-toolbar',
    summary: 'a group of controls that is one tab stop; arrow keys move between them.',
    markup:
      '<focsd-toolbar label="Formatting">\n  <focsd-icon-button variant="quiet" icon="plus" label="Add"></focsd-icon-button>\n  <focsd-icon-button variant="quiet" icon="edit" label="Edit"></focsd-icon-button>\n</focsd-toolbar>',
    mapping:
      'Orientation → orientation attribute (horizontal is the default). Focus=first → the first control has keyboard focus. The controls are any focusable elements; here, quiet icon buttons.',
    slug: 'toolbar',
  }),
  properties: { Orientation: ORIENTATIONS, Focus: FOCUSES },
  guide: {
    intro:
      'Orientation sets the direction; Focus shows the single tab stop. Swap the icon layers, or place Icon button or Button instances. In mockups, use Orientation=horizontal and Focus=none.',
    Orientation: { horizontal: 'Horizontal: left and right arrows move', vertical: 'Vertical: up and down arrows move' },
    Focus: { none: 'At rest', first: 'Focus (keyboard) on the first control' },
  },
  variants: grid({ name: 'Orientation', values: ORIENTATIONS }, { name: 'Focus', values: FOCUSES }, tree),
};
