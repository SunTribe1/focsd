/**
 * focsd-reasoning as Figma variants. Mirrors packages/ai/src/reasoning.js: a quiet disclosure button
 * ("Reasoning", or "Reasoning…" while it streams) over muted plain text with a 3px rule at its start.
 */
import { FONTS, grid, icon, text } from './shared.mjs';
import { describeAi } from './ai-parts.mjs';

const OPEN = ['closed', 'open'];
const STREAMING = ['done', 'streaming'];

/** A typical width; the element fills its container in code. */
const WIDTH = 400;

/** The text width: WIDTH less the body's space-3 padding on each side and the 3px rule. */
const TEXT_WIDTH = 373;

/** The chevron is 1em of the body text; drawn at 16px. */
const CHEVRON_SIZE = 16;

/** border-inline-start: 3px. */
const RULE_WIDTH = 3;

/**
 * The disclosure button.
 * @param {string} open
 * @param {string} streaming
 */
const summary = (open, streaming) => ({
  type: 'frame',
  name: 'summary',
  gap: 'dimension/space-2',
  padX: 'dimension/space-2',
  minHeight: 'dimension/control-height',
  radius: 'dimension/radius-control',
  children: [
    text(streaming === 'streaming' ? 'Reasoning…' : 'Reasoning', { name: 'label', font: FONTS.body, fill: 'color/ink-muted' }),
    // The chevron turns half a turn when open.
    icon(open === 'open' ? 'chevron-up' : 'chevron-down', 'color/ink-muted', CHEVRON_SIZE),
  ],
});

/** The reasoning text. */
const body = {
  type: 'frame',
  name: 'body',
  padX: 'dimension/space-3',
  padY: 'dimension/space-2',
  stroke: { color: 'color/edge-quiet', width: RULE_WIDTH, sides: ['Left'] },
  children: [
    text('The person asked for the release date. The changelog lists 1.1.0 on 1 December, so I will quote it.', {
      name: 'text',
      textProperty: 'Reasoning',
      font: FONTS.body,
      fill: 'color/ink-muted',
      width: TEXT_WIDTH,
    }),
  ],
};

/**
 * The layer tree of one variant.
 * @param {string} open
 * @param {string} streaming
 */
function tree(open, streaming) {
  return {
    type: 'frame',
    name: 'reasoning',
    direction: 'VERTICAL',
    width: WIDTH,
    children: [summary(open, streaming), ...(open === 'open' ? [body] : [])],
  };
}

export const reasoning = {
  name: 'Reasoning',
  tag: 'focsd-reasoning',
  description: describeAi({
    tag: 'focsd-reasoning',
    summary: "the model's reasoning in a disclosure, closed by default.",
    markup: '<focsd-reasoning text="The changelog lists 1.1.0 on 1 December."></focsd-reasoning>',
    mapping:
      'Open → open attribute. Streaming → streaming attribute (the button says "Reasoning…"). Reasoning → text property (plain text).',
  }),
  properties: { Open: OPEN, Streaming: STREAMING },
  guide: {
    intro:
      'Open shows or hides the text. Streaming changes the button while the model thinks. In mockups, use Open=closed and Streaming=done.',
    Open: { closed: 'Closed: the default', open: 'Open: the reasoning text shows' },
    Streaming: { done: 'Done', streaming: 'Streaming: still reasoning' },
  },
  variants: grid({ name: 'Open', values: OPEN }, { name: 'Streaming', values: STREAMING }, tree),
};
