import { css, html, nothing } from 'lit';
import { FocsdA2uiElement } from '../lib/base.js';
import { renderMarkdown } from '../lib/markdown.js';

/**
 * A2UI `Text`: A2UI's safe Markdown subset (see lib/markdown.js) in Focsd's type roles. Color
 * is inherited, so a Text inside a Button takes the button's own color.
 */
export class FocsdA2uiText extends FocsdA2uiElement {
  static tagName = 'focsd-a2ui-text';
  static styles = css`
    :host {
      display: block;
      color: inherit;
      font-family: var(--focsd-font-sans);
      font-size: var(--focsd-text-body-size);
      font-weight: var(--focsd-text-body-weight);
      line-height: var(--focsd-text-body-line-height);
      letter-spacing: var(--focsd-text-body-tracking);
      /* In a narrow column (a weighted Row cell), a long number or word wraps instead of running
         into the next cell. */
      min-inline-size: 0;
      overflow-wrap: anywhere;
    }
    :host([variant='caption']) {
      color: var(--focsd-ink-muted);
      font-size: var(--focsd-text-small-size);
      line-height: var(--focsd-text-small-line-height);
    }
    :host :is(p, ul, ol, h2, h3, h4, h5, h6) {
      margin: 0;
    }
    :host :is(p, ul, ol, h2, h3, h4, h5, h6) + :is(p, ul, ol, h2, h3, h4, h5, h6) {
      margin-block-start: var(--focsd-space-2);
    }
    :host :is(ul, ol) {
      padding-inline-start: 1.25em;
    }
    :host li + li {
      margin-block-start: var(--focsd-space-1);
    }
    /* A type scale, not one size: "#" (h2) is a heading, "##" a subheading, "###" a card title,
       deeper levels bold body text. Agent UI sits inside an app, so it never reaches page-title size. */
    :host :is(h2, h3, h4, h5, h6) {
      color: var(--focsd-ink);
      font-weight: var(--focsd-text-subheading-weight);
      letter-spacing: var(--focsd-text-subheading-tracking);
      line-height: var(--focsd-text-subheading-line-height);
    }
    :host h2 {
      font-size: var(--focsd-text-heading-size);
      font-weight: var(--focsd-text-heading-weight);
      letter-spacing: var(--focsd-text-heading-tracking);
      line-height: var(--focsd-text-heading-line-height);
    }
    :host h3 {
      font-size: var(--focsd-text-subheading-size);
    }
    :host h4 {
      font-size: 1.125rem;
    }
    :host :is(h5, h6) {
      font-size: inherit;
    }
    :host code {
      font-family: var(--focsd-font-mono);
      font-size: 0.9em;
    }
  `;

  /** Plain text carries no target; an explicit label names the host as a group. */
  accessibilityTarget() {
    return null;
  }

  updated(changed) {
    super.updated(changed);
    this.toggleAttribute('variant', false);

    if (this.controller.props?.variant === 'caption') this.setAttribute('variant', 'caption');
  }

  render() {
    const props = this.controller.props;

    if (!props) return nothing;

    return html`${renderMarkdown(props.text)}`;
  }
}
