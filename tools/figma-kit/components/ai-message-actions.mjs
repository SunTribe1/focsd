/**
 * focsd-message-actions as Figma variants. Mirrors packages/ai/src/message-actions.js: a toolbar of
 * quiet square buttons (copy from focsd-copy-button.js, retry, thumbs up and down). The icons for
 * retry and the thumbs are the inline Tabler paths from message-actions.js.
 */
import { FOCUS_RING, grid, icon, stateLabels } from './shared.mjs';
import { pathIcon, describeAi } from './ai-parts.mjs';

const FEEDBACK = ['none', 'up', 'down'];
const STATES = ['default', 'hover', 'focus'];

/** font-size: 1.1rem, so the icons are 17.6px; drawn at 18px. */
const ICON_SIZE = 18;

/**
 * One quiet square action button.
 * @param {string} name
 * @param {object} glyph the icon layer
 * @param {string | null} fill
 * @param {boolean} focused
 */
const action = (name, glyph, fill, focused) => ({
  type: 'frame',
  name,
  width: 'dimension/control-height',
  height: 'dimension/control-height',
  radius: 'dimension/radius-control',
  fill,
  rings: focused ? FOCUS_RING : [],
  children: [glyph],
});

/**
 * A thumb: pressed, it sits on the sunk surface in the action color.
 * @param {'up' | 'down'} value
 * @param {string} feedback
 */
function thumb(value, feedback) {
  const pressed = value === feedback;

  return action(
    value === 'up' ? 'good response' : 'bad response',
    pathIcon(value, pressed ? 'color/action' : 'color/ink-muted', ICON_SIZE),
    pressed ? 'color/surface-sunk' : null,
    false,
  );
}

/**
 * The layer tree of one variant: the state applies to the retry button.
 * @param {string} feedback
 * @param {string} state
 */
function tree(feedback, state) {
  const hover = state === 'hover';

  return {
    type: 'frame',
    name: 'toolbar',
    gap: 'dimension/space-1',
    children: [
      // focsd-copy-button's inner button sets its own ink color.
      action('copy', icon('copy', 'color/ink', ICON_SIZE), null, false),
      action(
        'retry',
        pathIcon('retry', hover ? 'color/ink' : 'color/ink-muted', ICON_SIZE),
        hover ? 'color/surface-sunk' : null,
        state === 'focus',
      ),
      thumb('up', feedback),
      thumb('down', feedback),
    ],
  };
}

export const messageActions = {
  name: 'Message actions',
  tag: 'focsd-message-actions',
  description: describeAi({
    tag: 'focsd-message-actions',
    summary: 'a toolbar for one message: copy, retry and thumbs up or down.',
    markup: '<focsd-message-actions for="msg-1" text="The reply as plain text"></focsd-message-actions>',
    mapping:
      'Feedback → feedback property (up, down or null for none). State → hover and :focus-visible, drawn on Retry; the toolbar is one tab stop. The actions attribute picks which buttons show (copy,retry,feedback).',
  }),
  properties: { Feedback: FEEDBACK, State: STATES },
  guide: {
    intro: 'Feedback shows which thumb is pressed. State shows how a button reacts. In mockups, use Feedback=none and State=default.',
    Feedback: { none: 'No feedback yet', up: 'Marked as a good response', down: 'Marked as a bad response' },
    State: stateLabels(STATES),
  },
  variants: grid({ name: 'Feedback', values: FEEDBACK }, { name: 'State', values: STATES }, tree),
};
