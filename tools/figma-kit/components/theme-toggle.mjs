/**
 * focsd-theme-toggle as Figma variants. Mirrors packages/components/src/focsd-theme-toggle.js and
 * packages/primitives/src/display/theme-toggle-base.js: Light, Dark, System and High contrast as a
 * segmented radio group, the checked option sunk with an ink edge and the selection bar.
 */
import { border, describe, FONTS, frame, grid, text } from './shared.mjs';

const VALUES = ['light', 'dark', 'system', 'contrast'];
const LABEL_DISPLAYS = ['shown', 'hidden'];

/** gap: 2px and padding: 2px around the options. */
const GROUP_INSET = 2;

/** The option radius: the group's radius less its 2px padding. */
const OPTION_RADIUS = 2;

/** The control height less the 2px padding and the border on each side: one control tall in all. */
const OPTION_HEIGHT = 30;

/** The icons are 1rem. */
const ICON_SIZE = 16;

/** The option text, as the component's English terms. */
const LABELS = { light: 'Light', dark: 'Dark', system: 'System', contrast: 'High contrast' };

/**
 * The option icons: Tabler sun, moon, device-desktop and contrast, the paths in theme-toggle-base.js.
 * They are not in the shared icon set, so they are drawn as SVG.
 */
const PATHS = {
  light: 'M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0M3 12h1m8-9v1m8 8h1m-9 8v1m-6.4-15.4l.7 .7m12.1-.7l-.7 .7m0 11.4l.7 .7m-12.1-.7l-.7 .7',
  dark: 'M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1-8.313-12.454l0 .008',
  system: 'M3 5a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-16a1 1 0 0 1-1-1v-10M7 20h10M9 16v4M15 16v4',
  contrast: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 17a5 5 0 0 0 0-10v10',
};

/** One option icon, stroked like the Tabler icons. */
const optionIcon = (value, color) => ({
  type: 'svg',
  name: `icon/${value}`,
  svg: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${PATHS[value]}"/></svg>`,
  color,
  width: ICON_SIZE,
  height: ICON_SIZE,
});

/**
 * One option. Checked is a sunk fill, an ink edge, the label weight and the bar along the bottom
 * (an inset box-shadow in code), so the option stacks its content over the bar.
 * @param {string} value
 * @param {boolean} checked
 * @param {boolean} showLabel
 */
function option(value, checked, showLabel) {
  const color = checked ? 'color/ink' : 'color/ink-muted';

  return frame(
    'option',
    {
      direction: 'VERTICAL',
      minHeight: OPTION_HEIGHT,
      radius: OPTION_RADIUS,
      fill: checked ? 'color/surface-sunk' : null,
      stroke: checked ? border('color/ink') : null,
      clip: checked,
    },
    [
      frame(
        'content',
        {
          direction: 'HORIZONTAL',
          gap: 'dimension/space-1',
          // Icons only: a square option, the icon centered.
          ...(showLabel ? { padX: 'dimension/space-3' } : { width: OPTION_HEIGHT }),
          grow: true,
        },
        [
          optionIcon(value, color),
          ...(showLabel ? [text(LABELS[value], { name: 'label', font: checked ? FONTS.label : FONTS.small, fill: color })] : []),
        ],
      ),
      ...(checked ? [frame('bar', { height: 'dimension/selection-bar-width', fill: 'color/action', fillWidth: true })] : []),
    ],
  );
}

/**
 * The layer tree of one variant.
 * @param {string} value
 * @param {string} labelDisplay
 */
const tree = (value, labelDisplay) =>
  frame(
    'group',
    {
      direction: 'HORIZONTAL',
      gap: GROUP_INSET,
      padX: GROUP_INSET,
      padY: GROUP_INSET,
      radius: 'dimension/radius-control',
      fill: 'color/surface',
      stroke: border('color/edge'),
    },
    VALUES.map((v) => option(v, v === value, labelDisplay === 'shown')),
  );

export const themeToggle = {
  name: 'Theme toggle',
  tag: 'focsd-theme-toggle',
  description: describe({
    tag: 'focsd-theme-toggle',
    summary: 'lets people pick the light, dark, system or high contrast theme.',
    markup: '<focsd-theme-toggle label-display="hidden"></focsd-theme-toggle>',
    mapping:
      'Value → the stored theme (system is the default). Labels → label-display attribute: hidden keeps the words for screen readers only. The option text is localized, so it is not editable here.',
    slug: 'theme-toggle',
  }),
  properties: { Value: VALUES, Labels: LABEL_DISPLAYS },
  guide: {
    intro: 'Value is the checked theme. Labels shows or hides the words. In mockups, use Value=system.',
    Value: { light: 'Light', dark: 'Dark', system: 'System: follows the device', contrast: 'High contrast' },
    Labels: { shown: 'Icon and words', hidden: 'Icons only, for a compact header' },
  },
  variants: grid({ name: 'Value', values: VALUES }, { name: 'Labels', values: LABEL_DISPLAYS }, tree),
};
