import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { expect, test } from './fixtures/test.js';
import { generateTablerPaths, TABLER_NAMES } from '../../../packages/primitives/scripts/build-icons.mjs';

const require = createRequire(new URL('../../../packages/primitives/package.json', import.meta.url));
const tablerDir = join(dirname(require.resolve('@tabler/icons/package.json')), 'icons/outline');

const ATTRS =
  'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

/** Tabler's own file, drawn in black (its bounding-box path has stroke="none"). */
const tablerMarkup = (tablerName) =>
  readFileSync(join(tablerDir, `${tablerName}.svg`), 'utf8')
    .replace(/<svg\b[^>]*>/, `<svg ${ATTRS}>`)
    .replaceAll('currentColor', 'black');

test('default icons draw exactly what Tabler draws', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Geometry check: one engine is enough');
  const paths = generateTablerPaths();

  const pairs = Object.entries(TABLER_NAMES).map(([name, tablerName]) => ({
    name,
    ours: `<svg ${ATTRS}><path d="${paths[name]}"/></svg>`,
    theirs: tablerMarkup(tablerName),
  }));

  await page.goto('/icons.html');

  const diffs = await page.evaluate(async (list) => {
    const size = 96;

    const pixels = async (markup) => {
      const img = new Image(size, size);
      img.src = `data:image/svg+xml,${encodeURIComponent(markup)}`;
      await img.decode();
      const canvas = new OffscreenCanvas(size, size);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, size, size);

      return ctx.getImageData(0, 0, size, size).data;
    };

    const out = {};

    for (const { name, ours, theirs } of list) {
      const [a, b] = await Promise.all([pixels(ours), pixels(theirs)]);
      let differing = 0;

      for (let i = 3; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 64) differing += 1;
      out[name] = differing;
    }

    return out;
  }, pairs);

  // Anti-aliasing where overlapping strokes merge may differ on a handful of edge pixels.
  for (const [name, differing] of Object.entries(diffs)) expect(differing, name).toBeLessThanOrEqual(12);
});
