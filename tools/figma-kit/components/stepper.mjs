/**
 * focsd-stepper and focsd-step as Figma variants. Mirrors packages/components/src/focsd-stepper.js
 * and focsd-step.js (the template in packages/primitives/src/nav/step-base.js): a numbered circle and
 * a label per step, with done steps checked and the current step filled.
 */
import { describe, font, FONTS, icon, text } from './shared.mjs';

const STATUSES = ['complete', 'current', 'upcoming'];
const CURRENTS = ['first', 'second', 'third', 'fourth'];

/** The marker: a 1.75rem circle with a 2px border. */
const MARKER_SIZE = 28;
const MARKER_BORDER = 2;

/** The check that replaces the number on a done step. */
const CHECK_SIZE = 16;

/** The current step's label and every marker number use the label weight. */
const LABEL_FONT = font('small', 'label', 'small');

/** Colors per status: [marker fill, marker border, marker ink, label ink]. */
const COLORS = {
  complete: [null, 'color/positive', 'color/positive', 'color/ink'],
  current: ['color/action', 'color/action', 'color/on-action', 'color/ink'],
  upcoming: [null, 'color/edge', 'color/ink-muted', 'color/ink-muted'],
};

/** The stepper's steps: label, text property. */
const STEPS = [
  ['Account', 'Step 1'],
  ['Profile', 'Step 2'],
  ['Billing', 'Step 3'],
  ['Review', 'Step 4'],
];

/**
 * One step: the marker (its number, or a check when done) and the label.
 * @param {string} status
 * @param {{ number?: number, label?: string, textProperty?: string }} [copy]
 */
function stepTree(status, copy = {}) {
  const [fill, edge, ink, labelInk] = COLORS[status];

  const mark =
    status === 'complete'
      ? icon('check', ink, CHECK_SIZE)
      : text(String(copy.number ?? 2), { name: 'number', font: LABEL_FONT, fill: ink });

  return {
    type: 'frame',
    name: 'step',
    gap: 'dimension/space-2',
    padding: { right: 'dimension/space-4' },
    children: [
      {
        type: 'frame',
        name: 'marker',
        width: MARKER_SIZE,
        height: MARKER_SIZE,
        radius: MARKER_SIZE / 2,
        fill,
        stroke: { color: edge, width: MARKER_BORDER },
        children: [mark],
      },
      text(copy.label ?? 'Profile', {
        name: 'label',
        textProperty: copy.textProperty ?? 'Label',
        font: status === 'current' ? LABEL_FONT : FONTS.small,
        fill: labelInk,
      }),
    ],
  };
}

export const step = {
  name: 'Step',
  tag: 'focsd-step',
  description: describe({
    tag: 'focsd-step',
    summary: 'one step in a focsd-stepper.',
    markup: '<focsd-step>Profile</focsd-step>',
    mapping:
      'Status → the status attribute, set by focsd-stepper from its current index. The number counts up in code; edit it here by hand.',
    slug: 'stepper',
  }),
  properties: { Status: STATUSES },
  guide: {
    intro: 'Status shows a step done, in progress or still to come. In mockups, use the Stepper; use Step for a custom layout.',
    Status: { complete: 'Complete: checked', current: 'Current: the step you are on', upcoming: 'Upcoming: not reached yet' },
  },
  variants: STATUSES.map((status) => ({ props: { Status: status }, tree: stepTree(status) })),
};

/**
 * The four steps with one current: earlier steps are complete.
 * @param {string} which
 */
function stepperTree(which) {
  const index = CURRENTS.indexOf(which);
  const statusOf = (i) => (i < index ? 'complete' : i === index ? 'current' : 'upcoming');

  return {
    type: 'frame',
    name: 'stepper',
    gap: 'dimension/space-2',
    children: STEPS.map(([label, textProperty], i) => stepTree(statusOf(i), { number: i + 1, label, textProperty })),
  };
}

export const stepper = {
  name: 'Stepper',
  tag: 'focsd-stepper',
  description: describe({
    tag: 'focsd-stepper',
    summary: 'where you are in a task of several steps.',
    markup:
      '<focsd-stepper label="Sign-up" current="1">\n  <focsd-step>Account</focsd-step>\n  <focsd-step>Profile</focsd-step>\n  <focsd-step>Billing</focsd-step>\n  <focsd-step>Review</focsd-step>\n</focsd-stepper>',
    mapping: 'Current → the current attribute, from 0 (first is 0). Step 1 to Step 4 are the step labels.',
    slug: 'stepper',
  }),
  properties: { Current: CURRENTS },
  guide: {
    intro:
      'Current picks the step you are on; earlier steps show as done. Step 1 to Step 4 are editable text. In mockups, use Current=first.',
    Current: { first: 'First step current', second: 'Second step current', third: 'Third step current', fourth: 'Last step current' },
  },
  variants: CURRENTS.map((which) => ({ props: { Current: which }, tree: stepperTree(which) })),
};
