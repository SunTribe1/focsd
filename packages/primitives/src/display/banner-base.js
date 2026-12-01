import { html, nothing } from 'lit';
import { FocsdElement } from '../internal/focsd-element.js';
import { icon, iconSvg } from '../internal/icons.js';
import { slottedIconBox } from '../internal/icon-slot.js';
import { uid } from '../internal/id.js';

/** @typedef {import('../internal/types.js').Tone} Tone */

/** @type {Record<string, string | undefined>} */
const TONE_ICON = { neutral: 'info', info: 'info', positive: 'check', caution: 'alert-triangle', critical: 'alert-circle' };

/**
 * Banner: a page-level message across the top of a page or a section, such as scheduled
 * maintenance or a trial that ends soon. It is a named region landmark (`role="region"`), so people
 * can jump to it, and it is not a live region: it is there when the page loads. To announce a banner
 * that appears later, call `announce()` from your code. Tones match `focsd-alert`, each with its own
 * icon, so color is never the only signal.
 *
 * `closable` adds a dismiss button. It fires a cancelable `focsd-dismiss`, then hides the banner.
 * Remembering the dismissal (in storage or on the server) is the app's job: listen for the event.
 *
 * @slot - The message.
 * @slot actions - Buttons or links for the banner.
 * @slot icon - Any icon markup (an SVG, an icon component, an icon-font element) instead of the tone's icon.
 * @fires focsd-dismiss - Fired when the dismiss button is pressed, before the banner hides; cancel it to keep the banner.
 * @csspart banner - The region.
 * @csspart icon - The icon element.
 * @csspart content - The headline, the message and the actions.
 * @csspart headline - The headline element.
 * @csspart body - The message element.
 * @csspart actions - The actions element.
 * @csspart close - The dismiss (×) button, with `closable`.
 */
export class FocsdBannerBase extends FocsdElement {
  /** @override @type {import('lit').CSSResultGroup} */
  static styles = [FocsdElement.styles, slottedIconBox];

  /** @override @type {import('lit').PropertyDeclarations} */
  static properties = {
    tone: { reflect: true },
    headline: {},
    label: {},
    icon: {},
    iconLibrary: { attribute: 'icon-library' },
    closable: { type: Boolean },
  };

  #headlineId = uid('focsd-banner-headline');

  constructor() {
    super();
    /** @type {Tone} The banner's tone: sets its color and icon. */
    this.tone = 'neutral';
    /** A short heading shown before the message; it also names the region when `label` is empty. */
    this.headline = '';
    /** The region's accessible name. Defaults to the headline, else "Announcement". */
    this.label = '';
    /** An icon in place of the tone's: a name from the default icon library (or `icon-library`). For any other icon kit, use `slot="icon"`. */
    this.icon = '';
    /** The registered icon library `icon` comes from; empty for the default. */
    this.iconLibrary = '';
    /** Adds a dismiss (×) button. Pressing it fires a cancelable `focsd-dismiss`, then hides the banner. */
    this.closable = false;
  }

  /** The region's name, as text: `label`, else the headline, else the default term. */
  #name() {
    return this.label || this.headline || this.localize.term('banner');
  }

  #onDismiss = () => {
    if (this.dispatchEvent(new Event('focsd-dismiss', { bubbles: true, cancelable: true }))) this.hidden = true;
  };

  /** @override */
  render() {
    const byHeadline = !this.label && this.headline;

    return html`<section
      part="banner"
      aria-label=${byHeadline ? nothing : this.#name()}
      aria-labelledby=${byHeadline ? this.#headlineId : nothing}
    >
      <span part="icon" aria-hidden="true"
        ><slot name="icon"
          >${this.icon ? icon({ name: this.icon, library: this.iconLibrary || undefined }, 'svg') : iconSvg(TONE_ICON[this.tone] ?? 'info')}</slot
        ></span
      >
      <div part="content">
        ${this.headline ? html`<p part="headline" id=${this.#headlineId}>${this.headline}</p>` : nothing}
        <div part="body"><slot></slot></div>
        <div part="actions"><slot name="actions"></slot></div>
      </div>
      ${
        this.closable
          ? html`<button part="close" type="button" aria-label=${this.localize.term('closeNamed', this.#name())} @click=${this.#onDismiss}>
              ${iconSvg('x')}
            </button>`
          : nothing
      }
    </section>`;
  }
}
