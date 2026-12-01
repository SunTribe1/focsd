import { css } from 'lit';
import { FocsdCountdownBase } from '@focsd-dev/primitives';
import { defineElement } from '@focsd-dev/primitives/internal';
import { hostStyles } from '@focsd-dev/primitives/styles/shared.js';

/**
 * Countdown: the time left until a moment, one segment per unit, in tabular figures so the width
 * does not jump as it ticks.
 *
 * @cssprop --focsd-countdown-value-size - The numbers' font size (default 1.5em).
 */
export class FocsdCountdown extends FocsdCountdownBase {
  /** @override @type {import('lit').CSSResultGroup} */
  static styles = [
    FocsdCountdownBase.styles,
    hostStyles,
    css`
      :host {
        display: inline-block;
      }
      :host([hidden]) {
        display: none;
      }
      [part~='digits'] {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: var(--focsd-space-3);
      }
      [part~='segment'] {
        white-space: nowrap;
      }
      [part~='value'] {
        font-family: var(--focsd-font-mono);
        font-variant-numeric: tabular-nums;
        font-size: var(--focsd-countdown-value-size, 1.5em);
        font-weight: var(--focsd-text-label-weight);
        line-height: 1.1;
      }
      [part~='unit'] {
        color: var(--focsd-ink-muted);
        font-size: var(--focsd-text-label-size);
      }
    `,
  ];
}

defineElement('focsd-countdown', FocsdCountdown);
