/**
 * focsd-chat-message as Figma variants. Mirrors packages/ai/src/chat-message.js: an article with the
 * author and time, then the parts. The person's message hugs its text on the sunk surface; a reply
 * spans the row, with numbered sources (Source chip) and, once finished, Message actions.
 */
import { FONTS, text } from './shared.mjs';
import { describeAi } from './ai-parts.mjs';

const KINDS = ['user', 'assistant', 'streaming', 'stopped', 'error'];

/** A typical reply width; a reply is at most 48rem wide in code. */
const WIDTH = 560;

/** The text width: WIDTH less space-3 padding on each side. */
const TEXT_WIDTH = 536;

/** The caret: 0.5em by 1em of the body text, 0.1em after the text (focsd-streaming-text). */
const CARET = { width: 8, height: 15, gap: 2 };

const REPLY = 'The AI kit shipped in Focsd 1.1.0. It adds the chat thread, the composer and the streaming text, in their own package.';

/** The author and the time (plus "Response stopped" after a stop). */
function header(kind) {
  const author = kind === 'user' ? 'You' : 'Assistant';

  return {
    type: 'frame',
    name: 'header',
    gap: 'dimension/space-2',
    children: [
      text(author, { name: 'author', font: FONTS.label }),
      kind === 'stopped'
        ? text('9:41 AM · Response stopped', { name: 'meta', font: FONTS.small, fill: 'color/ink-muted' })
        : text('9:41 AM', { name: 'meta', textProperty: 'Time', font: FONTS.small, fill: 'color/ink-muted' }),
    ],
  };
}

/** Two numbered sources. */
const sources = {
  type: 'frame',
  name: 'sources',
  gap: 'dimension/space-3',
  children: [
    {
      type: 'instance',
      component: 'Source chip',
      props: { Link: 'link', Number: 'on' },
      texts: { Number: '[1]', Title: 'Changelog', Host: 'focsd.dev' },
    },
    {
      type: 'instance',
      component: 'Source chip',
      props: { Link: 'link', Number: 'on' },
      texts: { Number: '[2]', Title: 'Chat UI guide', Host: 'focsd.dev' },
    },
  ],
};

/** The toolbar under a finished reply. */
const actions = { type: 'instance', component: 'Message actions', props: { Feedback: 'none', State: 'default' } };

/** The reply text while it streams, with the caret after it. */
const streamingBody = {
  type: 'frame',
  name: 'streaming text',
  gap: CARET.gap,
  crossAlign: 'MAX',
  children: [
    text('The AI kit shipped in Focsd 1.1.0. It adds', { name: 'text', textProperty: 'Partial reply', font: FONTS.body }),
    { type: 'frame', name: 'caret', width: CARET.width, height: CARET.height, fill: 'color/ink' },
  ],
};

/** The parts of each kind of message. */
function body(kind) {
  const reply = (textProperty) => text(REPLY, { name: 'text', textProperty, font: FONTS.body, width: TEXT_WIDTH });

  switch (kind) {
    case 'user':
      return [text('Which release added the AI kit?', { name: 'text', textProperty: 'Message', font: FONTS.body })];
    case 'streaming':
      return [streamingBody];
    case 'stopped':
      return [reply('Reply'), actions];
    case 'error':
      return [text('The response could not be loaded.', { name: 'error', font: FONTS.body, fill: 'color/critical' }), actions];
    default:
      return [reply('Reply'), sources, actions];
  }
}

/**
 * The layer tree of one kind.
 * @param {string} kind
 */
function tree(kind) {
  const user = kind === 'user';

  return {
    type: 'frame',
    name: 'bubble',
    direction: 'VERTICAL',
    // The person's message hugs its text; a reply spans the row.
    width: user ? undefined : WIDTH,
    gap: 'dimension/space-2',
    padX: 'dimension/space-3',
    padY: 'dimension/space-2',
    radius: 'dimension/radius-surface',
    fill: user ? 'color/surface-sunk' : null,
    children: [header(kind), ...body(kind)],
  };
}

export const chatMessage = {
  name: 'Chat message',
  tag: 'focsd-chat-message',
  description: describeAi({
    tag: 'focsd-chat-message',
    summary: 'one message in a chat, named by its author and time; usually rendered by focsd-chat-thread.',
    markup:
      "<focsd-chat-message></focsd-chat-message>\n<!-- el.message = { id: 'm1', role: 'assistant', status: 'done', parts: [{ type: 'text', text: '…' }] } -->",
    mapping:
      'Kind → message.role and message.status: user → role user; assistant → status done; streaming → status streaming (no actions); stopped → status stopped; error → status error. Sources → source parts. Time → message.createdAt.',
  }),
  properties: { Kind: KINDS },
  guide: {
    intro: 'Kind shows who wrote the message and where the reply is. In mockups, use Kind=user and Kind=assistant, or a Chat thread.',
    Kind: {
      user: 'User: the person, on the sunk surface',
      assistant: 'Assistant: a finished reply with sources and actions',
      streaming: 'Streaming: the reply is still coming in',
      stopped: 'Stopped: the person pressed Stop',
      error: 'Error: the reply failed',
    },
  },
  variants: KINDS.map((kind) => ({ props: { Kind: kind }, tree: tree(kind) })),
};
