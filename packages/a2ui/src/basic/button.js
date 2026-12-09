import { html, nothing } from 'lit';
import { FocsdA2uiElement } from '../lib/base.js';

/** A2UI Button variants → focsd-button variants. */
const VARIANT = { default: 'plain', primary: 'action', borderless: 'quiet' };

/**
 * A2UI `Button` rendered as `focsd-button`. A failing check disables it; Focsd uses
 * `aria-disabled`, so the button stays focusable and its reason stays discoverable.
 */
export class FocsdA2uiButton extends FocsdA2uiElement {
  static tagName = 'focsd-a2ui-button';

  render() {
    const props = this.controller.props;

    if (!props) return nothing;
    const disabled = props.isValid === false;

    return html`<focsd-button
      variant=${VARIANT[props.variant ?? 'default'] ?? 'plain'}
      ?disabled=${disabled}
      @click=${() => {
        if (!disabled) props.action?.();
      }}
      >${props.child ? this.renderNode(props.child) : nothing}</focsd-button
    >`;
  }
}
