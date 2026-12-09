import '@focsd-dev/components/focsd-tabs.js';
import '@focsd-dev/components/focsd-tab.js';
import '@focsd-dev/components/focsd-tab-panel.js';
import '@focsd-dev/components/focsd-dialog.js';
import '@focsd-dev/components/focsd-checkbox.js';
import '@focsd-dev/components/focsd-checkbox-group.js';
import '@focsd-dev/components/focsd-radio-group.js';
import '@focsd-dev/components/focsd-radio.js';
import '@focsd-dev/components/focsd-toggle-group.js';
import '@focsd-dev/components/focsd-toggle.js';
import '@focsd-dev/components/focsd-search-field.js';
import '@focsd-dev/components/focsd-slider.js';
import '@focsd-dev/components/focsd-date-field.js';
import '@focsd-dev/components/focsd-time-field.js';
import '@focsd-dev/components/focsd-date-time-picker.js';
import { LocalizeController } from '@focsd-dev/primitives/internal';
import { css, html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import { repeat } from 'lit/directives/repeat.js';
import { literal, html as staticHtml } from 'lit/static-html.js';
import { FocsdA2uiElement } from '../lib/base.js';
import { focsdToIso, isoToFocsd } from '../lib/datetime.js';

const block = css`
  :host {
    display: block;
  }
`;

/** Form controls fill the cross axis, even inside a Column aligned to the centre. */
const control = css`
  :host {
    display: block;
    align-self: stretch;
    min-inline-size: 0;
  }
`;

/**
 * A2UI `Tabs`: `focsd-tabs` (arrow keys, Home/End and roving focus come from Focsd). The
 * selected index is local UI state, as A2UI specifies; only the active tab's child renders.
 */
export class FocsdA2uiTabs extends FocsdA2uiElement {
  static tagName = 'focsd-a2ui-tabs';
  static styles = block;
  static properties = { selectedIndex: { state: true } };

  constructor() {
    super();
    this.selectedIndex = 0;
  }

  render() {
    const props = this.controller.props;

    if (!props) return nothing;
    const tabs = Array.isArray(props.tabs) ? props.tabs : [];
    const selected = Math.min(this.selectedIndex, Math.max(tabs.length - 1, 0));

    return html`<focsd-tabs
      .selected=${selected}
      @change=${(event) => {
        this.selectedIndex = event.currentTarget.selected;
      }}
    >
      ${tabs.map((tab) => html`<focsd-tab>${tab.title ?? ''}</focsd-tab>`)}
      ${tabs.map((tab, i) => html`<focsd-tab-panel>${i === selected && tab.child ? this.renderNode(tab.child) : nothing}</focsd-tab-panel>`)}
    </focsd-tabs>`;
  }
}

/**
 * A2UI `Modal`: the trigger child, and `focsd-dialog` for the content (top layer, focus trap,
 * Escape, focus returned to the trigger). Any click that reaches the trigger opens it, so a
 * trigger Button still runs its own action too. The dialog is named by `@accessibility.label`,
 * else by the trigger's text.
 */
export class FocsdA2uiModal extends FocsdA2uiElement {
  static tagName = 'focsd-a2ui-modal';
  static styles = css`
    :host {
      display: contents;
    }
  `;
  static properties = { open: { state: true } };

  constructor() {
    super();
    this.open = false;
  }

  accessibilityTarget() {
    return this.querySelector('focsd-dialog');
  }

  render() {
    const props = this.controller.props;

    if (!props) return nothing;
    const headline = props.accessibility?.label ?? this.querySelector('.trigger')?.textContent?.trim() ?? '';

    return html`<span
        class="trigger"
        @click=${() => {
          this.open = true;
        }}
        >${props.trigger ? this.renderNode(props.trigger) : nothing}</span
      >
      <focsd-dialog
        headline=${headline}
        .open=${this.open}
        @close=${(event) => {
          if (event.target === event.currentTarget) this.open = false;
        }}
        >${this.open && props.content ? this.renderNode(props.content) : nothing}</focsd-dialog
      >`;
  }
}

/** A2UI `CheckBox`: `focsd-checkbox`, two-way bound to a boolean. */
export class FocsdA2uiCheckBox extends FocsdA2uiElement {
  static tagName = 'focsd-a2ui-check-box';
  static styles = block;

  render() {
    const props = this.controller.props;

    if (!props) return nothing;
    const { label, ariaLabel } = this.labelFor(props);
    const feedback = this.feedback(props);

    return html`<focsd-checkbox
      aria-label=${ariaLabel ?? nothing}
      .checked=${live(Boolean(props.value))}
      .error=${feedback.error}
      .warning=${feedback.warning}
      .hint=${feedback.hint}
      @change=${(event) => props.setValue?.(event.currentTarget.checked)}
      >${label}</focsd-checkbox
    >`;
  }
}

/**
 * A2UI `ChoicePicker`. The model value is always a string array, even for a single choice.
 * - single + checkbox style → `focsd-radio-group`
 * - multiple + checkbox style → `focsd-checkbox-group` of `focsd-checkbox`
 * - chips → `focsd-toggle-group` (single or multiple)
 * `filterable` adds a search field that narrows the options (case-insensitive substring); its
 * label comes from Focsd's translation tables (`filterNamed`, `filterOptions`).
 */
export class FocsdA2uiChoicePicker extends FocsdA2uiElement {
  static tagName = 'focsd-a2ui-choice-picker';
  static styles = css`
    :host {
      display: grid;
      gap: var(--focsd-space-2);
      align-self: stretch;
      min-inline-size: 0;
    }
  `;
  static properties = { filter: { state: true } };

  constructor() {
    super();
    this.filter = '';
    /** Focsd's translation tables, so the filter label follows the page language. */
    this.localize = new LocalizeController(this);
  }

  accessibilityTarget() {
    return this.querySelector('focsd-radio-group, focsd-checkbox-group, focsd-toggle-group');
  }

  /** The options whose label matches the filter text. */
  visibleOptions(props) {
    const query = this.filter.trim().toLocaleLowerCase();
    const options = Array.isArray(props.options) ? props.options : [];

    return query
      ? options.filter((option) =>
          String(option.label ?? '')
            .toLocaleLowerCase()
            .includes(query),
        )
      : options;
  }

  renderFilter(name) {
    return html`<focsd-search-field
      label=${name ? this.localize.term('filterNamed', name) : this.localize.term('filterOptions')}
      .value=${live(this.filter)}
      @input=${(event) => {
        this.filter = event.currentTarget.value;
      }}
    ></focsd-search-field>`;
  }

  renderChips({ options, selected, multiple, label, ariaLabel, error, warning, hint, set }) {
    return html`<focsd-toggle-group
      label=${label || nothing}
      aria-label=${ariaLabel ?? nothing}
      type=${multiple ? 'multiple' : 'single'}
      .value=${live(selected.join(','))}
      .error=${error} .warning=${warning} .hint=${hint}
      @change=${(event) => set(toArray(event.currentTarget.value))}
      >${repeat(
        options,
        (option) => option.value,
        (option) => html`<focsd-toggle value=${option.value}>${option.label}</focsd-toggle>`,
      )}</focsd-toggle-group
    >`;
  }

  renderCheckboxes({ options, selected, label, ariaLabel, error, warning, hint, set }) {
    const toggle = (value, checked) => set(checked ? [...selected.filter((v) => v !== value), value] : selected.filter((v) => v !== value));

    return html`<focsd-checkbox-group label=${label || nothing} aria-label=${ariaLabel ?? nothing} .error=${error} .warning=${warning} .hint=${hint}
      >${repeat(
        options,
        (option) => option.value,
        (option) => html`<focsd-checkbox
          value=${option.value}
          .checked=${live(selected.includes(option.value))}
          @change=${(event) => toggle(option.value, event.currentTarget.checked)}
          >${option.label}</focsd-checkbox
        >`,
      )}</focsd-checkbox-group
    >`;
  }

  renderRadios({ options, selected, label, ariaLabel, error, warning, hint, set }) {
    return html`<focsd-radio-group
      label=${label || nothing}
      aria-label=${ariaLabel ?? nothing}
      .value=${live(selected[0] ?? '')}
      .error=${error} .warning=${warning} .hint=${hint}
      @change=${(event) => set(event.currentTarget.value ? [event.currentTarget.value] : [])}
      >${repeat(
        options,
        (option) => option.value,
        (option) => html`<focsd-radio value=${option.value}>${option.label}</focsd-radio>`,
      )}</focsd-radio-group
    >`;
  }

  render() {
    const props = this.controller.props;

    if (!props) return nothing;
    const { label, ariaLabel } = this.labelFor(props);

    const view = {
      options: this.visibleOptions(props),
      selected: toArray(props.value),
      multiple: props.variant === 'multipleSelection',
      label,
      ariaLabel,
      ...this.feedback(props),
      set: (values) => props.setValue?.(values),
    };

    const filter = props.filterable ? this.renderFilter(label || ariaLabel || '') : nothing;

    if (props.displayStyle === 'chips') return html`${filter}${this.renderChips(view)}`;

    return html`${filter}${view.multiple ? this.renderCheckboxes(view) : this.renderRadios(view)}`;
  }
}

/** A string, an array or nothing → a string array (A2UI's ChoicePicker value shape). */
function toArray(value) {
  if (Array.isArray(value)) return value.map(String);

  if (typeof value === 'string' && value !== '') return value.split(',');

  return [];
}

/**
 * A2UI `Slider`: `focsd-slider`. `steps` is a count of divisions, so step = (max − min) / steps.
 * Focsd announces the value text, which A2UI's stock slider does not.
 */
export class FocsdA2uiSlider extends FocsdA2uiElement {
  static tagName = 'focsd-a2ui-slider';
  static styles = control;

  render() {
    const props = this.controller.props;

    if (!props) return nothing;
    const min = Number(props.min ?? 0);
    const max = Number(props.max ?? 100);
    // Without `steps` A2UI allows any decimal value: use a hundredth of the range.
    const step = props.steps ? (max - min) / Number(props.steps) : (max - min) / 100;
    const { label, ariaLabel } = this.labelFor(props);
    const feedback = this.feedback(props);

    return html`<focsd-slider
      label=${label || nothing}
      aria-label=${ariaLabel ?? nothing}
      .min=${min}
      .max=${max}
      .step=${step}
      .value=${live(Number(props.value ?? min))}
      .error=${feedback.error}
      .warning=${feedback.warning}
      .hint=${feedback.hint}
      @input=${(event) => props.setValue?.(Number(event.currentTarget.value))}
    ></focsd-slider>`;
  }
}

/** The Focsd field for each DateTimeInput mode. */
const DATE_TIME_TAGS = {
  datetime: literal`focsd-date-time-picker`,
  time: literal`focsd-time-field`,
  date: literal`focsd-date-field`,
};

/**
 * A2UI `DateTimeInput`: date and time → `focsd-date-time-picker`; time only → `focsd-time-field`;
 * otherwise (date only, or neither flag set, which A2UI leaves open) → `focsd-date-field`.
 */
export class FocsdA2uiDateTimeInput extends FocsdA2uiElement {
  static tagName = 'focsd-a2ui-date-time-input';
  static styles = control;

  render() {
    const props = this.controller.props;

    if (!props) return nothing;
    const mode = props.enableDate && props.enableTime ? 'datetime' : props.enableTime ? 'time' : 'date';
    const { label, ariaLabel } = this.labelFor(props);
    const { error, warning, hint } = this.feedback(props);

    return staticHtml`<${DATE_TIME_TAGS[mode]}
      label=${label || nothing}
      aria-label=${ariaLabel ?? nothing}
      min=${isoToFocsd(props.min, mode) || nothing}
      max=${isoToFocsd(props.max, mode) || nothing}
      .value=${live(isoToFocsd(props.value, mode))}
      .error=${error}
      .warning=${warning}
      .hint=${hint}
      @change=${(event) => props.setValue?.(focsdToIso(event.currentTarget.value))}
    ></${DATE_TIME_TAGS[mode]}>`;
  }
}
