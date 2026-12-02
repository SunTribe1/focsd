import { html, nothing } from 'lit';
import { iconSvg } from '@focsd-dev/primitives';
import { cssomStyle, pickUnit, safeHref, termFor } from '@focsd-dev/primitives/internal';
import '@focsd-dev/components/focsd-tag.js';
import '@focsd-dev/components/focsd-avatar.js';

/**
 * Built-in cell displays, chosen by the column:
 *
 * - An enum column whose options set `tone`, `color` or `icon` shows each value as a status chip
 *   (a small pill `focsd-tag`). `tone` works in every preset; `color` is a category hue colorful
 *   presets such as Prismatic show.
 * - A column with `display: 'avatar'` shows the value as a name with an avatar (initials, colored by
 *   name in Prismatic).
 * - Typed displays, each a decorative mark beside the same formatted text:
 *   - `status`: a dot in the status's tone (the enum option's `status`, else the value: `online`,
 *     `offline`, `busy`, `warning`, `error` or `neutral`, as on `focsd-status-dot`);
 *   - `progress`: a bar from the column's `min` (0) to `max` (100), like `focsd-meter`'s;
 *   - `boolean`: a check or a cross icon before Yes / No;
 *   - `relative`: a date as relative time ("3 days ago"), with the formatted date read after it;
 *   - `link`: the text as a link to `href(value, row)` (default: the value), when the URL is safe;
 *   - `sparkline`: an array of numbers as a trend line, with the latest value (formatted with the
 *     column's `formatOptions`) as the text.
 *   Money is a number column with `currency` (engine/types.js), so it sorts and filters as a number.
 *
 * The decorations are hidden from assistive technology, so a cell reads as its text, and sorting,
 * filtering, search and CSV export still use the plain value. The marks are drawn here rather than
 * with `focsd-status-dot`, `focsd-meter` and `focsd-relative-time`: those three elements would add
 * about 2.6 KB gzip to every grid (3.6 KB loaded lazily, through the extra chunks), for marks that
 * are decorative here. A relative date is worked out when the cell renders and does not tick.
 *
 * @typedef {import('../engine/model.js').Column} Column
 * @typedef {import('../engine/model.js').ColumnOption} ColumnOption
 * @typedef {import('../engine/model.js').Row} Row
 */

/** Each status dot's tone; anything else is neutral. */
const STATUS_TONE = /** @type {Record<string, string>} */ ({
  online: 'positive',
  busy: 'critical',
  error: 'critical',
  warning: 'caution',
  offline: 'neutral',
  neutral: 'neutral',
});

/**
 * Whether an enum column styles its values as chips.
 * @param {Column} column
 */
const hasChips = (column) => column.type === 'enum' && (column.options ?? []).some((o) => o.tone || o.color || o.icon);

/**
 * A status chip for an enum value.
 * @param {ColumnOption | undefined} option
 * @param {string} text the formatted value
 */
function chipCell(option, text) {
  if (!text) return text;

  return html`<focsd-tag part="chip" size="s" shape="pill" tone=${option?.tone ?? 'neutral'} color=${option?.color ?? ''} icon=${option?.icon ?? ''}
    >${text}</focsd-tag
  >`;
}

/**
 * A person: avatar plus name.
 * @param {string} text the formatted value
 */
function avatarCell(text) {
  if (!text) return text;

  return html`<span part="person"><focsd-avatar size="s" name=${text} decorative></focsd-avatar>${text}</span>`;
}

/**
 * A status: a decorative dot in the status's tone, then the text (which carries the meaning).
 * @param {Column} column
 * @param {unknown} value
 * @param {string} text
 */
function statusCell(column, value, text) {
  const status = column.options?.find((o) => o.value === value)?.status ?? String(value);

  return html`<span part="status"><span part="status-dot" data-tone=${STATUS_TONE[status] ?? 'neutral'} aria-hidden="true"></span>${text}</span>`;
}

/**
 * Progress: a decorative bar from the column's `min` (0) to `max` (100), then the text.
 * @param {Column} column
 * @param {unknown} value
 * @param {string} text
 */
function progressCell(column, value, text) {
  // Number.isFinite (unlike the global isFinite) is false for anything but a finite number.
  if (!Number.isFinite(value)) return text;
  const amount = Number(value);
  const min = column.min ?? 0;
  const span = (column.max ?? 100) - min || 1;
  const fraction = Math.min(1, Math.max(0, (amount - min) / span));

  return html`<span part="progress"
    ><span part="progress-bar" aria-hidden="true"><span part="progress-fill" style=${cssomStyle({ 'inline-size': `${fraction * 100}%` })}></span></span
    >${text}</span
  >`;
}

/**
 * A yes/no value: a decorative check or cross, then the words.
 * @param {unknown} value
 * @param {string} text
 */
function booleanCell(value, text) {
  if (value !== true && value !== false) return text;

  return html`<span part="boolean" data-value=${String(value)}><span part="boolean-icon" aria-hidden="true">${iconSvg(value ? 'check' : 'x')}</span>${text}</span>`;
}

/**
 * A date as relative time ("3 days ago", the words `focsd-relative-time` uses), with the formatted
 * date as its title and read after it. It is worked out when the cell renders.
 * @param {unknown} value
 * @param {string} text the formatted date
 * @param {string | undefined} locale
 */
function relativeCell(value, text, locale) {
  const time = value instanceof Date ? value.getTime() : Date.parse(String(value ?? ''));

  if (!text || Number.isNaN(time)) return text;
  const { value: amount, unit } = pickUnit(time - Date.now());
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(amount, unit);

  return html`<time part="relative" datetime=${new Date(time).toISOString()} title=${text}
    >${relative}<span class="focsd-visually-hidden">${termFor(locale, 'listSeparator')}${text}</span></time
  >`;
}

/**
 * A link. It is out of the tab order: the grid has one tab stop, and Enter on the cell follows it.
 * @param {Column} column
 * @param {unknown} value
 * @param {Row} row
 * @param {string} text
 */
function linkCell(column, value, row, text) {
  const href = safeHref(column.href ? column.href(value, row) : value);

  if (!text || href === null) return text;

  return html`<a part="cell-link" href=${href} tabindex="-1" target=${column.target ?? nothing}>${text}</a>`;
}

/** The sparkline's drawing box, in SVG user units (styles.js sizes it in rem). */
const SPARK_WIDTH = 64;
const SPARK_HEIGHT = 16;

/**
 * A series of numbers as a decorative trend line, then its latest value as the cell's text.
 * Fewer than two numbers show the plain text.
 * @param {Column} column
 * @param {unknown} value
 * @param {string} text
 * @param {string | undefined} locale
 */
function sparklineCell(column, value, text, locale) {
  const series = Array.isArray(value) ? value.map(Number).filter(Number.isFinite) : [];

  if (series.length < 2) return text;
  const low = Math.min(...series);
  const span = Math.max(...series) - low || 1;
  const step = SPARK_WIDTH / (series.length - 1);

  // One unit of padding top and bottom, so the stroke is not clipped at the extremes.
  const points = series.map(
    (n, i) => `${(i * step).toFixed(1)},${(SPARK_HEIGHT - 1 - ((n - low) / span) * (SPARK_HEIGHT - 2)).toFixed(1)}`,
  );

  const latest = new Intl.NumberFormat(locale, column.formatOptions).format(series.at(-1) ?? 0);

  return html`<span part="sparkline"
    ><svg part="sparkline-chart" viewBox="0 0 ${SPARK_WIDTH} ${SPARK_HEIGHT}" aria-hidden="true" focusable="false"
      ><polyline points=${points.join(' ')}></polyline></svg
    >${latest}</span
  >`;
}

/**
 * The built-in display for a cell, or undefined to show the plain text.
 * @param {Column} column
 * @param {unknown} value the raw value
 * @param {string} text the formatted value
 * @param {{ row?: Row, locale?: string }} [context] the row, and the grid's locale for relative dates
 */
export function builtInCell(column, value, text, { row = {}, locale = undefined } = {}) {
  switch (column.display) {
    case 'avatar':
      return avatarCell(text);
    case 'status':
      return text && statusCell(column, value, text);
    case 'progress':
      return progressCell(column, value, text);
    case 'boolean':
      return booleanCell(value, text);
    case 'relative':
      return relativeCell(value, text, locale);
    case 'link':
      return linkCell(column, value, row, text);
    case 'sparkline':
      return sparklineCell(column, value, text, locale);
    default:
  }

  if (hasChips(column))
    return chipCell(
      column.options?.find((o) => o.value === value),
      text,
    );

  return undefined;
}
