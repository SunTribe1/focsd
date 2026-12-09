/**
 * The few `node:assert/strict` calls A2UI's conformance harness makes, for the browser. Failures
 * throw with the message, which the Playwright spec reports as the case's failure reason.
 */

const show = (value) => {
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
};

/** Strict structural equality, as `assert.deepStrictEqual` (an `undefined` key is a difference). */
export function deepEqual(actual, expected) {
  if (Object.is(actual, expected)) return true;

  if (typeof actual !== 'object' || typeof expected !== 'object' || !actual || !expected) return false;

  if (Array.isArray(actual) !== Array.isArray(expected)) return false;
  const keys = Object.keys(actual);

  if (keys.length !== Object.keys(expected).length) return false;

  return keys.every((key) => Object.hasOwn(expected, key) && deepEqual(actual[key], expected[key]));
}

const prefix = (message) => (message ? `${message}: ` : '');

export const assert = {
  ok(value, message) {
    if (!value) throw new Error(message ?? `Expected a truthy value, got ${show(value)}`);
  },
  equal(actual, expected, message) {
    if (!Object.is(actual, expected)) throw new Error(`${prefix(message)}expected ${show(expected)}, got ${show(actual)}`);
  },
  notEqual(actual, expected, message) {
    if (Object.is(actual, expected)) throw new Error(`${prefix(message)}expected anything but ${show(expected)}`);
  },
  deepEqual(actual, expected, message) {
    if (!deepEqual(actual, expected)) throw new Error(`${prefix(message)}expected ${show(expected)}, got ${show(actual)}`);
  },
  fail(message) {
    throw new Error(message);
  },
};
