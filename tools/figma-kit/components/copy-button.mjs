/**
 * focsd-copy-button as Figma variants. Mirrors packages/components/src/focsd-copy-button.js and
 * packages/primitives/src/button/copy-button-base.js: a transparent square button whose icon turns
 * to a check once copied, or an alert when copying failed. The "Copied" words are announced, not shown.
 */
import { describe, FOCUS_RING, grid, stateLabels } from './shared.mjs';

const STATUSES = ['ready', 'copied', 'failed'];
const STATES = ['default', 'hover', 'focus'];

/** font-size: 1.1rem; the icon is 1em of it. */
const ICON_SIZE = 18;

/** The icon per status, as in copy-button-base.js. */
const ICONS = { ready: 'copy', copied: 'check', failed: 'alert-circle' };

/**
 * The layer tree of one variant.
 * @param {string} status
 * @param {string} state
 */
const tree = (status, state) => ({
  type: 'frame',
  name: 'button',
  minWidth: 'dimension/control-height',
  minHeight: 'dimension/control-height',
  radius: 'dimension/radius-control',
  fill: state === 'hover' ? 'color/surface-sunk' : null,
  rings: state === 'focus' ? FOCUS_RING : [],
  children: [{ type: 'icon', name: ICONS[status], color: 'color/ink', size: ICON_SIZE }],
});

export const copyButton = {
  name: 'Copy button',
  tag: 'focsd-copy-button',
  description: describe({
    tag: 'focsd-copy-button',
    summary: 'an icon button that copies text and tells screen readers it did.',
    markup: '<focsd-copy-button value="npm i @focsd-dev/components" label="Copy install command"></focsd-copy-button>',
    mapping:
      'Status → shown for two seconds after a click (copied, or failed when the clipboard refuses). State → hover and :focus-visible. The text comes from value, or from the element named by from.',
    slug: 'copy-button',
  }),
  properties: { Status: STATUSES, State: STATES },
  guide: {
    intro: 'Status shows the icon before and after a copy. State shows how it reacts. In mockups, use Status=ready.',
    Status: { ready: 'Ready: copy icon', copied: 'Copied: check, for two seconds', failed: 'Failed: the clipboard refused' },
    State: stateLabels(STATES),
  },
  variants: grid({ name: 'Status', values: STATUSES }, { name: 'State', values: STATES }, tree),
};
