import '@focsd-dev/components/focsd-card.js';
import '@focsd-dev/components/focsd-separator.js';
import '@focsd-dev/components/focsd-image.js';
import '@focsd-dev/components/focsd-icon.js';
import { sanitizeMediaUrl } from '@a2ui/web_core/universal';
import { css, html, nothing, svg } from 'lit';
import { FocsdA2uiElement } from '../lib/base.js';
import { A2UI_ICON_LIBRARY, isA2uiIconName, registerA2uiIcons } from '../lib/icons.js';
import { humanize } from '../lib/labels.js';

/** A2UI `Card`: `focsd-card` (outlined, so nested cards stay distinct), one child. */
export class FocsdA2uiCard extends FocsdA2uiElement {
  static tagName = 'focsd-a2ui-card';
  static styles = css`
    :host {
      display: block;
    }
  `;

  render() {
    const props = this.controller.props;

    if (!props) return nothing;

    return html`<focsd-card variant="outlined">${props.child ? this.renderNode(props.child) : nothing}</focsd-card>`;
  }
}

/** A2UI `Divider`: `focsd-separator`. */
export class FocsdA2uiDivider extends FocsdA2uiElement {
  static tagName = 'focsd-a2ui-divider';
  static styles = css`
    :host {
      display: block;
    }
    :host([axis='vertical']) {
      align-self: stretch;
    }
  `;

  updated(changed) {
    super.updated(changed);

    if (this.controller.props?.axis === 'vertical') this.setAttribute('axis', 'vertical');
    else this.removeAttribute('axis');
  }

  render() {
    const props = this.controller.props;

    if (!props) return nothing;

    return html`<focsd-separator orientation=${props.axis === 'vertical' ? 'vertical' : 'horizontal'}></focsd-separator>`;
  }
}

/** A2UI `Image.fit` → CSS object-fit (focsd-image reads `--focsd-image-fit`). */
const FIT = { contain: 'contain', cover: 'cover', fill: 'fill', none: 'none', scaleDown: 'scale-down' };

/**
 * A2UI `Image`: `focsd-image`, with A2UI's URL rule (http, https, data or relative only;
 * anything else renders nothing). `description` is the alt text; without one the image is
 * decorative (`alt=""`). Sizes follow A2UI's variants.
 */
export class FocsdA2uiImage extends FocsdA2uiElement {
  static tagName = 'focsd-a2ui-image';
  static styles = css`
    :host {
      display: block;
      inline-size: 100%;
    }
    /* No variant: a medium picture in a column; a thumbnail inside a Row (a track or list row). */
    :host(:not([variant])) {
      max-inline-size: 18.75rem;
    }
    :host([in-row]:not([variant])) {
      flex: none;
      inline-size: 3rem;
      block-size: 3rem;
    }
    :host([variant='icon']) {
      inline-size: 1.5rem;
      block-size: 1.5rem;
    }
    :host([variant='avatar']) {
      inline-size: 2.5rem;
      block-size: 2.5rem;
    }
    :host([variant='avatar']) focsd-image::part(frame),
    :host([variant='avatar']) focsd-image::part(image) {
      border-radius: 50%;
    }
    :host([variant='smallFeature']) {
      inline-size: 6.25rem;
      block-size: 6.25rem;
    }
    :host([variant='mediumFeature']) {
      max-inline-size: 18.75rem;
    }
    :host([variant='largeFeature']) focsd-image {
      max-block-size: 25rem;
    }
    :host([variant='header']) {
      block-size: 12.5rem;
    }
    :host focsd-image {
      inline-size: 100%;
      block-size: 100%;
    }
  `;

  accessibilityTarget() {
    return null;
  }

  updated(changed) {
    super.updated(changed);
    // Only a variant the payload names sets a size; without one the image fills its column.
    const variant = this.controller.props?.variant;

    if (variant) this.setAttribute('variant', variant);
    else this.removeAttribute('variant');
  }

  render() {
    const props = this.controller.props;

    if (!props) return nothing;
    const src = sanitizeMediaUrl(props.url);

    if (!src) return nothing;
    const fit = FIT[props.fit ?? (props.variant === 'header' ? 'cover' : 'fill')] ?? 'fill';
    const alt = props.accessibility?.label ?? props.description ?? '';

    return html`<focsd-image src=${src} alt=${alt} style=${`--focsd-image-fit: ${fit}`}></focsd-image>`;
  }
}

/**
 * A2UI `Icon`: `focsd-icon` from the bundled A2UI icon library (names only, never a URL), or an
 * inline `svgPath`. Decorative unless `@accessibility.label` names it, or unless it is the only
 * content of a button: then it names the button from its icon ("skipNext" → "Skip next"), since
 * agents often send icon-only buttons without a label.
 */
export class FocsdA2uiIcon extends FocsdA2uiElement {
  static tagName = 'focsd-a2ui-icon';
  static styles = css`
    /* One size for the box and the glyph, centered, so the icon sits in the middle of a button.
       24px by default (A2UI's icon size), 20px inside a button, where it sits next to 14px text. */
    :host {
      --focsd-a2ui-icon-size: 1.5rem;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: none;
      inline-size: var(--focsd-a2ui-icon-size);
      block-size: var(--focsd-a2ui-icon-size);
      color: inherit;
      vertical-align: middle;
    }
    :host([in-button]) {
      --focsd-a2ui-icon-size: 1.25rem;
    }
    :host focsd-icon {
      --focsd-icon-size: var(--focsd-a2ui-icon-size);
      display: flex;
      line-height: 0;
    }
    :host svg {
      display: block;
      inline-size: 100%;
      block-size: 100%;
    }
  `;
  static properties = { soleButtonContent: { state: true } };

  constructor() {
    super();
    this.soleButtonContent = false;
    registerA2uiIcons();
  }

  accessibilityTarget() {
    return null;
  }

  connectedCallback() {
    super.connectedCallback();
    this.toggleAttribute('in-button', Boolean(this.closest('focsd-button')));
    // Siblings render in the same frame; check once they have, outside this update cycle.
    requestAnimationFrame(() => this.#checkSoleButtonContent());
  }

  updated(changed) {
    super.updated(changed);

    if (changed.has('node')) requestAnimationFrame(() => this.#checkSoleButtonContent());
  }

  #checkSoleButtonContent() {
    const button = this.closest('focsd-button');
    this.toggleAttribute('in-button', Boolean(button));
    this.soleButtonContent = Boolean(button) && !button.textContent.trim() && button.querySelectorAll('focsd-a2ui-icon').length === 1;
  }

  render() {
    const props = this.controller.props;

    if (!props) return nothing;
    const name = props.name;
    const inferred = this.soleButtonContent && typeof name === 'string' ? humanize(name) : '';
    const label = props.accessibility?.label ?? inferred;

    if (name && typeof name === 'object' && typeof name.svgPath === 'string') {
      return html`<svg viewBox="0 0 24 24" fill="currentColor" role=${label ? 'img' : nothing} aria-label=${label || nothing} aria-hidden=${label ? nothing : 'true'}>
        ${svg`<path d=${name.svgPath}></path>`}
      </svg>`;
    }

    if (!isA2uiIconName(name)) return nothing;

    return html`<focsd-icon library=${A2UI_ICON_LIBRARY} name=${name} label=${label}></focsd-icon>`;
  }
}

/**
 * A2UI `Video`: a native player with controls. A2UI has no captions field, so this cannot meet
 * WCAG 1.2.2 on its own; agents should prefer a component that carries captions (plan D5).
 */
export class FocsdA2uiVideo extends FocsdA2uiElement {
  static tagName = 'focsd-a2ui-video';
  static styles = css`
    :host {
      display: block;
      inline-size: 100%;
    }
    :host video {
      display: block;
      inline-size: 100%;
      border-radius: var(--focsd-radius-control);
    }
  `;

  accessibilityTarget() {
    return this.querySelector('video');
  }

  render() {
    const props = this.controller.props;

    if (!props) return nothing;
    const src = sanitizeMediaUrl(props.url);

    if (!src) return nothing;
    const poster = sanitizeMediaUrl(props.posterUrl) || nothing;

    return html`<video controls preload="metadata" src=${src} poster=${poster}></video>`;
  }
}

/** A2UI `AudioPlayer`: a native player with controls, named by its visible description. */
export class FocsdA2uiAudioPlayer extends FocsdA2uiElement {
  static tagName = 'focsd-a2ui-audio-player';
  static styles = css`
    :host {
      display: grid;
      gap: var(--focsd-space-1);
      inline-size: 100%;
    }
    :host audio {
      inline-size: 100%;
    }
    :host .description {
      color: var(--focsd-ink-muted);
      font-size: var(--focsd-text-small-size);
    }
  `;

  accessibilityTarget() {
    return this.querySelector('audio');
  }

  render() {
    const props = this.controller.props;

    if (!props) return nothing;
    const src = sanitizeMediaUrl(props.url);

    if (!src) return nothing;
    const descriptionId = `${this.domId}-description`;

    return html`${props.description ? html`<span class="description" id=${descriptionId}>${props.description}</span>` : nothing}
      <audio controls preload="metadata" src=${src} aria-labelledby=${props.description ? descriptionId : nothing}></audio>`;
  }
}
