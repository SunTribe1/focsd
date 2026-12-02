import { expect, test } from './fixtures/test.js';
import { announcements, expectAnnounced, recordAnnouncements } from './fixtures/announcements.js';

// focsd-countdown on autoloader.html, which defines it as soon as the test adds one. The page clock is
// paused at START once the page has loaded, so the time left is exact and the end is reached without waiting.

const START = new Date('2026-03-15T10:01:00Z');

/**
 * Adds a countdown with these attributes and waits for it to render.
 * @param {import('@playwright/test').Page} page
 * @param {Record<string, string>} attributes
 */
async function countdown(page, attributes) {
  await page.evaluate((attrs) => {
    const el = document.createElement('focsd-countdown');

    for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
    el.addEventListener('focsd-finish', () => (window.__finished = (window.__finished ?? 0) + 1));
    document.body.append(el);
  }, attributes);
  const el = page.locator('focsd-countdown').last();

  await expect(el).toHaveJSProperty('hasUpdated', true);

  return el;
}

test.beforeEach(async ({ page }) => {
  await recordAnnouncements(page);
  await page.clock.install({ time: new Date(START.getTime() - 60_000) });
  await page.goto('/autoloader.html');
  await page.clock.pauseAt(START);
});

test('shows the time left as a named timer, in long units', async ({ page }) => {
  const el = await countdown(page, { datetime: '2026-03-17T13:05:05Z', label: 'Launch' });
  const timer = el.getByRole('timer', { name: 'Launch' });

  await expect(timer).toBeVisible();
  await expect(el.locator('[part~="segment"]')).toHaveText(['2 days', '03 hours', '04 minutes', '05 seconds']);
});

test('shows every unit after the first, ticks each second, and at minute precision shows no seconds', async ({ page }) => {
  const el = await countdown(page, { datetime: '2026-03-15T10:02:00Z' });

  await expect(el.locator('[part~="segment"]')).toHaveText(['1 minute', '00 seconds']);
  await page.clock.runFor(1000);
  await expect(el.locator('[part~="segment"]')).toHaveText(['59 seconds']);

  const minutes = await countdown(page, { datetime: '2026-03-15T12:31:00Z', precision: 'minute' });

  await expect(minutes.locator('[part~="segment"]')).toHaveText(['2 hours', '30 minutes']);
});

test('short units are read in full: the visible digits are hidden from assistive technology', async ({ page }) => {
  const el = await countdown(page, { datetime: '2026-03-15T13:01:00Z', 'unit-display': 'short' });

  await expect(el.locator('[part~="digits"]')).toHaveAttribute('aria-hidden', 'true');
  await expect(el.locator('.focsd-visually-hidden')).toHaveText('3 hours, 0 minutes, 0 seconds');
});

test('reaching zero announces once and fires focsd-finish once', async ({ page }) => {
  const el = await countdown(page, { datetime: '2026-03-15T10:01:03Z', label: 'Sale' });

  await page.clock.runFor(5000);
  await expect(el.locator('[part~="segment"]')).toHaveText(['0 seconds']);
  await expectAnnounced(page, 'Sale: time is up');
  await page.clock.runFor(5000);
  expect(await page.evaluate(() => window.__finished)).toBe(1);
  expect((await announcements(page)).filter((a) => a.text.includes('time is up'))).toHaveLength(1);
});

test('a time already past shows zero and fires nothing', async ({ page }) => {
  const el = await countdown(page, { datetime: '2026-03-01T00:00:00Z' });

  await expect(el.locator('[part~="segment"]')).toHaveText(['0 seconds']);
  await page.clock.runFor(2000);
  expect(await page.evaluate(() => window.__finished)).toBeUndefined();
});

test('a countdown removed before its end fires nothing; put back, it finishes on time', async ({ page }) => {
  await countdown(page, { datetime: '2026-03-15T10:01:05Z' });
  await page.evaluate(() => {
    window.__removed = document.querySelector('focsd-countdown');
    window.__removed.remove();
  });
  await page.clock.runFor(2000);
  expect(await page.evaluate(() => window.__finished)).toBeUndefined();
  await page.evaluate(() => document.body.append(window.__removed));
  await page.clock.runFor(5000);
  expect(await page.evaluate(() => window.__finished)).toBe(1);
});

test('a datetime that is not a date shows nothing and warns once', async ({ page }) => {
  const warnings = [];

  page.on('console', (message) => message.type() === 'warning' && warnings.push(message.text()));
  const el = await countdown(page, { datetime: 'soon' });

  await expect(el.getByRole('timer')).toHaveCount(0);
  expect(warnings.filter((w) => w.includes('"soon" is not a date'))).toHaveLength(1);
});
