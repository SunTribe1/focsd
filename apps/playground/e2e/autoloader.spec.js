import { readFileSync } from 'node:fs';
import { expect, test } from './fixtures/test.js';

// @focsd-dev/components/autoloader.js on a page that imports no element module (autoloader.html).

/** @param {import('@playwright/test').Page} page */
const warnings = (page) => {
  /** @type {string[]} */
  const seen = [];

  page.on('console', (message) => {
    if (message.type() === 'warning' && message.text().includes('autoloader')) seen.push(message.text());
  });

  return seen;
};

/**
 * @param {import('@playwright/test').Page} page
 * @param {string} tag
 */
const isDefined = (page, tag) => page.evaluate((name) => customElements.get(name) !== undefined, tag);

test('an element present at load upgrades', async ({ page }) => {
  await page.goto('/autoloader.html');

  await expect(page.getByRole('switch', { name: 'Notifications' })).toBeVisible();
  await expect(page.locator('#at-load')).toHaveJSProperty('checked', false);
});

test('a parent and its parts upgrade: focsd-tab inside focsd-tabs', async ({ page }) => {
  await page.goto('/autoloader.html');

  await expect(page.getByRole('tablist', { name: 'Plans' })).toBeVisible();
  await expect(page.getByRole('tab')).toHaveCount(2);
  await page.getByRole('tab', { name: 'Yearly' }).click();
  await expect(page.getByRole('tab', { name: 'Yearly' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel', { name: 'Yearly' })).toHaveText('Billed once a year.');
});

test('an element added later upgrades', async ({ page }) => {
  await page.goto('/autoloader.html');
  await expect(page.getByRole('switch', { name: 'Notifications' })).toBeVisible();
  expect(await isDefined(page, 'focsd-checkbox')).toBe(false);

  // Nested inside a plain element, so the observer has to look below the added node.
  await page.locator('#later').evaluate((section) => {
    section.insertAdjacentHTML('beforeend', '<div><p><focsd-checkbox>Remember me</focsd-checkbox></p></div>');
  });

  await expect(page.getByRole('checkbox', { name: 'Remember me' })).toBeVisible();
});

test('discover() loads the elements in a shadow root, which the observer does not see', async ({ page }) => {
  await page.goto('/autoloader.html');
  await expect(page.getByRole('switch', { name: 'Notifications' })).toBeVisible();
  expect(await isDefined(page, 'focsd-badge')).toBe(false);

  await page.evaluate(() => window.__discover(document.getElementById('shadow-host').shadowRoot));

  expect(await isDefined(page, 'focsd-badge')).toBe(true);
  // Playwright's CSS locators pierce open shadow roots.
  await expect
    .poll(() => page.locator('#shadow-host focsd-badge').evaluate((badge) => badge.matches(':defined') && badge.shadowRoot !== null))
    .toBe(true);
});

test('an unknown focsd-* tag warns once, however many there are', async ({ page }) => {
  const seen = warnings(page);

  await page.goto('/autoloader.html');
  await expect(page.getByRole('switch', { name: 'Notifications' })).toBeVisible();

  await page.locator('#later').evaluate((section) => {
    section.insertAdjacentHTML('beforeend', '<focsd-not-an-element></focsd-not-an-element><focsd-not-an-element></focsd-not-an-element>');
  });
  await page.locator('#later').evaluate((section) => {
    section.insertAdjacentHTML('beforeend', '<p><focsd-not-an-element></focsd-not-an-element></p>');
  });
  // A known element added after the unknown one proves the observer has run past it.
  await page.locator('#later').evaluate((section) => {
    section.insertAdjacentHTML('beforeend', '<focsd-spinner label="Loading"></focsd-spinner>');
  });
  await expect.poll(() => isDefined(page, 'focsd-spinner')).toBe(true);

  expect(seen.filter((text) => text.includes('<focsd-not-an-element>'))).toHaveLength(1);
});

/** A module request that fails until `heal()` is called. */
const METER = /\/focsd-meter\.js(\?|$)/;

/** @param {import('@playwright/test').Page} page */
const addMeter = (page) =>
  page.locator('#later').evaluate((section) => {
    section.insertAdjacentHTML('beforeend', '<focsd-meter label="Storage" value="40"></focsd-meter>');
  });

test('a failed import warns once and leaves the element undefined', async ({ page }) => {
  const seen = warnings(page);

  await page.route(METER, (route) => route.abort());
  await page.goto('/autoloader.html');
  await expect(page.getByRole('switch', { name: 'Notifications' })).toBeVisible();

  await addMeter(page);
  await expect.poll(() => seen.filter((text) => text.includes('could not load <focsd-meter>')).length).toBe(1);
  expect(await isDefined(page, 'focsd-meter')).toBe(false);
});

test('a failed import is tried again when the element is added again', async ({ page, browserName }) => {
  // Chromium keeps a failed module fetch in the page's module map, so the same URL fails again until reload.
  test.skip(browserName === 'chromium', 'Chromium caches a failed module import for the page');

  await page.route(METER, (route) => route.abort());
  await page.goto('/autoloader.html');
  await expect(page.getByRole('switch', { name: 'Notifications' })).toBeVisible();

  await addMeter(page);
  await expect.poll(() => page.locator('focsd-meter').count()).toBe(1);
  await page.unroute(METER);
  await addMeter(page);

  await expect.poll(() => isDefined(page, 'focsd-meter')).toBe(true);
});

/** Every tag in the autoloader's loader map, read from its source. */
const MAPPED = [
  ...readFileSync(new URL('../../../packages/components/src/autoloader.js', import.meta.url), 'utf8').matchAll(
    /^ {2}'(focsd-[a-z-]+)': \(\) => import\(/gm,
  ),
].map(([, tag]) => tag);

test('every tag in the loader map loads a module that defines that tag', async ({ page }) => {
  expect(MAPPED.length).toBeGreaterThan(100);
  await page.goto('/autoloader.html');

  // preload() imports without creating elements, so no element renders without its data.
  await page.evaluate((tags) => window.__preload(...tags), MAPPED);
  const missing = await page.evaluate((tags) => tags.filter((tag) => !customElements.get(tag)), MAPPED);

  expect(missing).toEqual([]);
});
