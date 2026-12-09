/**
 * focsd-tooltip as Figma variants. Mirrors packages/components/src/focsd-tooltip.js: a short ink
 * label shown above (or, flipped, below) its trigger on hover and focus. The trigger here is an Icon
 * button; the enter motion is not drawn.
 */
import { border, describe, font, text } from './shared.mjs';

const PLACEMENTS = ['top', 'bottom'];

/** The tooltip bubble: ground-colored label text on ink. */
const bubble = {
  type: 'frame',
  name: 'tooltip',
  padX: 'dimension/space-3',
  padY: 'dimension/space-2',
  radius: 'dimension/radius-control',
  fill: 'color/ink',
  stroke: border('color/ink'),
  children: [text('Copy link', { name: 'text', textProperty: 'Text', font: font('label', 'small', 'label'), fill: 'color/ground' })],
};

const trigger = { type: 'instance', component: 'Icon button', name: 'trigger', props: { Variant: 'plain', State: 'hover' } };

/**
 * The layer tree of one placement.
 * @param {string} placement
 */
function tree(placement) {
  return {
    type: 'frame',
    name: 'tooltip example',
    direction: 'VERTICAL',
    crossAlign: 'CENTER',
    gap: 'dimension/space-2',
    children: placement === 'top' ? [bubble, trigger] : [trigger, bubble],
  };
}

export const tooltip = {
  name: 'Tooltip',
  tag: 'focsd-tooltip',
  description: describe({
    tag: 'focsd-tooltip',
    summary: 'a short label that names a control on hover and focus.',
    markup: '<focsd-tooltip text="Copy link">\n  <focsd-icon-button icon="copy" label="Copy link"></focsd-icon-button>\n</focsd-tooltip>',
    mapping:
      'Text → the text attribute. Placement → placement attribute (top is the default; it flips to bottom when there is no room). The trigger is the slotted control.',
    slug: 'tooltip',
  }),
  properties: { Placement: PLACEMENTS },
  guide: {
    intro: 'Placement puts the label above or below its control. Keep the text to a few words. In mockups, use Placement=top.',
    Placement: { top: 'Top: the default', bottom: 'Bottom: when there is no room above' },
  },
  variants: PLACEMENTS.map((placement) => ({ props: { Placement: placement }, tree: tree(placement) })),
};
