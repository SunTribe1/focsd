/**
 * focsd-file-upload as Figma variants. Mirrors packages/components/src/focsd-file-upload.js with
 * field-layout.js and the square button from picker.js: the label, a drop zone with a Choose file
 * button, the list of chosen files, then the hint and messages.
 */
import { messages } from './field-parts.mjs';
import { border, describe, FOCUS_RING, font, FONTS, frame, grid, icon, stateLabels, text } from './shared.mjs';

const FILES = ['none', 'added'];
const STATES = ['default', 'focus', 'dragging', 'disabled', 'invalid'];

/** Wide enough for the button and the drop text on one line (it fills its container in code). */
const WIDTH = 360;

/** The drop zone's border: twice the border width (dashed in code; Figma draws it solid here). */
const DROP_BORDER = 2;
const BUTTON_ICON = 16;
const REMOVE_ICON = 16;

const SIZE_FONT = { ...font('label'), family: 'fontFamily/font-mono', weight: 'number/text-small-weight' };

/**
 * The Choose file button: raised surface, edge border, upload icon and label.
 * @param {string} state
 */
function trigger(state) {
  const off = state === 'disabled';
  const color = off ? 'color/ink-muted' : 'color/ink';

  return frame(
    'trigger',
    {
      direction: 'HORIZONTAL',
      gap: 'dimension/space-2',
      padX: 'dimension/space-4',
      minHeight: 'dimension/control-height',
      radius: 'dimension/radius-control',
      fill: off ? 'color/surface' : 'color/surface-raised',
      stroke: border('color/edge'),
      hatch: off ? 'color/hatch' : null,
      rings: state === 'focus' ? FOCUS_RING : [],
    },
    [icon('upload', color, BUTTON_ICON), text('Choose file', { name: 'label', textProperty: 'Button', font: FONTS.label, fill: color })],
  );
}

/**
 * The drop zone: action border and sunk fill while a file is dragged over it.
 * @param {string} state
 */
function dropzone(state) {
  const dragging = state === 'dragging';
  let edge = 'color/edge';

  if (dragging) edge = 'color/action';
  else if (state === 'invalid') edge = 'color/critical';

  return frame(
    'dropzone',
    {
      direction: 'HORIZONTAL',
      align: 'MIN',
      gap: 'dimension/space-3',
      padX: 'dimension/space-4',
      padY: 'dimension/space-4',
      radius: 'dimension/radius-surface',
      fill: dragging ? 'color/surface-sunk' : 'color/surface',
      stroke: { color: edge, width: DROP_BORDER },
      fillWidth: true,
    },
    [trigger(state), text('or drop a file here', { name: 'drop text', textProperty: 'Drop text', fill: 'color/ink-muted' })],
  );
}

/**
 * One chosen file: name, size and a remove button.
 * @param {string} state
 */
const fileRow = (state) =>
  frame(
    'file',
    {
      direction: 'HORIZONTAL',
      gap: 'dimension/space-3',
      padding: { left: 'dimension/space-3' },
      radius: 'dimension/radius-control',
      stroke: border('color/edge-quiet'),
      fillWidth: true,
    },
    [
      text('report-2026.pdf', { name: 'file name', textProperty: 'File name', grow: true }),
      text('1.2 MB', { name: 'file size', textProperty: 'File size', font: SIZE_FONT, fill: 'color/ink-muted' }),
      frame(
        'remove',
        {
          direction: 'HORIZONTAL',
          align: 'CENTER',
          minWidth: 'dimension/control-height',
          minHeight: 'dimension/control-height',
          radius: 'dimension/radius-control',
        },
        [icon('x', state === 'disabled' ? 'color/ink-muted' : 'color/ink', REMOVE_ICON)],
      ),
    ],
  );

/**
 * The layer tree of one variant.
 * @param {string} files
 * @param {string} state
 */
const tree = (files, state) =>
  frame('file upload', { direction: 'VERTICAL', gap: 'dimension/space-1', width: WIDTH }, [
    text('Label', { name: 'label', textProperty: 'Label', font: FONTS.label }),
    frame('group', { direction: 'VERTICAL', gap: 'dimension/space-2', fillWidth: true }, [
      dropzone(state),
      ...(files === 'added' ? [fileRow(state)] : []),
    ]),
    ...messages(state),
  ]);

export const fileUpload = {
  name: 'File upload',
  tag: 'focsd-file-upload',
  description: describe({
    tag: 'focsd-file-upload',
    summary: 'picks files with a button or by dropping them, and lists the chosen files.',
    markup: '<focsd-file-upload label="Receipt" accept=".pdf,image/*" hint="PDF or image, up to 5 MB."></focsd-file-upload>',
    mapping:
      'Label, Hint → label and hint attributes. Button and Drop text are drawn by the component (multiple says Choose files). Files=added shows one chosen file. State → :focus-visible on the button, a file dragged over the zone, the disabled attribute, and invalid → the error attribute (Error is its text).',
    slug: 'file-upload',
  }),
  properties: { Files: FILES, State: STATES },
  guide: {
    intro: 'Files shows the field before and after a file is chosen. State shows how it reacts. In mockups, use State=default.',
    Files: { none: 'None: nothing chosen yet', added: 'Added: one file in the list' },
    State: { ...stateLabels(STATES), focus: 'Focus (keyboard, on the button)', dragging: 'Dragging: a file is over the drop zone' },
  },
  variants: grid({ name: 'Files', values: FILES }, { name: 'State', values: STATES }, tree),
};
