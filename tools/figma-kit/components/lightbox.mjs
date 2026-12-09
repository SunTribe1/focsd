/**
 * focsd-lightbox as Figma variants. Mirrors packages/components/src/focsd-lightbox.js: the
 * thumbnail figures in the page and the viewer dialog with its image, caption, counter and buttons.
 * Images are drawn as placeholders.
 */
import { onScrim, photo } from './overlay-parts.mjs';
import { border, describe, FONTS, text } from './shared.mjs';

const VIEWS = ['thumbnails', 'viewer', 'scrim'];

/** A viewer narrower than its 64rem maximum, so the sheet stays readable. */
const VIEWER_WIDTH = 640;

/** The image area inside it: the viewer less space-4 padding on each side. */
const IMAGE = { width: 606, height: 340 };
const THUMB = { width: 160, height: 112 };

/** The viewer's buttons are 2.75rem squares; their icons match the 20px icon size. */
const BUTTON_SIZE = 44;
const BUTTON_ICON_SIZE = 20;

/** The captions in the thumbnail row. */
const CAPTIONS = [
  ['Harbor at dawn', 'Caption 1'],
  ['Market street', 'Caption 2'],
  ['Old tram', 'Caption 3'],
];

/** One viewer button: a bordered square. */
const viewerButton = (name, iconName) => ({
  type: 'frame',
  name,
  width: BUTTON_SIZE,
  height: BUTTON_SIZE,
  radius: 'dimension/radius-control',
  fill: 'color/surface',
  stroke: border('color/edge'),
  children: [{ type: 'icon', name: iconName, color: 'color/ink', size: BUTTON_ICON_SIZE }],
});

/** The author's thumbnails: linked figures with a muted caption, space-1 apart. */
const thumbnails = {
  type: 'frame',
  name: 'thumbs',
  direction: 'HORIZONTAL',
  crossAlign: 'MIN',
  gap: 'dimension/space-4',
  children: CAPTIONS.map(([caption, textProperty]) => ({
    type: 'frame',
    name: 'figure',
    direction: 'VERTICAL',
    gap: 'dimension/space-1',
    children: [
      photo(THUMB.width, THUMB.height, 24),
      text(caption, { name: 'figcaption', textProperty, font: FONTS.small, fill: 'color/ink-muted' }),
    ],
  })),
};

/** The viewer dialog. Close sits at the end of the controls row (margin-inline-start: auto). */
const viewer = {
  type: 'frame',
  name: 'dialog',
  direction: 'VERTICAL',
  width: VIEWER_WIDTH,
  gap: 'dimension/space-3',
  padX: 'dimension/space-4',
  padY: 'dimension/space-4',
  radius: 'dimension/radius-surface',
  fill: 'color/surface-raised',
  stroke: border('color/edge'),
  children: [
    {
      type: 'frame',
      name: 'figure',
      direction: 'VERTICAL',
      crossAlign: 'CENTER',
      gap: 'dimension/space-2',
      fillWidth: true,
      children: [
        photo(IMAGE.width, IMAGE.height, 48),
        text('Market street', { name: 'caption', textProperty: 'Caption', align: 'CENTER' }),
        text('2 of 3', { name: 'counter', textProperty: 'Counter', font: FONTS.small, fill: 'color/ink-muted' }),
      ],
    },
    {
      type: 'frame',
      name: 'controls',
      direction: 'HORIZONTAL',
      align: 'SPACE_BETWEEN',
      fillWidth: true,
      children: [
        {
          type: 'frame',
          name: 'steps',
          gap: 'dimension/space-3',
          children: [viewerButton('prev', 'chevron-left'), viewerButton('next', 'chevron-right')],
        },
        viewerButton('close', 'x'),
      ],
    },
  ],
};

/** @param {string} view */
function tree(view) {
  if (view === 'thumbnails') return thumbnails;

  return view === 'viewer' ? viewer : onScrim(viewer, { padX: 'dimension/space-6', padY: 'dimension/space-6' });
}

export const lightbox = {
  name: 'Lightbox',
  tag: 'focsd-lightbox',
  description: describe({
    tag: 'focsd-lightbox',
    summary: 'linked thumbnails that open a full-size image viewer with a caption, a counter and previous and next buttons.',
    markup:
      '<focsd-lightbox label="Trip photos">\n  <figure>\n    <a href="market-large.jpg"><img src="market.jpg" alt="Market street at noon" /></a>\n    <figcaption>Market street</figcaption>\n  </figure>\n</focsd-lightbox>',
    mapping:
      "View=thumbnails → the author's figures in the page. View=viewer and scrim → the dialog that opens on a thumbnail click, without and with the ::backdrop. Caption → the figure's figcaption; Counter is generated. The shadow is not drawn.",
    slug: 'lightbox',
  }),
  properties: { View: VIEWS },
  guide: {
    intro: 'View shows the thumbnails in the page or the open viewer. In mockups, use View=thumbnails, and View=scrim for the open state.',
    View: { thumbnails: 'Thumbnails in the page', viewer: 'Viewer only', scrim: 'Viewer on the scrim' },
  },
  variants: VIEWS.map((view) => ({ props: { View: view }, tree: tree(view) })),
};
