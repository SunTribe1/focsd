import { describe, expect, it } from 'vitest';
import { isSvgDocument } from '../src/internal/svg-sanitize.js';

describe('isSvgDocument', () => {
  it.each([
    ['<svg xmlns="http://www.w3.org/2000/svg"></svg>'],
    ['  \n<svg>'],
    ['<?xml version="1.0"?>\n<svg/>'],
    ['<?xml version="1.0"?><!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "x.dtd">\n<!-- made by hand --><svg viewBox="0 0 1 1">'],
    ['<!-- one --> <!-- two -->\n<SVG>'],
  ])('accepts an SVG document: %s', (text) => {
    expect(isSvgDocument(text)).toBe(true);
  });

  it.each([
    ['<!doctype html><html><body><svg></svg></body></html>'],
    ['<svg-icon>'],
    ['<!-- unterminated <svg>'],
    ['<?xml version="1.0"'],
    ['not markup'],
    [''],
  ])('rejects anything else: %s', (text) => {
    expect(isSvgDocument(text)).toBe(false);
  });

  // Regression for CodeQL js/redos: the old single regex backtracked exponentially on these.
  it('stays fast on crafted input', () => {
    const start = performance.now();

    isSvgDocument(`${'<!---->'.repeat(50_000)}<x`);
    isSvgDocument(`${'<!--'.repeat(50_000)}`);
    isSvgDocument(`${' <?xml'.repeat(50_000)}`);

    expect(performance.now() - start).toBeLessThan(500);
  });
});
