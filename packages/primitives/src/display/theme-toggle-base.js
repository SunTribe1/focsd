import { html } from 'lit';
import { icon, registerPathIconLibrary } from '../internal/icons.js';
import { FocsdThemeChoiceBase } from './theme-choice-base.js';

/** @typedef {'light' | 'dark' | 'system' | 'contrast'} ThemeChoice */
/** @typedef {{ setTheme(theme: string, root?: Element): void, clearTheme(root?: Element): void }} ThemeApi */

/** Option icons (24×24 strokes), drawn as the `focsd-theme` icon library; apps can replace it with `registerIconLibrary`. */
// Tabler sun, moon, device-desktop and contrast icons. From Tabler Icons, MIT License, Copyright (c) 2020-2026 Paweł Kuna; full text in LICENSE-tabler.txt in this package.
registerPathIconLibrary('focsd-theme', {
  light: 'M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0M3 12h1m8-9v1m8 8h1m-9 8v1m-6.4-15.4l.7 .7m12.1-.7l-.7 .7m0 11.4l.7 .7m-12.1-.7l-.7 .7',
  dark: 'M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1-8.313-12.454l0 .008',
  system: 'M3 5a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-16a1 1 0 0 1-1-1v-10M7 20h10M9 16v4M15 16v4',
  contrast: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 17a5 5 0 0 0 0-10v10',
});

const TERMS = /** @type {const} */ ({
  light: 'themeLight',
  dark: 'themeDark',
  system: 'themeSystem',
  contrast: 'themeContrast',
});

/**
 * Theme toggle: a radio group of Light, Dark, System and High contrast
 * that sets `data-focsd-theme` on the target, or removes it for System, and remembers the choice.
 *
 * @fires change - Fired when the user picks a theme; read `value`.
 * @csspart group - The radio group.
 * @csspart option - Each option.
 * @csspart option-checked - The checked option.
 * @csspart icon - The icon in each option.
 * @csspart label - The text of each option.
 */
export class FocsdThemeToggleBase extends FocsdThemeChoiceBase {
  /** @override @type {import('lit').PropertyDeclarations} */
  static properties = {
    ...FocsdThemeChoiceBase.properties,
    value: { reflect: true },
    labelDisplay: { attribute: 'label-display', reflect: true },
  };

  /** @override */
  static storageKey = 'theme';

  /** @override */
  static groupTerm = 'colorTheme';

  /**
   * The theme functions of `@focsd-dev/tokens`, set by the styled element.
   * @type {ThemeApi | null}
   */
  static themeApi = null;

  constructor() {
    super();
    /** @type {ThemeChoice} The checked theme; `system` follows the operating system. Setting it applies the theme to the target without storing it. */
    this.value = 'system';
    /** @type {'shown' | 'hidden'} Show each option's text beside its icon (`shown`, default), or icons only with the text kept for assistive technology (`hidden`), for a compact header. */
    this.labelDisplay = 'shown';
  }

  get #api() {
    return /** @type {typeof FocsdThemeToggleBase} */ (this.constructor).themeApi;
  }

  /** @override */
  options() {
    return ['light', 'dark', 'system', 'contrast'].map((value) => ({ value }));
  }

  /** @override @param {Element} target */
  readTarget(target) {
    const theme = target.getAttribute('data-focsd-theme') ?? '';

    return ['light', 'dark', 'contrast'].includes(theme) ? theme : 'system';
  }

  /** @override @param {string} value @param {HTMLElement} target */
  applyTo(value, target) {
    if (value === 'system') this.#api?.clearTheme(target);
    else this.#api?.setTheme(value, target);
  }

  /** @override @param {string} value */
  storedValue(value) {
    return value === 'system' ? null : value;
  }

  /** @override @param {{ value: string }} option */
  renderOption(option) {
    const name = /** @type {ThemeChoice} */ (option.value);

    return html`<span part="icon">${icon({ library: 'focsd-theme', name }, 'svg')}</span
      ><span part="label">${this.localize.term(TERMS[name])}</span>`;
  }
}
