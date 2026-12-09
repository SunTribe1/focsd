/**
 * focsd-empty-state as Figma variants. Mirrors packages/components/src/focsd-empty-state.js and the
 * markup in packages/primitives/src/data/empty-state-base.js: an icon, a heading, a short body and
 * actions, in a dashed box.
 */
import { border, describe, FONTS, grid, icon, text } from './shared.mjs';

const ICONS = ['on', 'off'];
const ACTIONS = ['on', 'off'];

/** A typical width; the empty state fills its container in code. */
const WIDTH = 480;

/** The content width: WIDTH less the space-6 padding on each side. */
const CONTENT_WIDTH = WIDTH - 64;

/** The icon is 2rem. */
const ICON_SIZE = 32;

/** The actions slot: a main action and a second one. */
const actions = {
  type: 'frame',
  name: 'actions',
  gap: 'dimension/space-2',
  children: [
    { type: 'instance', component: 'Button', props: { Variant: 'action', State: 'default' }, texts: { Label: 'New project' } },
    { type: 'instance', component: 'Button', props: { Variant: 'plain', State: 'default' }, texts: { Label: 'Import' } },
  ],
};

/**
 * The layer tree of one variant.
 * @param {string} withIcon
 * @param {string} withActions
 */
function tree(withIcon, withActions) {
  return {
    type: 'frame',
    name: 'empty state',
    direction: 'VERTICAL',
    width: WIDTH,
    gap: 'dimension/space-3',
    padX: 'dimension/space-6',
    padY: 'dimension/space-6',
    radius: 'dimension/radius-surface',
    // Dashed in code; Figma strokes here are solid.
    stroke: border('color/edge'),
    children: [
      ...(withIcon === 'on' ? [icon('inbox', 'color/ink-muted', ICON_SIZE)] : []),
      text('No projects yet', { name: 'headline', textProperty: 'Title', font: FONTS.subheading, width: CONTENT_WIDTH }),
      text('Projects you create or import show up here.', {
        name: 'body',
        textProperty: 'Body',
        font: FONTS.body,
        fill: 'color/ink-muted',
        width: CONTENT_WIDTH,
      }),
      ...(withActions === 'on' ? [actions] : []),
    ],
  };
}

export const emptyState = {
  name: 'Empty state',
  tag: 'focsd-empty-state',
  description: describe({
    tag: 'focsd-empty-state',
    summary: 'what to show where content would be, with a way to add some.',
    markup:
      '<focsd-empty-state icon="inbox" headline="No projects yet">\n  <p>Projects you create or import show up here.</p>\n  <focsd-button slot="actions" variant="action">New project</focsd-button>\n</focsd-empty-state>',
    mapping:
      'Icon=on → icon attribute (or slot="icon"). Title → headline attribute. Body → the default slot. Actions=on → buttons in slot="actions". The border is dashed in code.',
    slug: 'empty-state',
  }),
  properties: { Icon: ICONS, Actions: ACTIONS },
  guide: {
    intro:
      'Icon adds a picture above the heading. Actions adds buttons to fix the emptiness. In mockups, use Actions=on when the person can add content.',
    Icon: { on: 'With an icon', off: 'No icon' },
    Actions: { on: 'With actions', off: 'Text only' },
  },
  variants: grid({ name: 'Icon', values: ICONS }, { name: 'Actions', values: ACTIONS }, tree),
};
