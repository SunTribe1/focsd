/**
 * focsd-toggle-group as Figma variants. Mirrors packages/components/src/focsd-toggle-group.js with
 * field-layout.js: the label above a bordered row of focsd-toggle instances (drawn by toggle.mjs).
 */
import { border, describe, FONTS, frame, grid, text } from './shared.mjs';

const TYPES = ['single', 'multiple'];
const STATES = ['default', 'disabled'];

/** The toggles in the group: label, pressed with type single, pressed with type multiple. */
const TOGGLES = [
  ['Bold', 'on', 'on'],
  ['Italic', 'off', 'on'],
  ['Underline', 'off', 'off'],
];

/**
 * The layer tree of one variant.
 * @param {string} type
 * @param {string} state
 */
const tree = (type, state) =>
  frame('toggle group', { direction: 'VERTICAL', gap: 'dimension/space-1' }, [
    text('Text style', { name: 'label', textProperty: 'Label', font: FONTS.label }),
    frame(
      'group',
      {
        direction: 'HORIZONTAL',
        gap: 'dimension/space-1',
        padX: 'dimension/space-1',
        padY: 'dimension/space-1',
        radius: 'dimension/radius-control',
        fill: 'color/surface',
        stroke: border('color/edge-quiet'),
      },
      TOGGLES.map(([label, single, multiple]) => ({
        type: 'instance',
        component: 'Toggle',
        props: { Pressed: type === 'single' ? single : multiple, State: state },
        texts: { Label: label },
      })),
    ),
  ]);

export const toggleGroup = {
  name: 'Toggle group',
  tag: 'focsd-toggle-group',
  description: describe({
    tag: 'focsd-toggle-group',
    summary: 'a labeled set of toggles, with one or several pressed.',
    markup:
      '<focsd-toggle-group label="Text style" type="multiple" value="bold,italic">\n  <focsd-toggle value="bold">Bold</focsd-toggle>\n  <focsd-toggle value="italic">Italic</focsd-toggle>\n  <focsd-toggle value="underline">Underline</focsd-toggle>\n</focsd-toggle-group>',
    mapping:
      'Label → label attribute. Type → type attribute (single is the default); value lists the pressed toggles. State=disabled → the disabled attribute. Swap a Toggle instance to press it.',
    slug: 'toggle-group',
  }),
  properties: { Type: TYPES, State: STATES },
  guide: {
    intro: 'Type sets how many toggles can be pressed. State shows the group on or disabled. In mockups, use State=default.',
    Type: { single: 'Single: at most one pressed', multiple: 'Multiple: any number pressed' },
    State: { default: 'Default', disabled: 'Disabled' },
  },
  variants: grid({ name: 'Type', values: TYPES }, { name: 'State', values: STATES }, tree),
};
