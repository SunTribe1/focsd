/**
 * Parts shared by the overlay and layout specs: the close (×) button from
 * packages/primitives/src/styles/close.js, Button instances, the scrim behind a modal, a photo
 * placeholder, and the disclosure trigger and panel from styles/disclosure.js.
 */
import { border, FOCUS_RING, FONTS, icon, text } from './shared.mjs';

/** The close icon is 1.125rem. */
const CLOSE_ICON_SIZE = 18;

/** The disclosure chevron is 1em of the 15px body text, drawn at the nearest icon size. */
const CHEVRON_SIZE = 16;

/**
 * The quiet close (×) button: a square the height of a control, its icon muted until hover.
 * @param {'default' | 'hover' | 'focus'} [state]
 */
export function closeButton(state = 'default') {
  return {
    type: 'frame',
    name: 'close',
    width: 'dimension/control-height',
    height: 'dimension/control-height',
    radius: 'dimension/radius-control',
    fill: state === 'hover' ? 'color/surface-sunk' : null,
    rings: state === 'focus' ? FOCUS_RING : [],
    children: [icon('x', state === 'hover' ? 'color/ink' : 'color/ink-muted', CLOSE_ICON_SIZE)],
  };
}

/**
 * A Button instance (from button.mjs).
 * @param {string} variant plain | action | quiet | critical
 * @param {string} label
 * @param {string} [state]
 */
export const buttonInstance = (variant, label, state = 'default') => ({
  type: 'instance',
  component: 'Button',
  props: { Variant: variant, State: state },
  texts: { Label: label },
});

/**
 * The scrim (::backdrop) a modal sits on, a stand-in for the page behind it.
 * @param {object} surface the overlay's layer tree
 * @param {object} [options] frame options: direction, align, crossAlign, width, height, padding
 */
export const onScrim = (surface, options = {}) => ({
  type: 'frame',
  name: 'backdrop',
  direction: 'VERTICAL',
  crossAlign: 'CENTER',
  fill: 'color/scrim',
  clip: true,
  ...options,
  children: [surface],
});

/** Tabler's "photo" outline (not in the shared icon set), used as an image placeholder. */
const PHOTO_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 8h.01M3 6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6zM3 16l5-5c.928-.893 2.072-.893 3 0l5 5M14 14l1-1c.928-.893 2.072-.893 3 0l3 3"/></svg>';

/**
 * A picture placeholder: the sunk surface with a photo outline in the middle.
 * @param {number} width
 * @param {number} height
 * @param {number} [iconSize]
 */
export const photo = (width, height, iconSize = 32) => ({
  type: 'frame',
  name: 'image',
  width,
  height,
  radius: 'dimension/radius-control',
  fill: 'color/surface-sunk',
  stroke: border('color/edge-quiet'),
  children: [{ type: 'svg', name: 'photo', svg: PHOTO_SVG, color: 'color/ink-muted', width: iconSize, height: iconSize }],
});

/** Trigger fill and text color per state (styles/disclosure.js). */
const TRIGGER = {
  default: [null, 'color/ink'],
  hover: ['color/surface-sunk', 'color/ink'],
  focus: [null, 'color/ink'],
  disabled: ['color/surface', 'color/ink-muted'],
};

/**
 * The disclosure trigger (summary and chevron) and, when open, its panel. Shared by focsd-disclosure
 * and focsd-accordion-item.
 * @param {string} state default | hover | focus | disabled
 * @param {boolean} open
 * @param {{ summary: string, summaryProperty: string, body: string, bodyProperty: string }} copy
 */
export function disclosureParts(state, open, copy) {
  const [fill, color] = TRIGGER[state];

  const trigger = {
    type: 'frame',
    name: 'trigger',
    direction: 'HORIZONTAL',
    align: 'SPACE_BETWEEN',
    gap: 'dimension/space-3',
    padX: 'dimension/space-3',
    minHeight: 'dimension/control-height',
    radius: 'dimension/radius-control',
    fill,
    hatch: state === 'disabled' ? 'color/hatch' : null,
    rings: state === 'focus' ? FOCUS_RING : [],
    fillWidth: true,
    children: [
      text(copy.summary, {
        name: 'summary',
        textProperty: copy.summaryProperty,
        font: { ...FONTS.body, weight: 'number/text-label-weight' },
        fill: color,
      }),
      // The chevron turns 180 degrees when open.
      icon(open ? 'chevron-up' : 'chevron-down', color, CHEVRON_SIZE),
    ],
  };

  if (!open) return [trigger];

  return [
    trigger,
    {
      type: 'frame',
      name: 'panel',
      direction: 'VERTICAL',
      padding: { top: 'dimension/space-2', right: 'dimension/space-3', bottom: 'dimension/space-4', left: 'dimension/space-3' },
      fillWidth: true,
      children: [text(copy.body, { name: 'panel text', textProperty: copy.bodyProperty, fillWidth: true })],
    },
  ];
}
