import { css } from 'lit';
import { FocsdBannerBase } from '@focsd-dev/primitives';
import { defineElement } from '@focsd-dev/primitives/internal';
import { hostStyles } from '@focsd-dev/primitives/styles/shared.js';
import { toneStyles } from '@focsd-dev/primitives/styles/tone.js';
import { closeButtonStyles } from '@focsd-dev/primitives/styles/close.js';

/**
 * Banner: a full-width message across the top of a page or a section, in a tone with its icon.
 */
export class FocsdBanner extends FocsdBannerBase {
  /** @override @type {import('lit').CSSResultGroup} */
  static styles = [
    FocsdBannerBase.styles,
    hostStyles,
    toneStyles,
    closeButtonStyles,
    css`
      :host {
        display: block;
      }
      [part~='banner'] {
        display: grid;
        grid-template-columns: auto 1fr auto;
        align-items: start;
        gap: var(--focsd-space-3);
        padding-block: var(--focsd-space-3);
        padding-inline: var(--focsd-space-4);
        border-block: var(--focsd-border-width) solid var(--_tone-edge);
        background: var(--_tone-tint);
        color: var(--focsd-ink);
        font-size: var(--focsd-text-small-size);
        line-height: var(--focsd-text-small-line-height);
      }
      [part~='icon'] {
        padding-block-start: var(--focsd-space-1);
        color: var(--_tone-ink);
        font-size: 1.25rem;
        line-height: 1;
      }
      [part~='content'] {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        column-gap: var(--focsd-space-3);
        row-gap: var(--focsd-space-2);
        padding-block: var(--focsd-space-1);
      }
      [part~='headline'] {
        margin: 0;
        font-weight: var(--focsd-text-label-weight);
      }
      [part~='body'] {
        flex: 1 1 16rem;
      }
      [part~='actions'] {
        display: flex;
        flex-wrap: wrap;
        gap: var(--focsd-space-2);
      }
      [part~='actions']:not(:has(*)) {
        display: none;
      }
      [part~='banner'] > [part~='close'] {
        margin-block: calc(-1 * var(--focsd-space-1));
      }
      @media (forced-colors: active) {
        [part~='banner'] {
          border-block-color: CanvasText;
        }
      }
    `,
  ];
}

defineElement('focsd-banner', FocsdBanner);
