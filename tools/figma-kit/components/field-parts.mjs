/**
 * Pieces shared by the form field specs. Mirrors packages/primitives/src/styles/field.js (the
 * bordered control) and field-layout.js (label above, then the control, hint and message).
 */
import { border, FOCUS_RING, FONTS, frame, icon, text } from './shared.mjs';

/** A realistic field width on the sheet (fields fill their container in code). */
export const FIELD_WIDTH = 280;

/** Field states: no hover style in code, so none here. */
export const FIELD_STATES = ['default', 'focus', 'disabled', 'invalid'];

/** The label above the control. */
export const fieldLabel = () => text('Label', { name: 'label', textProperty: 'Label', font: FONTS.label });

/** The hint under the control. `wrap` fills the field's width so long hints wrap. */
export const hint = (wrap = true) =>
  text('Hint', { name: 'hint', textProperty: 'Hint', font: FONTS.small, fill: 'color/ink-muted', fillWidth: wrap });

/** The error message: an icon and words, so color is never the only signal. */
export const errorMessage = (wrap = true) =>
  frame('message', { direction: 'HORIZONTAL', gap: 'dimension/space-1', crossAlign: 'MIN', fillWidth: wrap }, [
    icon('alert-circle', 'color/critical', 'dimension/text-label-size'),
    text('Enter a valid value.', { name: 'error', textProperty: 'Error', font: FONTS.label, fill: 'color/critical', grow: wrap }),
  ]);

/** The hint, plus the error message when invalid. */
export const messages = (state, wrap = true) => [hint(wrap), ...(state === 'invalid' ? [errorMessage(wrap)] : [])];

/**
 * The bordered control box of a text-like field: surface, edge border (critical when invalid),
 * hatch when disabled, and the focus ring.
 * @param {string} state
 * @param {object} options extra frame options (padding, size, alignment)
 * @param {object[]} children
 */
export const controlBox = (state, options, children) =>
  frame(
    'control',
    {
      direction: 'HORIZONTAL',
      // Text starts at the left edge, as in the browser.
      align: 'MIN',
      padX: 'dimension/space-3',
      minHeight: 'dimension/control-height',
      radius: 'dimension/radius-control',
      fill: 'color/surface',
      stroke: border(state === 'invalid' ? 'color/critical' : 'color/edge'),
      hatch: state === 'disabled' ? 'color/hatch' : null,
      rings: state === 'focus' ? FOCUS_RING : [],
      fillWidth: true,
      ...options,
    },
    children,
  );

/** The control's text: the value, or the muted placeholder when empty; muted when disabled. */
export const valueText = (content, state) =>
  content === 'empty'
    ? text('Placeholder', { name: 'placeholder', textProperty: 'Placeholder', fill: 'color/ink-muted' })
    : text('Value', { name: 'value', textProperty: 'Value', fill: state === 'disabled' ? 'color/ink-muted' : 'color/ink' });

/** The whole field, top to bottom: label, control, hint and message. */
export const fieldStack = (control, state) =>
  frame('field', { direction: 'VERTICAL', gap: 'dimension/space-1', width: FIELD_WIDTH }, [fieldLabel(), control, ...messages(state)]);
