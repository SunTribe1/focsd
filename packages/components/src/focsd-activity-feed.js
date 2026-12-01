import { css } from 'lit';
import { FocsdActivityFeedBase } from '@focsd-dev/primitives';
import { defineElement } from '@focsd-dev/primitives/internal';
import { hostStyles } from '@focsd-dev/primitives/styles/shared.js';
import './focsd-activity-item.js';

/**
 * Activity feed: a list of events, separated by quiet rules.
 */
export class FocsdActivityFeed extends FocsdActivityFeedBase {
  /** @override @type {import('lit').CSSResultGroup} */
  static styles = [
    FocsdActivityFeedBase.styles,
    hostStyles,
    css`
      :host {
        display: block;
      }
      [part~='list'] {
        display: grid;
        gap: var(--focsd-space-3);
      }
      ::slotted(:not(:first-child)) {
        padding-block-start: var(--focsd-space-3);
        border-block-start: var(--focsd-border-width) solid var(--focsd-edge-quiet);
      }
    `,
  ];
}

defineElement('focsd-activity-feed', FocsdActivityFeed);
