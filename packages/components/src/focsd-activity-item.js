import { css } from 'lit';
import { FocsdActivityItemBase } from '@focsd-dev/primitives';
import { defineElement } from '@focsd-dev/primitives/internal';
import { hostStyles } from '@focsd-dev/primitives/styles/shared.js';
import { toneStyles } from '@focsd-dev/primitives/styles/tone.js';
import './focsd-avatar.js';
import './focsd-relative-time.js';

/**
 * Activity item: the actor's avatar, the sentence and the time, with the event's icon on the avatar.
 */
export class FocsdActivityItem extends FocsdActivityItemBase {
  /** @override @type {import('lit').CSSResultGroup} */
  static styles = [
    FocsdActivityItemBase.styles,
    hostStyles,
    toneStyles,
    css`
      :host {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: var(--focsd-space-3);
        align-items: start;
        font-size: var(--focsd-text-small-size);
        line-height: var(--focsd-text-small-line-height);
      }
      [part~='media'] {
        position: relative;
        display: grid;
        place-items: center;
        min-inline-size: 1.75rem;
      }
      /* Without an avatar the icon stands alone in a square; with one it sits on the avatar's corner. */
      span[part~='icon'] {
        display: inline-grid;
        place-items: center;
        inline-size: 1.75rem;
        block-size: 1.75rem;
        border: var(--focsd-border-width) solid var(--_tone-edge);
        border-radius: var(--focsd-radius-tag);
        background: var(--_tone-tint);
        color: var(--_tone-ink);
        font-size: 0.875rem;
      }
      [part~='avatar'] + span[part~='icon'] {
        position: absolute;
        inset-block-end: -0.25rem;
        inset-inline-end: -0.375rem;
        inline-size: 1rem;
        block-size: 1rem;
        border-radius: 50%;
        background: var(--focsd-surface);
        font-size: 0.625rem;
      }
      [part~='content'] {
        display: grid;
        gap: var(--focsd-space-1);
        min-inline-size: 0;
      }
      [part~='text'] {
        margin: 0;
        overflow-wrap: anywhere;
      }
      [part~='actor'] {
        font-weight: var(--focsd-text-label-weight);
      }
      [part~='time'] {
        color: var(--focsd-ink-muted);
        font-size: var(--focsd-text-label-size);
      }
    `,
  ];
}

defineElement('focsd-activity-item', FocsdActivityItem);
