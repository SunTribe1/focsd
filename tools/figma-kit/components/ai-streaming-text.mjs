/**
 * focsd-streaming-text as Figma variants. Mirrors packages/ai/src/streaming-text.js: rendered
 * markdown with a block caret after the last text while it streams. Figma cannot animate the caret
 * or put it inside wrapped text, so the last line is its own layer and the caret sits after it.
 * Code blocks show their language and a copy button (focsd-copy-button.js).
 */
import { border, FONTS, grid, icon, text } from './shared.mjs';
import { describeAi, mono } from './ai-parts.mjs';

const STREAMING = ['done', 'streaming'];
const CONTENTS = ['text', 'code'];

/** A typical width; the element fills its container in code. */
const WIDTH = 400;

/** The caret: 0.5em by 1em of the body text, 0.1em after the text. */
const CARET = { width: 8, height: 15, gap: 2 };

/**
 * The code block's end padding: the control height plus space-3, which keeps the text clear of the
 * copy button.
 */
const CODE_PAD_END = 48;

/** The copy button sits space-1 from the code block's top and end. */
const COPY_INSET = 4;

/** font-size: 1.1rem, so the copy icon is 17.6px; drawn at 18px. */
const COPY_ICON_SIZE = 18;

/** The control height, for placing the copy button. */
const CONTROL_HEIGHT = 36;

/** The caret block in the text color. */
const caret = { type: 'frame', name: 'caret', width: CARET.width, height: CARET.height, fill: 'color/ink' };

/**
 * The last line, with the caret after it while streaming.
 * @param {object} line the text layer
 * @param {boolean} streaming
 */
const lastLine = (line, streaming) => ({
  type: 'frame',
  name: 'last line',
  gap: CARET.gap,
  crossAlign: 'MAX',
  children: [line, ...(streaming ? [caret] : [])],
});

/** A paragraph: body text the full width. */
const paragraph = (content, textProperty) => text(content, { name: 'paragraph', textProperty, font: FONTS.body, width: WIDTH });

/** The copy button in the code block's top end corner. */
const copyButton = {
  type: 'frame',
  name: 'copy',
  width: 'dimension/control-height',
  height: 'dimension/control-height',
  radius: 'dimension/radius-control',
  absolute: true,
  x: WIDTH - COPY_INSET - CONTROL_HEIGHT,
  y: COPY_INSET,
  children: [icon('copy', 'color/ink', COPY_ICON_SIZE)],
};

/**
 * A code block with its language, lines and copy button.
 * @param {boolean} streaming
 */
const codeBlock = (streaming) => ({
  type: 'frame',
  name: 'code',
  direction: 'VERTICAL',
  width: WIDTH,
  gap: 'dimension/space-1',
  padding: { top: 'dimension/space-3', right: CODE_PAD_END, bottom: 'dimension/space-3', left: 'dimension/space-3' },
  radius: 'dimension/radius-control',
  fill: 'color/surface-sunk',
  stroke: border('color/edge-quiet'),
  children: [
    text('js', { name: 'language', font: FONTS.small, fill: 'color/ink-muted' }),
    text("import '@focsd-dev/ai';", { name: 'code', textProperty: 'Code', font: mono('small') }),
    lastLine(
      text('const chat = createChat({ transport });', { name: 'code last line', textProperty: 'Code last line', font: mono('small') }),
      streaming,
    ),
    copyButton,
  ],
});

/**
 * The layer tree of one variant.
 * @param {string} streaming
 * @param {string} content
 */
function tree(streaming, content) {
  const on = streaming === 'streaming';

  const children =
    content === 'code'
      ? [paragraph('Load the package, then create a chat:', 'Intro'), codeBlock(on)]
      : [
          paragraph('Focsd ships the chat elements in a separate package, so apps that do not need them do not pay for them.', 'Text'),
          lastLine(text('Install it with npm.', { name: 'last line text', textProperty: 'Last line', font: FONTS.body }), on),
        ];

  return {
    type: 'frame',
    name: 'streaming text',
    direction: 'VERTICAL',
    // p and pre: margin-block-end space-3.
    gap: 'dimension/space-3',
    width: WIDTH,
    children,
  };
}

export const streamingText = {
  name: 'Streaming text',
  tag: 'focsd-streaming-text',
  description: describeAi({
    tag: 'focsd-streaming-text',
    summary: 'markdown (or plain text) that grows while a reply streams, with a caret at the end.',
    markup: '<focsd-streaming-text text="Install it with **npm**." streaming></focsd-streaming-text>',
    mapping:
      'Streaming → streaming attribute (the caret pulses in code). Content shows a paragraph or a code block; Text, Last line, Intro, Code and Code last line → the text property, as markdown. The plain attribute shows the text without markdown.',
  }),
  properties: { Streaming: STREAMING, Content: CONTENTS },
  guide: {
    intro: 'Streaming adds the caret. Content shows text or a code block. In mockups, use Streaming=done.',
    Streaming: { done: 'Done: the whole reply', streaming: 'Streaming: the caret follows the last text' },
    Content: { text: 'Paragraphs', code: 'A code block with its language and a copy button' },
  },
  variants: grid({ name: 'Streaming', values: STREAMING }, { name: 'Content', values: CONTENTS }, tree),
};
