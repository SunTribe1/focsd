import { html, nothing } from 'lit';
import { FocsdElement } from '../internal/focsd-element.js';
import { announce } from '../internal/announce.js';
import { warnOnce } from '../internal/warn.js';

/** @typedef {'day' | 'hour' | 'minute' | 'second'} CountdownUnit */

/** Each unit's length in seconds, largest first. */
const UNITS = /** @type {const} */ ([
  ['day', 86_400],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
]);

/** The longest delay `setTimeout` keeps (about 24.8 days); longer waits are split. */
const MAX_DELAY = 2 ** 31 - 1;

/** @type {Map<string, Intl.NumberFormat>} */
const formats = new Map();

/**
 * A cached unit formatter ("3 days", "04 hr").
 * @param {string | undefined} locale
 * @param {CountdownUnit} unit
 * @param {'long' | 'short' | 'narrow'} unitDisplay
 * @param {boolean} pad two digits, for every unit after the first shown
 */
function unitFormat(locale, unit, unitDisplay, pad) {
  const key = `${locale}|${unit}|${unitDisplay}|${pad}`;
  let format = formats.get(key);

  if (!format) {
    format = new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay, minimumIntegerDigits: pad ? 2 : 1 });
    formats.set(key, format);
  }

  return format;
}

/**
 * Countdown: the time left until `datetime`, in days, hours, minutes and (unless `precision` is
 * `minute`) seconds, with numbers and unit names from `Intl.NumberFormat` in the reader's language.
 *
 * It is a `role="timer"`, which is not announced as it ticks: a screen reader never hears every
 * second. When it reaches zero it announces "{label}: time is up" once, through the shared announcer, and
 * fires `focsd-finish`. A `datetime` already in the past shows zero and fires nothing. With a short
 * or narrow `unit-display`, the visible text is hidden from assistive technology and a long form
 * ("3 days, 4 hours") is read instead.
 *
 * It ticks only while it is connected, on screen and the page is visible; while paused it keeps a
 * single timer for the end, so `focsd-finish` still fires on time. The digits change without
 * animation, so there is nothing to reduce under `prefers-reduced-motion`.
 *
 * @fires focsd-finish - Fired once when the countdown reaches zero while it runs.
 * @csspart timer - The `role="timer"` wrapper.
 * @csspart digits - The visible segments.
 * @csspart segment - One unit: its number and its name.
 * @csspart value - The number in a segment.
 * @csspart unit - The unit name in a segment.
 */
export class FocsdCountdownBase extends FocsdElement {
  /** @override @type {import('lit').PropertyDeclarations} */
  static properties = {
    datetime: {},
    label: {},
    precision: {},
    unitDisplay: { attribute: 'unit-display' },
    locale: {},
  };

  constructor() {
    super();
    /** The moment the countdown ends, as an ISO 8601 date-time (`2027-01-01T00:00:00Z`). */
    this.datetime = '';
    /** The timer's accessible name, also used in the "ended" announcement. Defaults to "Countdown". */
    this.label = '';
    /** @type {'second' | 'minute'} The smallest unit shown; `minute` ticks once a minute. */
    this.precision = 'second';
    /** @type {'long' | 'short' | 'narrow'} How unit names are written: "hours", "hr" or "h". */
    this.unitDisplay = 'long';
    /** A BCP 47 locale tag; defaults to the page's language. */
    this.locale = '';
  }

  /** @type {ReturnType<typeof setTimeout> | undefined} */
  #timer;

  /** Whether the countdown already reached zero (or started at zero), so it finishes once. */
  #done = false;

  #inView = true;

  /** @type {IntersectionObserver | undefined} */
  #observer;

  /** @override */
  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('visibilitychange', this.#tick);

    if (typeof IntersectionObserver !== 'undefined') {
      this.#observer = new IntersectionObserver((entries) => {
        this.#inView = entries.some((entry) => entry.isIntersecting);
        this.#tick();
      });
      this.#observer.observe(this);
    }

    if (this.hasUpdated) this.#tick();
  }

  /** @override */
  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('visibilitychange', this.#tick);
    this.#observer?.disconnect();
    this.#observer = undefined;
    clearTimeout(this.#timer);
  }

  /** @override @param {import('lit').PropertyValues<this>} changed */
  updated(changed) {
    super.updated(changed);

    if (changed.has('datetime')) {
      // A time already past ends silently: nothing happened while it was on screen.
      this.#done = !(this.#remaining() > 0);
      this.#schedule();
    } else if (changed.has('precision')) this.#schedule();
  }

  /** The end as epoch milliseconds, or NaN when `datetime` is empty or not a date. */
  #target() {
    return this.datetime ? new Date(this.datetime).getTime() : Number.NaN;
  }

  /** Milliseconds left (0 once over), or NaN without a valid end. */
  #remaining() {
    return Math.max(0, this.#target() - Date.now());
  }

  /** The length of the smallest unit shown, in milliseconds. */
  #stepMs() {
    return this.precision === 'minute' ? 60_000 : 1000;
  }

  /** Whether the digits should tick: connected, on screen and on a visible page. */
  #running() {
    return this.isConnected && this.#inView && document.visibilityState !== 'hidden';
  }

  /** Re-render now, then wait for the next change. */
  #tick = () => {
    this.requestUpdate();
    this.#schedule();
  };

  /** Wait for the next time the shown value changes (or, while paused, for the end); finish at zero. */
  #schedule() {
    clearTimeout(this.#timer);
    const left = this.#remaining();

    if (!this.isConnected || Number.isNaN(left)) return;

    if (left <= 0) {
      this.#finish();

      return;
    }

    const step = this.#stepMs();
    // Running: wake when the shown value next changes. Paused: wake only at the end.
    const delay = this.#running() ? left % step || step : left;
    this.#timer = setTimeout(this.#tick, Math.min(delay, MAX_DELAY));
  }

  #finish() {
    if (this.#done) return;
    this.#done = true;
    announce(this.localize.term('countdownEnded', this.label || this.localize.term('countdown')), { from: this });
    this.dispatchEvent(new Event('focsd-finish', { bubbles: true }));
  }

  /**
   * The units to show and their amounts: from the largest that is not zero down to `precision`.
   * @param {number} left milliseconds
   * @returns {[CountdownUnit, number][]}
   */
  #segments(left) {
    const units = this.precision === 'minute' ? UNITS.slice(0, 3) : UNITS;
    const smallest = /** @type {(typeof UNITS)[number]} */ (units.at(-1))[1];
    // Round up, so the last second reads "1 second" until it is over.
    let rest = Math.ceil(left / (smallest * 1000)) * smallest;

    /** @type {[CountdownUnit, number][]} */
    const all = units.map(([unit, seconds]) => {
      const amount = Math.floor(rest / seconds);
      rest -= amount * seconds;

      return [unit, amount];
    });

    const first = all.findIndex(([, amount]) => amount > 0);

    return all.slice(first === -1 ? all.length - 1 : first);
  }

  /**
   * One unit as a segment: the formatter's parts, with the number and the unit name in their own parts.
   * @param {string | undefined} locale
   * @param {CountdownUnit} unit
   * @param {number} amount
   * @param {boolean} pad
   */
  #segment(locale, unit, amount, pad) {
    const parts = unitFormat(locale, unit, this.unitDisplay, pad).formatToParts(amount);

    return html`<span part="segment"
      >${parts.map((p) => (p.type === 'unit' ? html`<span part="unit">${p.value}</span>` : p.type === 'literal' ? p.value : html`<span part="value">${p.value}</span>`))}</span
    >`;
  }

  /** @override */
  render() {
    const left = this.#remaining();

    if (Number.isNaN(left)) {
      if (this.datetime) warnOnce(`countdown:${this.datetime}`, `<focsd-countdown>: "${this.datetime}" is not a date; nothing is shown.`);

      return nothing;
    }

    const locale = this.locale || this.localize.locale();
    const segments = this.#segments(left);
    const long = this.unitDisplay === 'long';

    const spoken = long
      ? nothing
      : html`<span class="focsd-visually-hidden"
          >${new Intl.ListFormat(locale, { style: 'long', type: 'unit' }).format(
            segments.map(([unit, amount]) => unitFormat(locale, unit, 'long', false).format(amount)),
          )}</span
        >`;

    // Named only by an author's `label`: an aria-label would otherwise replace the time as the timer's name.
    return html`<span part="timer" role="timer" aria-label=${this.label || nothing} lang=${this.locale || nothing}
      ><span part="digits" aria-hidden=${long ? nothing : 'true'}>${segments.map(([unit, amount], i) => this.#segment(locale, unit, amount, i > 0))}</span
      >${spoken}</span
    >`;
  }
}
