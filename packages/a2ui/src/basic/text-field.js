import { css, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import { literal, html as staticHtml } from 'lit/static-html.js';
import { FocsdA2uiElement } from '../lib/base.js';

/** The Focsd control for each TextField variant (`shortText` is A2UI's default). */
const TEXT_TAGS = {
  shortText: literal`focsd-text-field`,
  longText: literal`focsd-textarea`,
  number: literal`focsd-number-field`,
  obscured: literal`focsd-password-field`,
};

/**
 * A2UI `TextField` rendered with the matching Focsd control. Two-way binding: Focsd fires
 * `input` only for user edits (never for property sets), so writing the model back cannot echo.
 */
export class FocsdA2uiTextField extends FocsdA2uiElement {
  static tagName = 'focsd-a2ui-text-field';
  static styles = css`
    :host {
      display: block;
      align-self: stretch;
      min-inline-size: 0;
    }
  `;

  render() {
    const props = this.controller.props;

    if (!props) return nothing;
    const tag = TEXT_TAGS[props.variant] ?? TEXT_TAGS.shortText;
    const { error, warning, hint } = this.feedback(props);
    const { label, ariaLabel } = this.labelFor(props);

    return staticHtml`<${tag}
      label=${label}
      aria-label=${ariaLabel ?? nothing}
      placeholder=${props.placeholder || nothing}
      .value=${live(props.value ?? '')}
      .error=${error}
      .warning=${warning}
      .hint=${hint}
      ?autosize=${props.variant === 'longText'}
      @input=${(event) => props.setValue?.(event.currentTarget.value)}
    ></${tag}>`;
  }
}
