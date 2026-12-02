import { A2uiLitElement } from '@a2ui/web_core/universal';
import { labelFromId } from './labels.js';

/**
 * Shared base for every Focsd A2UI adapter.
 *
 * Adapters are light-DOM wrappers (A2UI's default render root): each one renders a `focsd-*`
 * element and points A2UI's accessibility plumbing at it. Focsd forwards `aria-label` and
 * `aria-description` from its host to the inner control, so we never reach into a shadow root
 * (IDREFs do not cross shadow boundaries).
 *
 * Validation messages from A2UI checks are shown by the Focsd control itself (its `error`,
 * `warning` and `hint` properties; see `feedback()`), so this base never renders A2UI's own error block, and passes no checkable state
 * on to A2UI's ARIA helper: Focsd sets `aria-invalid` and the description on the inner control.
 *
 * A2UI evaluates checks immediately, but an error under an empty field the user has not reached
 * yet is noise, so `errorText()` holds it until the field has been left once (`touched`), as
 * Focsd's own validation does. Buttons still disable on a failing check straight away.
 *
 * No instance class fields here or in subclasses: web_core's base uses legacy decorators, and a
 * class field would shadow its reactive accessors. Initialize state in the constructor.
 */
export class FocsdA2uiElement extends A2uiLitElement {
  static properties = { touched: { state: true } };

  constructor() {
    super();
    this.touched = false;
    this.addEventListener('focusout', () => {
      this.touched = true;
    });
  }

  /** `in-row`: this component is an item in a Row, so it sizes to its content along the line. */
  connectedCallback() {
    super.connectedCallback();
    this.toggleAttribute('in-row', this.parentElement?.localName === 'focsd-a2ui-row');
  }

  /** The rendered Focsd element that should carry the accessible name and description. */
  accessibilityTarget() {
    return this.firstElementChild;
  }

  renderValidationErrors() {
    return undefined;
  }

  applyAccessibilityAttributes(accessibility) {
    super.applyAccessibilityAttributes(accessibility, undefined);
  }

  /** `weight` (A2UI's flex-grow inside a Row or Column) applies to the adapter host. */
  willUpdate(changed) {
    super.willUpdate(changed);
    const weight = this.controller?.props?.weight;

    if (weight === undefined) this.style.removeProperty('flex');
    else this.style.flex = String(weight);
  }

  /**
   * Label parts for a control: the payload's visible label, and (only when it gives none) a
   * screen-reader name made from the component id, so a control is never unnamed without adding
   * visible text the agent did not ask for. An explicit `@accessibility.label` still wins.
   * @returns {{ label: string, ariaLabel: string | undefined }}
   */
  labelFor(props) {
    const label = typeof props?.label === 'string' ? props.label.trim() : '';

    return { label, ariaLabel: label ? undefined : labelFromId(this.node?.componentId ?? '') || undefined };
  }

  /** The first validation message to show, or '' (passing, or not yet touched). */
  errorText(props) {
    if (!this.touched || props?.isValid !== false) return '';

    return props.validationErrors?.[0] ?? '';
  }

  /**
   * Every message a control shows, from A2UI's check results. Errors block (and wait until the
   * field is left); `warning` results never block and wait the same way; `info` results are help
   * text, shown at once as the control's hint.
   * @returns {{ error: string, warning: string, hint: string }}
   */
  feedback(props) {
    const failing = (Array.isArray(props?.validationResults) ? props.validationResults : []).filter(
      (result) => result?.valid === false && typeof result.message === 'string',
    );

    const warning = this.touched ? (failing.find((result) => result.severity === 'warning')?.message ?? '') : '';

    const hint = failing
      .filter((result) => result.severity === 'info')
      .map((result) => result.message)
      .join(' ');

    return { error: this.errorText(props), warning, hint };
  }
}
