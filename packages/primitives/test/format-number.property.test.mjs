import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { formatByteSize, formatNumber } from '../src/internal/format-number.js';
import { LOCALES, PROPERTY } from './helpers/property.js';

const locale = fc.constantFrom(...LOCALES);
const value = fc.double({ min: -1e15, max: 1e15, noNaN: true });
const fraction = fc.option(fc.integer({ min: 0, max: 6 }), { nil: undefined });

/** Byte units, each 1000 (or 1024) times the last. */
const DECIMAL_UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte', 'petabyte'];
const BINARY_UNITS = ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB'];

describe('formatNumber (properties)', () => {
  it('matches Intl.NumberFormat for decimal, percent and currency in every locale', () => {
    const style = fc.constantFrom(
      /** @type {const} */ ({ type: 'decimal' }),
      /** @type {const} */ ({ type: 'percent' }),
      /** @type {const} */ ({ type: 'currency', currency: 'EUR' }),
      /** @type {const} */ ({ type: 'currency', currency: 'JPY' }),
    );

    fc.assert(
      fc.property(
        value,
        locale,
        fc.record({ kind: style, max: fraction, notation: fc.constantFrom(undefined, 'compact', 'scientific') }),
        (n, loc, { kind, max, notation }) => {
          const intl = new Intl.NumberFormat(loc, {
            style: kind.type,
            currency: kind.type === 'currency' ? kind.currency : undefined,
            maximumFractionDigits: max,
            notation,
          });

          expect(formatNumber(n, { ...kind, locale: loc, maximumFractionDigits: max, notation })).toBe(intl.format(n));
        },
      ),
      PROPERTY,
    );
  });

  it('is deterministic', () => {
    fc.assert(
      fc.property(value, locale, (n, loc) => {
        expect(formatNumber(n, { locale: loc })).toBe(formatNumber(n, { locale: loc }));
      }),
      PROPERTY,
    );
  });
});

describe('formatByteSize (properties)', () => {
  it('decimal bytes: formats value / 1000^i in the largest unit the raw value reaches', () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 1e18, noNaN: true }), locale, (bytes, loc) => {
        let index = 0;
        let amount = bytes;

        for (; amount >= 1000 && index < DECIMAL_UNITS.length - 1; index += 1) amount /= 1000;
        const expected = new Intl.NumberFormat(loc, { style: 'unit', unit: DECIMAL_UNITS[index], maximumFractionDigits: 1 });

        expect(index === DECIMAL_UNITS.length - 1 || amount < 1000).toBe(true);
        expect(formatByteSize(bytes, { locale: loc })).toBe(expected.format(amount));
      }),
      PROPERTY,
    );
  });

  it('binary bytes: an IEC unit after the number; negative sizes scale like positive ones', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: Number.MAX_SAFE_INTEGER }), (bytes) => {
        const text = formatByteSize(bytes, { locale: 'en-US', binary: true });
        const unit = text.split(' ').at(-1);

        expect(BINARY_UNITS).toContain(unit);
        let index = 0;

        for (let rest = BigInt(bytes); rest >= 1024n && index < BINARY_UNITS.length - 1; rest /= 1024n) index += 1;
        expect(BINARY_UNITS.indexOf(/** @type {string} */ (unit))).toBe(index);
        expect(formatByteSize(-bytes, { locale: 'en-US', binary: true }).replace('-', '')).toBe(text);
      }),
      PROPERTY,
    );
  });

  // Known bug: the unit is picked before rounding, so a size just under a unit boundary prints the
  // boundary in the smaller unit: 999_999 bytes is "1,000 kB" (not "1 MB"), 1_048_575 is "1,024 KiB".
  // Remove `.fails` once fixed.
  it.fails('never prints a rounded amount that reaches the next unit (known bug)', () => {
    expect(formatByteSize(999_999, { locale: 'en-US' })).toBe('1 MB');
    expect(formatByteSize(1_048_575, { locale: 'en-US', binary: true })).toBe('1 MiB');
  });
});
