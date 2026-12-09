/**
 * focsd-tour as Figma variants. Mirrors packages/components/src/focsd-tour.js: a step panel on the
 * floating surface (packages/primitives/src/styles/surface.js) and the spotlight that dims the page
 * around the step's target. The panel's buttons match Button, so they are Button instances.
 */
import { buttonInstance } from './overlay-parts.mjs';
import { border, describe, font, FONTS, grid, text } from './shared.mjs';

const STEPS = ['first', 'middle', 'last'];
const VIEWS = ['panel', 'spotlight'];

/** A panel under the 22rem maximum. */
const PANEL_WIDTH = 320;

/** The stand-in page and where the spotlit target sits on it, in pixels. */
const PAGE = { width: 440, height: 340 };
const TARGET = { x: 32, y: 32 };

/** The target frame is a 36px button plus space-1 around it; the panel sits space-2 below. */
const PANEL_Y = 88;

/** Per step: the progress text and whether Back shows; the last step says Finish. */
const STEP = {
  first: ['Step 1 of 3', false, 'Next'],
  middle: ['Step 2 of 3', true, 'Next'],
  last: ['Step 3 of 3', true, 'Finish'],
};

/**
 * The step panel: progress, title, body and actions, space-2 apart, in small text.
 * @param {string} step
 */
function panel(step) {
  const [progress, back, next] = STEP[step];

  return {
    type: 'frame',
    name: 'panel',
    direction: 'VERTICAL',
    width: PANEL_WIDTH,
    gap: 'dimension/space-2',
    padX: 'dimension/space-4',
    padY: 'dimension/space-4',
    radius: 'dimension/radius-surface',
    fill: 'color/surface-raised',
    stroke: border('color/edge'),
    children: [
      text(progress, { name: 'progress', font: FONTS.small, fill: 'color/ink-muted' }),
      text('Start a project', { name: 'title', textProperty: 'Title', font: font('body', 'label', 'body'), fillWidth: true }),
      text('Projects keep files, tasks and people together. Create one for each client.', {
        name: 'body',
        textProperty: 'Body',
        font: FONTS.small,
        fillWidth: true,
      }),
      {
        type: 'frame',
        name: 'actions',
        direction: 'HORIZONTAL',
        align: 'SPACE_BETWEEN',
        padding: { top: 'dimension/space-2' },
        fillWidth: true,
        children: [
          {
            type: 'frame',
            name: 'steps',
            gap: 'dimension/space-2',
            children: [...(back ? [buttonInstance('plain', 'Back')] : []), buttonInstance('action', next)],
          },
          buttonInstance('plain', 'Skip tour'),
        ],
      },
    ],
  };
}

/**
 * The panel alone, or on the dimmed page under its spotlit target.
 * @param {string} step
 * @param {string} view
 */
function tree(step, view) {
  if (view === 'panel') return panel(step);

  return {
    type: 'frame',
    name: 'page',
    ...PAGE,
    // The spotlight dims the page with ink at 45%; the scrim token is the closest match.
    fill: 'color/scrim',
    clip: true,
    children: [
      {
        type: 'frame',
        name: 'spotlight',
        padX: 'dimension/space-1',
        padY: 'dimension/space-1',
        radius: 'dimension/radius-control',
        fill: 'color/ground',
        absolute: true,
        ...TARGET,
        children: [buttonInstance('action', 'New project')],
      },
      { ...panel(step), absolute: true, x: TARGET.x, y: PANEL_Y },
    ],
  };
}

export const tour = {
  name: 'Tour',
  tag: 'focsd-tour',
  description: describe({
    tag: 'focsd-tour',
    summary: 'a guided walk through the interface, one step panel at a time next to its target.',
    markup:
      "<focsd-tour id=\"intro\"></focsd-tour>\n<script>\n  intro.steps = [{ target: '#new-project', title: 'Start a project', body: 'Projects keep files together.' }];\n  intro.start();\n</script>",
    mapping:
      "Step picks the first, a middle or the last step (Back hides on the first; Next becomes Finish on the last). Title and Body → each step's title and body. View=spotlight → the page dimmed around the target. The shadow is not drawn.",
    slug: 'tour',
  }),
  properties: { Step: STEPS, View: VIEWS },
  guide: {
    intro: 'Step sets the buttons for where the person is in the tour; View adds the spotlit page. In mockups, use View=spotlight.',
    Step: { first: 'First step: no Back', middle: 'A middle step', last: 'Last step: Finish' },
    View: { panel: 'Panel only', spotlight: 'With the spotlight on its target' },
  },
  variants: grid({ name: 'Step', values: STEPS }, { name: 'View', values: VIEWS }, tree),
};
