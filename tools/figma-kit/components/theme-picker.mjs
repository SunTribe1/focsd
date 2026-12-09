/**
 * focsd-theme-picker as Figma variants. Mirrors packages/components/src/focsd-theme-picker.js: the
 * theme presets as a grid of radio cards, each with a swatch of its action, route and surface
 * colors, its name, and a check mark when chosen. Three of the five presets are drawn.
 */
import { border, describe, font, FOCUS_RING, FONTS, frame, grid, icon, text } from './shared.mjs';

const SELECTED = ['first', 'second'];
const STATES = ['default', 'focus'];

/** A card at the grid's 10rem minimum column width. */
const CARD_WIDTH = 160;

/** The swatch strip: 1.5rem tall. */
const SWATCH_HEIGHT = 24;
const CHECK_ICON = 16;

/** A chosen card: the edge turns ink and an inset 1px ink shadow doubles it to 2px. */
const CHECKED_BORDER = 2;

/**
 * The presets drawn: name and swatch colors (action, route, surface). Only the default preset's
 * colors are in the kit's variables; the other presets use accent colors as stand-ins.
 */
const PRESETS = [
  ['Wayfinding (default)', ['color/action', 'color/route', 'color/surface']],
  ['Harbor', ['color/accent-1', 'color/accent-2', 'color/surface']],
  ['Signal', ['color/accent-3', 'color/accent-4', 'color/surface']],
];

const CHECKED_NAME = font('small', 'label');

/**
 * One preset card.
 * @param {string} name
 * @param {string[]} colors
 * @param {boolean} checked
 * @param {boolean} focused
 */
const card = (name, colors, checked, focused) =>
  frame(
    'option',
    {
      direction: 'VERTICAL',
      gap: 'dimension/space-2',
      padX: 'dimension/space-3',
      padY: 'dimension/space-3',
      width: CARD_WIDTH,
      radius: 'dimension/radius-surface',
      fill: 'color/surface',
      stroke: checked ? { color: 'color/ink', width: CHECKED_BORDER } : border('color/edge'),
      rings: focused ? FOCUS_RING : [],
    },
    [
      frame(
        'swatch',
        {
          direction: 'HORIZONTAL',
          height: SWATCH_HEIGHT,
          radius: 'dimension/radius-control',
          stroke: border('color/edge'),
          clip: true,
          fillWidth: true,
        },
        colors.map((fill) => frame('chip', { height: SWATCH_HEIGHT, fill, grow: true })),
      ),
      frame('name row', { direction: 'HORIZONTAL', gap: 'dimension/space-2', fillWidth: true }, [
        text(name, { name: 'name', font: checked ? CHECKED_NAME : FONTS.small, grow: true }),
        ...(checked ? [icon('check', 'color/ink', CHECK_ICON)] : []),
      ]),
    ],
  );

/**
 * The layer tree of one variant: the chosen card holds the focus (roving tab stop).
 * @param {string} selected
 * @param {string} state
 */
const tree = (selected, state) =>
  frame(
    'theme picker',
    { direction: 'HORIZONTAL', crossAlign: 'MIN', gap: 'dimension/space-2' },
    PRESETS.map(([name, colors], i) => {
      const checked = i === SELECTED.indexOf(selected);

      return card(name, colors, checked, checked && state === 'focus');
    }),
  );

export const themePicker = {
  name: 'Theme picker',
  tag: 'focsd-theme-picker',
  description: describe({
    tag: 'focsd-theme-picker',
    summary: 'switches the theme preset; each card shows the preset colors and its name.',
    markup: '<focsd-theme-picker label="Theme"></focsd-theme-picker>',
    mapping:
      'Selected → the chosen preset (stored under focsd-brand and set as data-focsd-brand). State → :focus-visible on the chosen card. Names and colors come from the presets in code; Harbor and Signal use accent colors as stand-ins here.',
    slug: 'theme-picker',
  }),
  properties: { Selected: SELECTED, State: STATES },
  guide: {
    intro: 'Selected picks the chosen preset. State shows keyboard focus on it. In mockups, use Selected=first and State=default.',
    Selected: { first: 'The default preset chosen', second: 'Another preset chosen' },
    State: { default: 'Default', focus: 'Focus (keyboard, on the chosen card)' },
  },
  variants: grid({ name: 'Selected', values: SELECTED }, { name: 'State', values: STATES }, tree),
};
