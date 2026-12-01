import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { COUNTRIES, countryOf, formatNational, isValidPhone, parsePhone } from '../src/internal/phone.js';
import { PROPERTY } from './helpers/property.js';

const country = fc.constantFrom(...COUNTRIES);
const digit = fc.constantFrom(...'0123456789');

/**
 * A plausible national significant number for a country: a valid length, not starting with the trunk
 * prefix or with "00" (real numbers never do; such text reads as a trunk or an international prefix).
 */
const nationalFor = (/** @type {import('../src/internal/phone.js').PhoneCountry} */ c) =>
  fc
    .tuple(fc.constantFrom(...'123456789'), fc.array(digit, { minLength: c.min - 1, maxLength: c.max - 1 }))
    .map(([first, rest]) => first + rest.join(''))
    .filter((n) => !(c.trunk && n.startsWith(c.trunk)));

const countryAndNational = country.chain((c) => fc.tuple(fc.constant(c), nationalFor(c)));

/** Phone-ish text: digits and the separators people type, optionally after "+", "00" or "tel:". */
const phoneText = fc
  .tuple(fc.constantFrom('', '+', '00', 'tel:+', ' +'), fc.array(fc.constantFrom(...'0123456789 -().'), { minLength: 1, maxLength: 20 }))
  .map(([prefix, chars]) => prefix + chars.join(''));

describe('phone (properties): parsing', () => {
  it('never throws on arbitrary text or country: null or a well-formed result', () => {
    fc.assert(
      fc.property(
        fc.string({ unit: 'grapheme', maxLength: 30 }),
        fc.option(fc.constantFrom(...COUNTRIES.map((c) => c.code), 'xx', ''), { nil: null }),
        (text, code) => {
          const parsed = parsePhone(text, code);

          if (parsed === null) return;
          expect(parsed.national).toMatch(/^\d+$/);
          expect(parsed.e164).toBe(`+${countryOf(parsed.country)?.dial}${parsed.national}`);
        },
      ),
      PROPERTY,
    );
  });

  it('E.164 output is a fixed point: parsing it again gives the same number', () => {
    fc.assert(
      fc.property(phoneText, country, (text, c) => {
        const parsed = parsePhone(text, c.code);

        if (parsed === null) return;
        expect(parsePhone(parsed.e164, c.code)?.e164, `${JSON.stringify(text)} in ${c.code}`).toBe(parsed.e164);
        expect(parsePhone(parsed.e164, parsed.country)).toEqual(parsed);
      }),
      PROPERTY,
    );
  });
});

describe('phone (properties): round-trips', () => {
  it('a national number round-trips through display text, the trunk form and E.164', () => {
    fc.assert(
      fc.property(countryAndNational, ([c, national]) => {
        const expected = { country: c.code, national, e164: `+${c.dial}${national}` };

        expect(parsePhone(national, c.code)).toEqual(expected);
        expect(parsePhone(formatNational(national, c.code), c.code)).toEqual(expected);
        expect(parsePhone(`${c.trunk}${national}`, c.code)).toEqual(expected);
        expect(parsePhone(expected.e164, c.code)).toEqual(expected);
        expect(isValidPhone(expected)).toBe(true);
      }),
      PROPERTY,
    );
  });

  it('formatting only regroups: same digits, idempotent on its own digits', () => {
    fc.assert(
      fc.property(countryAndNational, ([c, national]) => {
        const shown = formatNational(national, c.code);

        expect(shown.replaceAll(' ', '')).toBe(national);
        expect(formatNational(shown.replaceAll(' ', ''), c.code)).toBe(shown);
      }),
      PROPERTY,
    );
  });

  it('clipboard noise does not change the result (fullwidth digits, bidi marks, any dash)', () => {
    const fullwidth = (/** @type {string} */ s) => s.replaceAll(/\d/g, (d) => String.fromCodePoint(0xff10 + Number(d)));

    fc.assert(
      fc.property(countryAndNational, ([c, national]) => {
        const text = `+${c.dial}‎ ${national.slice(0, 3)}–${national.slice(3)}`;

        expect(parsePhone(fullwidth(text), c.code)).toEqual(parsePhone(`+${c.dial}${national}`, c.code));
      }),
      PROPERTY,
    );
  });

  // Known bug: a parsed national number that starts with "00" (or with the trunk prefix) is shown by
  // formatNational as text that parses differently. "+216 00123456" in TN displays "00 123 456", which
  // re-reads as the international prefix and becomes +1 23456 (US). "+44 0123456789" displays
  // "0123 456789", which drops the 0 as a trunk on the next commit. Remove `.fails` once fixed.
  it.fails('display text of any parsed number re-parses to the same number (known bug)', () => {
    for (const [text, code] of [
      ['+216 00123456', 'TN'],
      ['+44 0123456789', 'GB'],
    ]) {
      const parsed = /** @type {NonNullable<ReturnType<typeof parsePhone>>} */ (parsePhone(text, code));

      expect(parsePhone(formatNational(parsed.national, parsed.country), parsed.country)?.e164).toBe(parsed.e164);
    }
  });
});
