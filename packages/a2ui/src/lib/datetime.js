/**
 * A2UI's DateTimeInput stores ISO 8601 strings; Focsd fields use local values without a zone
 * (`YYYY-MM-DD`, `HH:mm`, `YYYY-MM-DDTHH:mm`). These helpers convert between the two.
 *
 * Reading: a value with an offset or `Z` is shown in the user's local time. Writing: Focsd's local
 * value is ISO 8601 already (a local date-time without an offset); it is written back with seconds
 * (`09:30` → `09:30:00`), the form A2UI's own renderers write.
 */

const pad = (n) => String(n).padStart(2, '0');
const HAS_ZONE = /(?:Z|[+-]\d{2}:?\d{2})$/i;

/** Pick the part a mode shows from a local day and `HH:mm` time. */
function forMode(day, hhmm, mode) {
  if (mode === 'date') return day;

  if (mode === 'time') return hhmm;

  if (!day) return '';

  return `${day}T${hhmm || '00:00'}`;
}

/** A zoned date-time as the user's local day and time, or undefined when it does not parse. */
function localParts(text) {
  const date = new Date(text);

  if (Number.isNaN(date.getTime())) return undefined;

  return [`${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`, `${pad(date.getHours())}:${pad(date.getMinutes())}`];
}

/** A value without a zone split into day and time: `YYYY-MM-DDTHH:mm`, `HH:mm` or `YYYY-MM-DD`. */
function splitLocal(text) {
  if (text.includes('T')) return text.split('T');

  return /^\d{1,2}:/.test(text) ? ['', text] : [text, ''];
}

/** @param {'date' | 'time' | 'datetime'} mode */
export function isoToFocsd(value, mode) {
  if (typeof value !== 'string' || value.trim() === '') return '';
  const text = value.trim();
  const zoned = HAS_ZONE.test(text) && text.includes('T');
  const parts = zoned ? localParts(text) : splitLocal(text);

  if (!parts) return '';
  const [day = '', time = ''] = parts;

  return forMode(day, time.slice(0, 5), mode);
}

/** Focsd's local value back to the model: ISO 8601 date, time or local date-time, with seconds. */
export function focsdToIso(value) {
  if (typeof value !== 'string') return '';

  return value.replace(/(^|T)(\d{2}:\d{2})$/, '$1$2:00');
}
