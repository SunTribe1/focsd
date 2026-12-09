/**
 * focsd-prompt-suggestions as Figma variants. Mirrors packages/ai/src/prompt-suggestions.js: up to
 * four bordered buttons that each fill in a prompt. The State property shows the first suggestion
 * at rest, hovered and focused; each suggestion is its own tab stop.
 */
import { border, FOCUS_RING, FONTS, stateLabels, text } from './shared.mjs';
import { describeAi } from './ai-parts.mjs';

const STATES = ['default', 'hover', 'focus'];

/** The suggestions shown, two to a row: the list wraps in code. */
const ROWS = [
  [
    ['Summarize this thread', 'Suggestion 1'],
    ['Draft a reply', 'Suggestion 2'],
  ],
  [
    ['List the open questions', 'Suggestion 3'],
    ['Explain the error', 'Suggestion 4'],
  ],
];

/**
 * One suggestion button.
 * @param {string} label
 * @param {string} textProperty
 * @param {string} state
 */
function suggestion(label, textProperty, state) {
  return {
    type: 'frame',
    name: 'suggestion',
    padX: 'dimension/space-3',
    padY: 'dimension/space-1',
    minHeight: 'dimension/control-height',
    radius: 'dimension/radius-control',
    fill: state === 'hover' ? 'color/surface-sunk' : 'color/surface',
    stroke: border('color/edge'),
    rings: state === 'focus' ? FOCUS_RING : [],
    children: [text(label, { name: 'label', textProperty, font: FONTS.body })],
  };
}

/**
 * The layer tree of one variant: the state applies to the first suggestion.
 * @param {string} state
 */
function tree(state) {
  return {
    type: 'frame',
    name: 'list',
    direction: 'VERTICAL',
    gap: 'dimension/space-2',
    children: ROWS.map((row, r) => ({
      type: 'frame',
      name: 'row',
      gap: 'dimension/space-2',
      children: row.map(([label, property], i) => suggestion(label, property, r === 0 && i === 0 ? state : 'default')),
    })),
  };
}

export const promptSuggestions = {
  name: 'Prompt suggestions',
  tag: 'focsd-prompt-suggestions',
  description: describeAi({
    tag: 'focsd-prompt-suggestions',
    summary: 'up to four buttons that each fill in a prompt.',
    markup: '<focsd-prompt-suggestions></focsd-prompt-suggestions>',
    mapping:
      'Suggestion 1 to Suggestion 4 → the suggestions property, an array set in script (only the first four show). The buttons wrap to fit; here they sit two to a row. State → hover and :focus-visible on one button.',
  }),
  properties: { State: STATES },
  guide: {
    intro: 'State shows how a suggestion reacts; it is drawn on the first one. In mockups, use State=default.',
    State: stateLabels(STATES),
  },
  variants: STATES.map((state) => ({ props: { State: state }, tree: tree(state) })),
};
