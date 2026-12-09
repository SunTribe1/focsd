/**
 * focsd-signature-pad as Figma variants. Mirrors packages/components/src/focsd-signature-pad.js
 * with field-layout.js: the label, a bordered drawing surface with a baseline, the Type instead,
 * Undo and Clear buttons, then the hint and messages.
 */
import { messages } from './field-parts.mjs';
import { border, describe, FONTS, frame, grid, stateLabels, text } from './shared.mjs';

const CONTENTS = ['empty', 'signed'];
const STATES = ['default', 'disabled', 'invalid'];

/** A realistic pad width on the sheet (it fills its container in code). */
const WIDTH = 360;

/** The drawing area: 10rem tall. */
const HEIGHT = 160;

/** The baseline: inset space-4 on each side and space-6 from the bottom. */
const BASELINE_INSET = 16;
const BASELINE_BOTTOM = 32;

/** The pen's width on screen. */
const PEN = 2.5;

/** A sample signature, drawn above the baseline. */
const SIGNATURE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="80" viewBox="0 0 220 80" fill="none" stroke="#000" stroke-width="${PEN}" stroke-linecap="round" stroke-linejoin="round"><path d="M6 62c10-22 18-48 26-50s-6 44 0 46 16-30 24-28-4 24 4 24 12-18 20-16 0 14 8 14 14-26 22-24-6 30 2 28 18-34 28-32 2 30 10 28 14-12 24-10 12 4 30-4"/></svg>`;
const SIGNATURE_X = 40;
const SIGNATURE_Y = 32;

/**
 * An action button: raised surface, edge border, label weight; muted text when disabled.
 * @param {string} label
 * @param {boolean} off
 */
const actionButton = (label, off) =>
  frame(
    label.toLowerCase(),
    {
      direction: 'HORIZONTAL',
      padX: 'dimension/space-4',
      minHeight: 'dimension/control-height',
      radius: 'dimension/radius-control',
      fill: 'color/surface-raised',
      stroke: border('color/edge'),
    },
    [text(label, { name: 'label', font: FONTS.label, fill: off ? 'color/ink-muted' : 'color/ink' })],
  );

/**
 * The drawing surface: the baseline and, when signed, the signature.
 * @param {boolean} signed
 * @param {string} state
 */
const surface = (signed, state) =>
  frame(
    'surface',
    {
      width: WIDTH,
      height: HEIGHT,
      radius: 'dimension/radius-surface',
      fill: 'color/surface',
      stroke: border(state === 'invalid' ? 'color/critical' : 'color/edge'),
    },
    [
      frame('baseline', {
        width: WIDTH - 2 * BASELINE_INSET,
        height: 'dimension/border-width',
        fill: 'color/edge',
        absolute: true,
        x: BASELINE_INSET,
        y: HEIGHT - BASELINE_BOTTOM,
      }),
      ...(signed
        ? [{ type: 'svg', name: 'signature', svg: SIGNATURE_SVG, color: 'color/ink', absolute: true, x: SIGNATURE_X, y: SIGNATURE_Y }]
        : []),
    ],
  );

/**
 * The layer tree of one variant.
 * @param {string} content
 * @param {string} state
 */
function tree(content, state) {
  const signed = content === 'signed';
  const off = state === 'disabled';

  return frame('signature pad', { direction: 'VERTICAL', gap: 'dimension/space-1', width: WIDTH }, [
    text('Label', { name: 'label', textProperty: 'Label', font: FONTS.label }),
    frame('group', { direction: 'VERTICAL', gap: 'dimension/space-2', fillWidth: true }, [
      surface(signed, state),
      frame('actions', { direction: 'HORIZONTAL', gap: 'dimension/space-2' }, [
        actionButton('Type instead', off),
        actionButton('Undo', off || !signed),
        actionButton('Clear', off || !signed),
      ]),
    ]),
    ...messages(state),
  ]);
}

export const signaturePad = {
  name: 'Signature pad',
  tag: 'focsd-signature-pad',
  description: describe({
    tag: 'focsd-signature-pad',
    summary: 'draws a signature, or types a name instead, and submits it as a PNG.',
    markup: '<focsd-signature-pad label="Signature" hint="Sign above the line." required></focsd-signature-pad>',
    mapping:
      'Label, Hint → label and hint attributes. Content=signed shows strokes on the canvas (Undo and Clear turn on). State → the disabled attribute, and invalid → the error attribute (Error is its text). The typed mode (Type instead) is not drawn.',
    slug: 'signature-pad',
  }),
  properties: { Content: CONTENTS, State: STATES },
  guide: {
    intro: 'Content shows the pad empty or signed. State shows how it reacts. In mockups, use State=default.',
    Content: { empty: 'Empty: nothing drawn yet', signed: 'Signed: a signature on the line' },
    State: stateLabels(STATES),
  },
  variants: grid({ name: 'Content', values: CONTENTS }, { name: 'State', values: STATES }, tree),
};
