import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { DAY, addDays, addMonths, parseISODate, toISODate } from '../src/internal/date.js';
import { asciiDigits, daysInMonth, stepSegment, typeDigit } from '../src/internal/segments.js';
import { PROPERTY } from './helpers/property.js';

// The pure logic behind focsd-date-field: ISO parsing/formatting (date.js) and segment typing (segments.js).

/** A UTC-midnight time; years 0-99 stay as written (Date.UTC would read them as 1900-1999). */
const utc = (/** @type {number} */ y, /** @type {number} */ m, /** @type {number} */ d) => new Date(0).setUTCFullYear(y, m, d);

/** 0001-01-01 and 9999-12-31: the years `YYYY-MM-DD` can hold. */
const FIRST = utc(1, 0, 1);
const LAST = utc(9999, 11, 31);

const utcDay = fc.integer({ min: Math.ceil(FIRST / DAY), max: Math.floor(LAST / DAY) }).map((n) => new Date(n * DAY));
const pad = (/** @type {number} */ n, /** @type {number} */ size) => String(n).padStart(size, '0');

describe('ISO dates (properties): parsing', () => {
  it('parse(format(date)) round-trips every UTC day from year 1 to 9999', () => {
    fc.assert(
      fc.property(utcDay, (date) => {
        expect(parseISODate(toISODate(date))?.getTime()).toBe(date.getTime());
      }),
      PROPERTY,
    );
  });

  it('format(parse(text)) round-trips every real YYYY-MM-DD, years 0000-0099 included', () => {
    const real = fc
      .tuple(fc.integer({ min: 0, max: 9999 }), fc.integer({ min: 1, max: 12 }))
      .chain(([y, m]) => fc.tuple(fc.constant(y), fc.constant(m), fc.integer({ min: 1, max: daysInMonth(m, y) })));

    fc.assert(
      fc.property(real, ([y, m, d]) => {
        const text = `${pad(y, 4)}-${pad(m, 2)}-${pad(d, 2)}`;
        const date = parseISODate(text);

        expect(date?.getUTCFullYear()).toBe(y);
        expect(date !== null && date.getTime() % DAY === 0).toBe(true);

        // toISOString writes year 0 as 0000 too.
        expect(date && toISODate(date)).toBe(text);
      }),
      PROPERTY,
    );
  });

  it('rejects impossible days, agreeing with the segment fields’ daysInMonth', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 9999 }), fc.integer({ min: 0, max: 13 }), fc.integer({ min: 0, max: 39 }), (y, m, d) => {
        const valid = m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(m, y);

        expect(parseISODate(`${pad(y, 4)}-${pad(m, 2)}-${pad(d, 2)}`) !== null).toBe(valid);
      }),
      PROPERTY,
    );
  });

  it('never throws on arbitrary text: null or a UTC-midnight date', () => {
    fc.assert(
      fc.property(fc.oneof(fc.string({ maxLength: 14 }), fc.stringMatching(/^\d{4}-\d{2}-\d{2}$/)), (text) => {
        const date = parseISODate(text);

        expect(date === null || date.getTime() % DAY === 0).toBe(true);
      }),
      PROPERTY,
    );
  });
});

describe('ISO dates (properties): calendar arithmetic', () => {
  it('daysInMonth matches the Gregorian calendar', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 9999 }), fc.integer({ min: 1, max: 12 }), (y, m) => {
        expect(daysInMonth(m, y)).toBe(new Date(utc(y, m, 0)).getUTCDate());
      }),
      PROPERTY,
    );
  });

  it('addDays is reversible and moves by whole days; addMonths never overflows the month', () => {
    fc.assert(
      fc.property(utcDay, fc.integer({ min: -3650, max: 3650 }), fc.integer({ min: -120, max: 120 }), (date, days, months) => {
        expect(addDays(addDays(date, days), -days).getTime()).toBe(date.getTime());
        expect(addDays(date, days).getTime() - date.getTime()).toBe(days * DAY);
        const moved = addMonths(date, months);
        const target = (((date.getUTCMonth() + months) % 12) + 12) % 12;

        expect(moved.getUTCMonth()).toBe(target);
        expect(moved.getUTCDate()).toBe(Math.min(date.getUTCDate(), daysInMonth(target + 1, moved.getUTCFullYear())));
      }),
      PROPERTY,
    );
  });
});

/** The segment ranges of a date-time field: day, month, year, hour, minute. */
const range = fc.constantFrom(
  { min: 1, max: 31, length: 2 },
  { min: 1, max: 12, length: 2 },
  { min: 1, max: 9999, length: 4 },
  { min: 0, max: 23, length: 2 },
  { min: 0, max: 59, length: 2 },
);

describe('date segments (properties): stepping and typing', () => {
  it('stepSegment stays in range and stepping back undoes it', () => {
    fc.assert(
      fc.property(range, fc.integer({ min: -500, max: 500 }), fc.nat(), ({ min, max }, delta, seed) => {
        const value = min + (seed % (max - min + 1));
        const stepped = stepSegment(value, delta, min, max);

        expect(stepped).toBeGreaterThanOrEqual(min);
        expect(stepped).toBeLessThanOrEqual(max);
        expect(stepSegment(stepped, -delta, min, max)).toBe(value);
      }),
      PROPERTY,
    );
  });

  it('typing any digit sequence only ever yields in-range values and short buffers', () => {
    fc.assert(
      fc.property(range, fc.array(fc.integer({ min: 0, max: 9 }), { maxLength: 12 }), (r, digits) => {
        let buffer = '';

        for (const digit of digits) {
          const typed = typeDigit(buffer, digit, r);

          // A value, when there is one, is in range.
          expect(typed.value ?? r.min).toBeGreaterThanOrEqual(r.min);
          expect(typed.value ?? r.max).toBeLessThanOrEqual(r.max);
          expect(typed.buffer.length).toBeLessThan(r.length);
          expect(typed.advance).toBe(typed.buffer === '');
          buffer = typed.buffer;
        }
      }),
      PROPERTY,
    );
  });

  it('typing a value’s padded digits gives that value', () => {
    fc.assert(
      fc.property(range, fc.nat(), (r, seed) => {
        const value = r.min + (seed % (r.max - r.min + 1));
        let buffer = '';
        let last = null;

        for (const ch of pad(value, r.length)) {
          const typed = typeDigit(buffer, Number(ch), r);
          last = typed.value;
          buffer = typed.buffer;
        }

        expect(last).toBe(value);
        expect(buffer).toBe('');
      }),
      PROPERTY,
    );
  });
});

describe('date segments (properties): digits', () => {
  it('asciiDigits maps Arabic-Indic and Persian digits and is idempotent', () => {
    const arabic = fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 1, maxLength: 8 });

    fc.assert(
      fc.property(arabic, fc.constantFrom(0x660, 0x6f0), (digits, zero) => {
        const native = digits.map((d) => String.fromCodePoint(zero + d)).join('');

        expect(asciiDigits(native)).toBe(digits.join(''));
        expect(asciiDigits(asciiDigits(native))).toBe(digits.join(''));
      }),
      PROPERTY,
    );
  });
});
