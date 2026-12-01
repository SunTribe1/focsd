import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { formatAmount, minorUnits, parseAmount, toValue } from '../src/internal/currency.js';
import { LOCALES, PROPERTY } from './helpers/property.js';

// Currencies with 0 (JPY, KRW), 2 and 3 (KWD, BHD) minor units, and ones Intl writes with letters (CHF, EGP).
const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'KRW', 'KWD', 'BHD', 'INR', 'CHF', 'BRL', 'SEK', 'EGP'];

const locale = fc.constantFrom(...LOCALES);
const currency = fc.constantFrom(...CURRENCIES);

/** An amount the currency can hold exactly: a whole number of minor units, up to ±1e12 of them. */
const amountIn = (/** @type {string} */ code) =>
  fc.integer({ min: -1e12, max: 1e12 }).map((minor) => Number(`${minor}e-${minorUnits(code)}`));

const currencyAndAmount = currency.chain((code) => fc.tuple(fc.constant(code), amountIn(code)));

/** `Object.is` without the -0/0 distinction. */
const same = (/** @type {number | null} */ a, /** @type {number} */ b) => a === b;

describe('currency (properties): parsing', () => {
  it('minor units match what Intl formats for the currency', () => {
    fc.assert(
      fc.property(currency, locale, (code, loc) => {
        const parts = new Intl.NumberFormat(loc, { style: 'currency', currency: code }).formatToParts(1);
        const fraction = parts.find((p) => p.type === 'fraction')?.value ?? '';

        expect(fraction.length).toBe(minorUnits(code));
      }),
      PROPERTY,
    );
  });

  it('parse(format(x)) round-trips with the currency symbol, in every locale', () => {
    fc.assert(
      fc.property(locale, currencyAndAmount, (loc, [code, n]) => {
        const text = formatAmount(n, { locale: loc, currency: code });

        expect(same(parseAmount(text, loc, code), n), `${loc} ${code} ${JSON.stringify(text)}`).toBe(true);
      }),
      PROPERTY,
    );
  });

  it('round-trips the editing format (no symbol, no grouping) and the code/name displays', () => {
    fc.assert(
      fc.property(locale, currencyAndAmount, fc.constantFrom('editing', 'code', 'name', 'narrowSymbol'), (loc, [code, n], mode) => {
        const text =
          mode === 'editing'
            ? formatAmount(n, { locale: loc, currency: code, symbol: false, grouping: false })
            : formatAmount(n, { locale: loc, currency: code, display: mode });

        expect(same(parseAmount(text, loc, code), n), `${loc} ${code} ${mode} ${JSON.stringify(text)}`).toBe(true);
      }),
      PROPERTY,
    );
  });

  it('never throws on arbitrary text: null or a finite number', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'grapheme', maxLength: 40 }), locale, fc.option(currency, { nil: undefined }), (text, loc, code) => {
        const n = parseAmount(text, loc, code);

        expect(n === null || Number.isFinite(n)).toBe(true);
      }),
      PROPERTY,
    );
  });
});

describe('currency (properties): formatting and toValue', () => {
  it('formatting is deterministic and matches Intl (no-break spaces made plain)', () => {
    fc.assert(
      fc.property(locale, currencyAndAmount, (loc, [code, n]) => {
        const expected = new Intl.NumberFormat(loc, { style: 'currency', currency: code }).format(n).replaceAll(/[\u00A0\u202F]/g, ' ');

        expect(formatAmount(n, { locale: loc, currency: code })).toBe(expected);
        expect(formatAmount(n, { locale: loc, currency: code })).toBe(formatAmount(n, { locale: loc, currency: code }));
      }),
      PROPERTY,
    );
  });

  it('toValue writes exactly the minor-unit digits and is idempotent', () => {
    // Plain decimals (the amounts a person types); see the known bug below for exponent-form numbers.
    const plain = fc.double({ min: -1e12, max: 1e12, noNaN: true }).filter((n) => n === 0 || Math.abs(n) >= 1e-6);

    fc.assert(
      fc.property(plain, currency, (n, code) => {
        const digits = minorUnits(code);
        const value = toValue(n, code);

        expect(value).toMatch(digits ? new RegExp(String.raw`^-?\d+\.\d{${digits}}$`) : /^-?\d+$/);
        expect(Math.abs(Number(value) - n)).toBeLessThanOrEqual(0.5 * 10 ** -digits + 1e-9 * Math.abs(n));
        expect(toValue(Number(value), code)).toBe(value);
      }),
      PROPERTY,
    );
  });

  it('toValue of a parsed amount has the currency digits', () => {
    fc.assert(
      fc.property(locale, currencyAndAmount, (loc, [code, n]) => {
        const parsed = parseAmount(formatAmount(n, { locale: loc, currency: code }), loc, code);

        expect(toValue(/** @type {number} */ (parsed), code)).toBe(toValue(n, code));
      }),
      PROPERTY,
    );
  });

  // Known bug: toValue builds `${n}e${digits}`, which is NaN when String(n) is already in exponent form
  // (|n| < 1e-6 or >= 1e21). Typing "0.0000001" in a USD field gives the form value "NaN".
  // Remove `.fails` once fixed.
  it.fails('toValue handles amounts String() writes in exponent form (known bug)', () => {
    expect(toValue(1e-7, 'USD')).toBe('0.00');
    expect(toValue(/** @type {number} */ (parseAmount('0.0000001', 'en')), 'USD')).toBe('0.00');
    expect(toValue(1e21, 'JPY')).toBe('1000000000000000000000');
  });
});
