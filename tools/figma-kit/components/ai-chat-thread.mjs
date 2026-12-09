/**
 * focsd-chat-thread as Figma variants. Mirrors packages/ai/src/chat-thread.js: a scrolling feed of
 * Chat message instances, the person's on the end side. Scrolled up, a "Jump to latest" pill floats
 * at the bottom center (its overlay shadow is not drawn).
 */
import { border, FONTS, text } from './shared.mjs';
import { describeAi } from './ai-parts.mjs';

const SCROLL = ['following', 'scrolled'];

/** A typical thread size; in code it fills its container (--focsd-chat-thread-height). */
const WIDTH = 640;
const HEIGHT = 480;

/** The pill sits space-3 above the bottom; it is the control height tall. */
const JUMP_Y = 432;

/** A 999px radius, drawn as half the control height. */
const PILL_RADIUS = 18;

/**
 * A message on the start side, or on the end side for the person's own.
 * @param {string} kind
 * @param {Record<string, string>} texts
 */
const message = (kind, texts) => {
  const instance = { type: 'instance', component: 'Chat message', props: { Kind: kind }, texts };

  if (kind !== 'user') return instance;

  return { type: 'frame', name: 'row', align: 'MAX', fillWidth: true, children: [instance] };
};

/** The "Jump to latest" pill, centered across the thread. */
const jump = {
  type: 'frame',
  name: 'jump row',
  width: WIDTH,
  absolute: true,
  x: 0,
  y: JUMP_Y,
  children: [
    {
      type: 'frame',
      name: 'jump',
      padX: 'dimension/space-4',
      minHeight: 'dimension/control-height',
      radius: PILL_RADIUS,
      fill: 'color/surface-raised',
      stroke: border('color/edge'),
      children: [text('Jump to latest', { name: 'label', font: FONTS.small })],
    },
  ],
};

/**
 * The layer tree of one variant.
 * @param {string} scroll
 */
function tree(scroll) {
  return {
    type: 'frame',
    name: 'feed',
    direction: 'VERTICAL',
    width: WIDTH,
    height: HEIGHT,
    gap: 'dimension/space-3',
    padX: 'dimension/space-3',
    padY: 'dimension/space-3',
    clip: true,
    children: [
      message('user', { Message: 'Which release added the AI kit?' }),
      message('assistant', {}),
      message('user', { Message: 'Show me how to install it.' }),
      message('streaming', { 'Partial reply': 'Install the package with npm, then' }),
      ...(scroll === 'scrolled' ? [jump] : []),
    ],
  };
}

export const chatThread = {
  name: 'Chat thread',
  tag: 'focsd-chat-thread',
  description: describeAi({
    tag: 'focsd-chat-thread',
    summary: 'the conversation as a feed of chat messages that follows new replies.',
    markup: '<focsd-chat-thread label="Conversation"></focsd-chat-thread>\n<!-- el.chat = createChat({ transport }) -->',
    mapping:
      'Each message → a Chat message (set chat, or messages). Scroll=scrolled → the reader scrolled up, so "Jump to latest" shows. The height comes from --focsd-chat-thread-height.',
  }),
  properties: { Scroll: SCROLL },
  guide: {
    intro:
      'Scroll shows the thread at the bottom or scrolled up. Swap the messages with Chat message instances. In mockups, use Scroll=following.',
    Scroll: { following: 'Following: at the bottom, new replies scroll in', scrolled: 'Scrolled up: the Jump to latest button shows' },
  },
  variants: SCROLL.map((scroll) => ({ props: { Scroll: scroll }, tree: tree(scroll) })),
};
