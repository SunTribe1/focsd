import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { intervalFor, pickUnit } from '../src/internal/relative-clock.js';
import { LOCALES, PROPERTY } from './helpers/property.js';

// The pure logic behind focsd-relative-time: unit selection and the clock interval.

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const YEAR = 365 * DAY;

/** Each unit, its length and the rounded value it stays under (mirrors the documented table). */
const UNITS = [
  { unit: 'second', ms: SECOND, below: 60 },
  { unit: 'minute', ms: MINUTE, below: 60 },
  { unit: 'hour', ms: HOUR, below: 24 },
  { unit: 'day', ms: DAY, below: 7 },
  { unit: 'week', ms: 7 * DAY, below: 5 },
  { unit: 'month', ms: 30 * DAY, below: 12 },
  { unit: 'year', ms: YEAR, below: Infinity },
];

const msOf = (/** @type {string} */ unit) => /** @type {number} */ (UNITS.find((u) => u.unit === unit)?.ms);

/** Differences up to ±200 years, biased toward small ones so every unit is hit. */
const diff = fc.oneof(
  fc.integer({ min: -2 * MINUTE, max: 2 * MINUTE }),
  fc.integer({ min: -2 * DAY, max: 2 * DAY }),
  fc.integer({ min: -60 * DAY, max: 60 * DAY }),
  fc.integer({ min: -200 * YEAR, max: 200 * YEAR }),
);

describe('pickUnit (properties): sign and value', () => {
  it('sign matches past and future, and the value is never -0', () => {
    fc.assert(
      fc.property(diff, (d) => {
        const { value } = pickUnit(d);

        expect(Object.is(value, -0)).toBe(false);
        expect(value === 0 || Math.sign(value) === Math.sign(d)).toBe(true);
      }),
      PROPERTY,
    );
  });

  it('is symmetric: the past mirrors the future', () => {
    fc.assert(
      fc.property(diff, (d) => {
        const future = pickUnit(Math.abs(d));
        const past = pickUnit(-Math.abs(d));

        expect(past.unit).toBe(future.unit);
        expect(past.value).toBe(-future.value || 0);
      }),
      PROPERTY,
    );
  });

  it('value is the difference rounded to the nearest whole unit', () => {
    fc.assert(
      fc.property(diff, (d) => {
        const { value, unit } = pickUnit(d);

        expect(Math.abs(value * msOf(unit) - d)).toBeLessThanOrEqual(msOf(unit) / 2);
      }),
      PROPERTY,
    );
  });
});

describe('pickUnit (properties): unit choice', () => {
  it('picks the smallest unit whose rounded value stays under its limit', () => {
    fc.assert(
      fc.property(diff, (d) => {
        const { value, unit } = pickUnit(d);
        const index = UNITS.findIndex((u) => u.unit === unit);
        const chosen = /** @type {(typeof UNITS)[number]} */ (UNITS[index]);

        expect(Math.abs(value)).toBeLessThan(chosen.below);

        for (const smaller of UNITS.slice(0, index)) expect(Math.round(Math.abs(d) / smaller.ms)).toBeGreaterThanOrEqual(smaller.below);
      }),
      PROPERTY,
    );
  });

  it('switches unit exactly where rounding reaches the limit (halves round away from zero)', () => {
    const boundary = fc.constantFrom(
      ...UNITS.slice(0, -1).map((u, i) => ({ ...u, next: /** @type {(typeof UNITS)[number]} */ (UNITS[i + 1]) })),
    );

    fc.assert(
      fc.property(boundary, fc.constantFrom(1, -1), ({ unit, ms, below, next }, sign) => {
        const edge = (below - 0.5) * ms; // rounds to `below`: the next unit takes over

        expect(pickUnit(sign * (edge - 1)).unit).toBe(unit);
        expect(pickUnit(sign * edge).unit).not.toBe(unit);
        expect(UNITS.indexOf(next)).toBeGreaterThan(UNITS.findIndex((u) => u.unit === unit));
      }),
      PROPERTY,
    );
  });

  it('is monotonic in magnitude: a larger difference never picks a smaller unit', () => {
    fc.assert(
      fc.property(diff, diff, (a, b) => {
        const [small, large] = Math.abs(a) <= Math.abs(b) ? [a, b] : [b, a];
        const rank = (/** @type {number} */ d) => UNITS.findIndex((u) => u.unit === pickUnit(d).unit);

        expect(rank(Math.abs(small))).toBeLessThanOrEqual(rank(Math.abs(large)));
      }),
      PROPERTY,
    );
  });
});

describe('pickUnit (properties): formatting', () => {
  it('formats with Intl.RelativeTimeFormat on the right side of now in every locale', () => {
    fc.assert(
      fc.property(
        diff.filter((d) => Math.abs(d) >= 2 * DAY),
        fc.constantFrom(...LOCALES),
        (d, locale) => {
          const { value, unit } = pickUnit(d);
          const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

          // The same magnitude on the other side of now reads differently.
          expect(rtf.format(value, unit)).not.toBe(rtf.format(-value, unit));
          expect(new Intl.RelativeTimeFormat('en', { numeric: 'always' }).format(value, unit)).toMatch(d < 0 ? / ago$/ : /^in /);
        },
      ),
      PROPERTY,
    );
  });
});

describe('intervalFor (properties)', () => {
  it('ticks each minute under two hours, else each hour, the same for past and future', () => {
    fc.assert(
      fc.property(diff, (d) => {
        expect(intervalFor(d)).toBe(Math.abs(d) < 2 * HOUR ? MINUTE : HOUR);
        expect(intervalFor(-d)).toBe(intervalFor(d));
      }),
      PROPERTY,
    );
  });
});
