// Shared fast-check settings for the *.property.test.mjs files.
//
// The seed is fixed so every run checks the same cases and a failure reproduces exactly. fast-check
// prints the seed and a shrunk counterexample on failure; to explore new cases locally, change SEED (or
// pass `{ ...PROPERTY, seed: Date.now() }`) and keep any counterexample you find as an example test.

/** Fixed seed: same cases on every run and every machine. */
export const SEED = 20_261_201;

/** Options for `fc.assert`: fixed seed, 200 runs per property. */
export const PROPERTY = Object.freeze({ seed: SEED, numRuns: 200 });

/** Locales the tests format and parse in: Latin and native digits, every common group and decimal symbol, RTL. */
export const LOCALES = Object.freeze([
  'en-US',
  'en-GB',
  'en-IN',
  'de',
  'de-CH',
  'fr',
  'es',
  'it',
  'nl',
  'pt-BR',
  'sv',
  'pl',
  'ru',
  'ja',
  'zh-CN',
  'hi-IN',
  'ar-EG',
]);
