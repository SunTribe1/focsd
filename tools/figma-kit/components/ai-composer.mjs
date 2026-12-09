/**
 * focsd-composer as Figma variants. Mirrors packages/ai/src/composer.js: one bordered field holding
 * the attach button, a one-line textarea and the send button (Stop while busy), with attached files
 * as focsd-attachment-tile instances above them. The attach and stop icons come from
 * packages/ai/src/input-icons.js.
 */
import { border, FOCUS_RING, FONTS, grid, icon, stateLabels, text } from './shared.mjs';
import { describeAi, pathIcon } from './ai-parts.mjs';

const CONTENTS = ['empty', 'text', 'files', 'busy'];
const STATES = ['default', 'focus', 'disabled'];

/** A typical width; the composer fills its container in code. */
const WIDTH = 560;

/** The buttons' icons are 1rem. */
const ICON_SIZE = 16;

/** Disabled buttons: opacity 0.6. */
const DISABLED_OPACITY = 0.6;

/**
 * The textarea's block padding: (control height − one line) / 2, so one line is as tall as the
 * buttons beside it: (36 − 15 × 1.55) / 2 ≈ 6.
 */
const TEXT_PAD_Y = 6;

/**
 * A square button the control height wide.
 * @param {string} name
 * @param {object} glyph the icon layer
 * @param {string | null} fill
 * @param {boolean} disabled
 */
const squareButton = (name, glyph, fill, disabled) => ({
  type: 'frame',
  name,
  width: 'dimension/control-height',
  height: 'dimension/control-height',
  radius: 'dimension/radius-control',
  fill,
  opacity: disabled ? DISABLED_OPACITY : 1,
  children: [glyph],
});

/**
 * Send (muted while there is nothing to send) or Stop while busy.
 * @param {string} content
 * @param {boolean} disabled
 */
function sendButton(content, disabled) {
  if (content === 'busy') return squareButton('stop', pathIcon('stop', 'color/on-action', ICON_SIZE), 'color/action', disabled);
  const empty = content === 'empty';

  return squareButton(
    'send',
    icon('arrow-up', empty ? 'color/ink-muted' : 'color/on-action', ICON_SIZE),
    empty ? 'color/surface-sunk' : 'color/action',
    disabled,
  );
}

/** The textarea: the placeholder when empty (and after sending, while busy), else the typed text. */
function textarea(content, disabled) {
  const empty = content === 'empty' || content === 'busy';

  return {
    type: 'frame',
    name: 'textarea',
    align: 'MIN',
    padX: 'dimension/space-2',
    padY: TEXT_PAD_Y,
    minHeight: 'dimension/control-height',
    grow: true,
    opacity: disabled ? DISABLED_OPACITY : 1,
    children: [
      empty
        ? text('Ask anything', { name: 'placeholder', textProperty: 'Placeholder', font: FONTS.body, fill: 'color/ink-muted' })
        : text('Summarize the attached report', { name: 'value', textProperty: 'Message', font: FONTS.body }),
    ],
  };
}

/** Two attached files, removable. */
const attachments = {
  type: 'frame',
  name: 'attachments',
  gap: 'dimension/space-2',
  children: [
    {
      type: 'instance',
      component: 'Attachment tile',
      props: { Status: 'ready', Remove: 'on' },
      texts: { 'File name': 'quarterly-report.pdf', Size: '2.4 MB' },
    },
    {
      type: 'instance',
      component: 'Attachment tile',
      props: { Status: 'ready', Remove: 'on' },
      texts: { 'File name': 'notes.txt', Size: '12 KB' },
    },
  ],
};

/**
 * The layer tree of one variant.
 * @param {string} content
 * @param {string} state
 */
function tree(content, state) {
  const disabled = state === 'disabled';

  return {
    type: 'frame',
    name: 'field',
    direction: 'VERTICAL',
    width: WIDTH,
    gap: 'dimension/space-1',
    padX: 'dimension/space-1',
    padY: 'dimension/space-1',
    radius: 'dimension/radius-surface',
    fill: 'color/surface',
    stroke: border('color/edge'),
    // The ring goes on the whole field while the textarea has keyboard focus.
    rings: state === 'focus' ? FOCUS_RING : [],
    children: [
      ...(content === 'files' ? [attachments] : []),
      {
        type: 'frame',
        name: 'row',
        gap: 'dimension/space-1',
        crossAlign: 'MAX',
        fillWidth: true,
        children: [
          squareButton('attach', pathIcon('attach', 'color/ink', ICON_SIZE), null, disabled),
          textarea(content, disabled),
          sendButton(content, disabled),
        ],
      },
    ],
  };
}

export const composer = {
  name: 'Composer',
  tag: 'focsd-composer',
  description: describeAi({
    tag: 'focsd-composer',
    summary: 'the message field of a chat, with attach and send buttons.',
    markup: '<focsd-composer placeholder="Ask anything"></focsd-composer>',
    mapping:
      'Content=empty → no value (Send is muted). Content=text → value. Content=files → attached files, shown as focsd-attachment-tile. Content=busy → busy attribute (Send becomes Stop). State → :focus-visible on the textarea, and the disabled attribute. Placeholder → placeholder attribute.',
  }),
  properties: { Content: CONTENTS, State: STATES },
  guide: {
    intro:
      'Content shows what is in the field. State shows focus and disabled. The field grows to eight lines in code. In mockups, use State=default.',
    Content: {
      empty: 'Empty: the placeholder, Send is muted',
      text: 'Text: ready to send',
      files: 'Files: attachments above the text',
      busy: 'Busy: a reply is streaming, Send becomes Stop',
    },
    State: { ...stateLabels(STATES), focus: 'Focus (keyboard): the ring goes on the whole field' },
  },
  variants: grid({ name: 'Content', values: CONTENTS }, { name: 'State', values: STATES }, tree),
};
