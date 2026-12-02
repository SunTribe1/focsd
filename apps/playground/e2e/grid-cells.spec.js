import { expect, test } from './fixtures/test.js';

// The data grid's typed cell displays (column `display`, `currency` and enum chips), each beside the
// same formatted text, on a grid the test builds on grid.html (the page's own grids stay as they are).

const COLUMNS = [
  { id: 'owner', header: 'Owner', display: 'avatar' },
  {
    id: 'sync',
    header: 'Sync',
    type: 'enum',
    display: 'status',
    options: [
      { value: 'ok', label: 'Synced', status: 'online' },
      { value: 'failed', label: 'Failed', status: 'error' },
    ],
  },
  { id: 'done', header: 'Done', type: 'number', display: 'progress', min: 0, max: 200 },
  { id: 'reminders', header: 'Reminders', type: 'boolean', display: 'boolean' },
  { id: 'updated', header: 'Updated', type: 'date', display: 'relative' },
  // Its href (a function) is added in the page: the safe one for row 1, a javascript: URL for row 2.
  { id: 'portal', header: 'Portal', display: 'link' },
  { id: 'amount', header: 'Amount', type: 'number', currency: 'EUR' },
  { id: 'trend', header: 'Trend', display: 'sparkline', formatOptions: { style: 'currency', currency: 'USD' } },
];

const ROWS = [
  { id: 1, owner: 'Amara Okafor', sync: 'ok', done: 50, reminders: true, portal: 'Open', amount: 1234.5, trend: [3, 9, 4, 12] },
  { id: 2, owner: 'Lukas Brandt', sync: 'failed', done: 400, reminders: false, portal: 'Unsafe', amount: 10, trend: [5] },
];

test.beforeEach(async ({ page }) => {
  await page.goto('/grid.html');
  await page.evaluate(
    ({ columns, rows }) => {
      const grid = /** @type {any} */ (document.createElement('focsd-data-grid'));

      grid.id = 'cells';
      grid.label = 'Typed cells';
      grid.locale = 'en-US';
      // A function cannot cross into the page, so the link column gets its href here.
      grid.columns = columns.map((c) =>
        c.id === 'portal' ? { ...c, href: (_value, row) => (row.id === 1 ? '/invoice/1' : 'javascript:alert(1)') } : c,
      );
      grid.rows = rows.map((r, i) => ({ ...r, updated: new Date(Date.now() - (i + 1) * 3 * 86_400_000).toISOString() }));
      document.body.append(grid);
    },
    { columns: COLUMNS, rows: ROWS },
  );
});

const cells = (page) => page.locator('#cells');

test('avatar, status, progress and boolean marks are decorative beside their text', async ({ page }) => {
  const grid = cells(page);

  await expect(grid.locator('[part~="person"] focsd-avatar').first()).toHaveAttribute('decorative', '');
  await expect(grid.locator('[part~="status-dot"]')).toHaveCount(2);
  await expect(grid.locator('[part~="status-dot"]').first()).toHaveAttribute('data-tone', 'positive');
  await expect(grid.locator('[part~="status-dot"]').nth(1)).toHaveAttribute('data-tone', 'critical');
  // 50 of 0..200 is a quarter; 400 is clamped to the full bar.
  await expect(grid.locator('[part~="progress-fill"]').first()).toHaveAttribute('style', /inline-size: 25%/);
  await expect(grid.locator('[part~="progress-fill"]').nth(1)).toHaveAttribute('style', /inline-size: 100%/);
  await expect(grid.locator('[part~="boolean"][data-value="true"] [part~="boolean-icon"]')).toHaveAttribute('aria-hidden', 'true');
  await expect(grid.locator('[part~="boolean"][data-value="false"]')).toHaveCount(1);
});

test('a relative date reads as time ago with the full date after it', async ({ page }) => {
  const time = cells(page).locator('time[part~="relative"]').first();

  await expect(time).toHaveText(/3 days ago/);
  await expect(time).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}T/);
});

test('a link cell links only to a safe URL', async ({ page }) => {
  const links = cells(page).locator('a[part~="cell-link"]');

  await expect(links).toHaveCount(1);
  await expect(links.first()).toHaveAttribute('href', '/invoice/1');
  await expect(links.first()).toHaveAttribute('tabindex', '-1');
  await expect(cells(page).getByText('Unsafe')).toBeVisible();
});

test('money shows in the column currency and a sparkline reads as its latest value', async ({ page }) => {
  const grid = cells(page);

  await expect(grid.getByText('€1,234.50')).toBeVisible();
  const spark = grid.locator('[part~="sparkline"]');

  await expect(spark).toHaveCount(1);
  await expect(spark).toHaveText('$12.00');
  await expect(spark.locator('svg')).toHaveAttribute('aria-hidden', 'true');
  await expect(spark.locator('polyline')).toHaveAttribute('points', /^0\.0,\d/);
});
