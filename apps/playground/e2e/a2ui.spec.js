import { expect, test } from './fixtures/test.js';
import { THEMES, expectAxeClean, gotoInTheme } from './fixtures/axe.js';
import { pressTab } from './fixtures/keys.js';

// a2ui.html: a scripted A2UI v1.0 agent turn rendered by @focsd-dev/a2ui (spike: Button,
// all 18 basic components are Focsd; this page uses Button, TextField, Row, Column, Text, Divider).

const open = async (page) => {
  await page.goto('/a2ui.html');
  await page.waitForFunction(() => customElements.get('focsd-a2ui-text-field') && customElements.get('focsd-text-field'));
};

/** What the renderer sent to the agent (newest first), as the page logs it. */
const outbound = async (page) => JSON.parse((await page.locator('#outbound').textContent()) || '[]');

/** The surface's data model, read straight from the processor. */
const model = (page) => page.evaluate(() => window.a2uiProcessor.getSurface('newsletter').dataModel.get('/'));

const nameField = (page) => page.getByRole('textbox', { name: 'Name' });
const emailField = (page) => page.getByRole('textbox', { name: 'Email' });
const subscribe = (page) => page.getByRole('button', { name: 'Subscribe' });

test.describe('A2UI spike: rendering and binding', () => {
  test('renders the agent surface with Focsd elements only', async ({ page }) => {
    await open(page);

    await expect(page.locator('focsd-a2ui-column focsd-a2ui-text h2')).toHaveText('Join the newsletter');
    await expect(page.locator('focsd-a2ui-text-field focsd-text-field')).toHaveCount(2);
    await expect(page.locator('focsd-a2ui-row focsd-a2ui-button focsd-button')).toHaveCount(2);
    await expect(page.locator('focsd-a2ui-button focsd-button').nth(0)).toHaveAttribute('variant', 'quiet');
    await expect(page.locator('focsd-a2ui-button focsd-button').nth(1)).toHaveAttribute('variant', 'action');
    await expect(page.locator('focsd-a2ui-divider focsd-separator')).toHaveCount(1);
    await expect(page.locator('a2ui-divider')).toHaveCount(0);
    expect(await outbound(page)).toEqual([]);
  });

  test('loads exactly one copy of Lit', async ({ page }) => {
    await open(page);

    expect(await page.evaluate(() => window.litElementVersions)).toHaveLength(1);
  });

  test('typing writes the data model (two-way binding)', async ({ page }) => {
    await open(page);

    await nameField(page).fill('Ada');
    await emailField(page).fill('ada@example.com');

    expect(await model(page)).toEqual({ form: { name: 'Ada', email: 'ada@example.com' } });
  });

  test('a failing check shows as the Focsd field error once touched, and clears when the value passes', async ({ page }) => {
    await open(page);
    const email = page.locator('focsd-a2ui-text-field').nth(1).locator('focsd-text-field');

    await expect(email).not.toHaveAttribute('error');
    await emailField(page).fill('not an email');
    await emailField(page).blur();
    await expect(email).toHaveAttribute('error', 'Enter an email address like you@example.com.');
    await expect(emailField(page)).toHaveAttribute('aria-invalid', 'true');

    await emailField(page).fill('ada@example.com');

    await expect(email).not.toHaveAttribute('error');
    await expect(emailField(page)).not.toHaveAttribute('aria-invalid', 'true');
  });
});

test.describe('A2UI spike: actions', () => {
  test('clicking Subscribe sends an action with the bound values resolved', async ({ page }) => {
    await open(page);

    await nameField(page).fill('Ada');
    await emailField(page).fill('ada@example.com');
    await subscribe(page).click();

    await expect.poll(async () => (await outbound(page)).length).toBe(1);
    const [{ version, action }] = await outbound(page);
    expect(version).toBe('1.0');
    expect(action).toMatchObject({
      name: 'subscribe',
      surfaceId: 'newsletter',
      sourceComponentId: 'subscribe',
      context: { name: 'Ada', email: 'ada@example.com' },
    });
    expect(Number.isNaN(Date.parse(action.timestamp))).toBe(false);
  });

  test('the keyboard alone fills the form and sends the action', async ({ page }) => {
    await open(page);

    await nameField(page).focus();
    await page.keyboard.type('Grace');
    await pressTab(page);
    await page.keyboard.type('grace@example.com');
    await pressTab(page);
    await expect(page.getByRole('button', { name: 'Not now' })).toBeFocused();
    await pressTab(page);
    await expect(subscribe(page)).toBeFocused();
    await page.keyboard.press('Enter');

    await expect
      .poll(async () => (await outbound(page))[0]?.action?.context)
      .toEqual({
        name: 'Grace',
        email: 'grace@example.com',
      });
  });

  test('the borderless button sends its own action', async ({ page }) => {
    await open(page);

    await page.getByRole('button', { name: 'Not now' }).click();

    await expect.poll(async () => (await outbound(page))[0]?.action?.name).toBe('dismiss');
  });
});

test.describe('A2UI spike accessibility', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  for (const theme of THEMES) {
    test(`a2ui.html has no axe violations in the ${theme} theme`, async ({ page }) => {
      await gotoInTheme(page, '/a2ui.html', theme, 'focsd-a2ui-text-field');
      await expect(page.locator('focsd-text-field')).toHaveCount(2);

      await expectAxeClean(page);
    });
  }
});

// theme.css bridges A2UI's own tokens to Focsd's, so components from other catalogs (or A2UI's
// stock elements) follow the Focsd theme on the same surface.
test.describe('theme.css maps --a2ui-* tokens to Focsd tokens', () => {
  for (const theme of THEMES) {
    test(`in the ${theme} theme`, async ({ page }) => {
      await gotoInTheme(page, '/a2ui.html', theme, 'focsd-a2ui-text-field');

      const pairs = await page.evaluate(() => {
        const resolve = (prop, value) => {
          const probe = document.createElement('div');
          probe.style.setProperty(prop, value);
          document.body.append(probe);
          const computed = getComputedStyle(probe).getPropertyValue(prop);
          probe.remove();

          return computed;
        };

        const color = (a2ui, focsd) => [resolve('color', `var(${a2ui}, rgb(1, 2, 3))`), resolve('color', `var(${focsd})`)];

        return {
          primary: color('--a2ui-color-primary', '--focsd-action'),
          onPrimary: color('--a2ui-color-on-primary', '--focsd-on-action'),
          surface: color('--a2ui-color-surface', '--focsd-surface'),
          text: color('--a2ui-color-on-surface', '--focsd-ink'),
          border: color('--a2ui-color-border', '--focsd-edge'),
          error: color('--a2ui-textfield-color-error', '--focsd-critical'),
          radius: [
            resolve('border-top-left-radius', 'var(--a2ui-border-radius, 99px)'),
            resolve('border-top-left-radius', 'var(--focsd-radius-control)'),
          ],
          font: [resolve('font-family', 'var(--a2ui-font-family-title, serif)'), resolve('font-family', 'var(--focsd-font-sans)')],
        };
      });

      for (const [name, [a2ui, focsd]] of Object.entries(pairs)) expect(a2ui, name).toBe(focsd);
    });
  }
});

// The workbench page around the surface, and the docs' example payload.
test.describe('A2UI workbench: the docs payload', () => {
  test('the docs example payload renders, validates and sends its form as the action context', async ({ page }) => {
    await page.goto('/a2ui.html?example=table-booking');
    await page.waitForFunction(() => window.a2uiProcessor && customElements.get('focsd-a2ui-text-field'));
    expect(await page.evaluate(() => window.a2uiErrors)).toEqual([]);
    await expect(page.getByRole('heading', { name: 'Table booking', level: 2 })).toBeVisible();
    await expect(page.locator('#surfaces').getByRole('heading', { name: 'Book a table at Lantern House' })).toBeVisible();

    await page
      .locator('#surfaces')
      .getByRole('radio', { name: '4 people' })
      .or(page.locator('#surfaces').getByRole('button', { name: '4 people' }))
      .first()
      .click();
    await page.locator('#surfaces').getByRole('textbox', { name: 'Notes for the restaurant' }).fill('Window seat if possible');
    await page.locator('#surfaces').getByRole('button', { name: 'Book table' }).click();
    await expect
      .poll(async () => (await outbound(page))[0]?.action?.context)
      .toEqual({
        party: ['4'],
        when: '2026-12-04T19:30:00',
        notes: 'Window seat if possible',
      });
    await expect(page.locator('#wb-event-count')).toHaveText('1');
    await expectAxeClean(page);
  });
});

test.describe('A2UI workbench: navigation', () => {
  test('the sidebar marks the current payload, filters by name and links to each one', async ({ page }) => {
    await page.goto('/a2ui.html?example=login-form');
    await page.waitForFunction(() => window.a2uiProcessor);
    const nav = page.getByRole('navigation', { name: 'Payloads' });
    await expect(nav.getByRole('link', { name: 'Login Form with Validation' })).toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('heading', { name: 'Login Form with Validation', level: 2 })).toBeVisible();

    await page.getByRole('searchbox', { name: 'Filter payloads' }).fill('music');
    await expect(nav.getByRole('link')).toHaveCount(1);
    await page.getByRole('searchbox', { name: 'Filter payloads' }).fill('no such payload');
    await expect(page.getByText('No payload matches.')).toBeVisible();
    await page.getByRole('searchbox', { name: 'Filter payloads' }).fill('music');
    await nav.getByRole('link', { name: 'Music Player' }).click();
    await expect(page).toHaveURL(/example=music-player/);
  });

  test('payloads switch in place: previous and next follow the sidebar, and Back returns', async ({ page }) => {
    await page.goto('/a2ui.html?example=task-card');
    await page.waitForFunction(() => window.a2uiProcessor);
    await page.evaluate(() => {
      window.notReloaded = true;
    });
    await expect(page.getByRole('link', { name: 'Previous payload: Step Counter' })).toBeVisible();
    await page.getByRole('link', { name: 'Next payload: Track List' }).click();
    await expect(page).toHaveURL(/example=track-list/);
    await expect(page.getByRole('heading', { name: 'Track List', level: 2 })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Payloads' }).getByRole('link', { name: 'Track List' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Task Card', level: 2 })).toBeVisible();
    expect(await page.evaluate(() => window.notReloaded)).toBe(true);
  });
});

test.describe('A2UI workbench: rendering options', () => {
  test('a Row keeps its items on one line, as the A2UI stock Row does', async ({ page }) => {
    await page.goto('/a2ui.html?example=task-card');
    await page.waitForFunction(() => window.a2uiProcessor && customElements.get('focsd-a2ui-row'));

    const tops = await page
      .locator('#surfaces focsd-a2ui-card focsd-a2ui-row')
      .first()
      .evaluate((row) => [...row.children].map((child) => Math.round(child.getBoundingClientRect().top)));

    expect(new Set(tops).size).toBe(1);
  });

  test('the processor locale formats currency in that locale', async ({ page }) => {
    for (const [locale, amount] of [
      ['en-US', '12,458.32'],
      ['de-DE', '12.458,32'],
    ]) {
      await page.goto(`/a2ui.html?example=account-balance&locale=${locale}`);
      await page.waitForFunction(() => window.a2uiProcessor && customElements.get('focsd-a2ui-text'));
      await expect(page.locator('#surfaces')).toContainText(amount);
    }
  });
});

test.describe('A2UI workbench: preview controls', () => {
  test('replay renders the payload again from the start and clears the events', async ({ page }) => {
    await open(page);
    await page.getByRole('textbox', { name: 'Name' }).fill('Ana');
    await page.getByRole('button', { name: 'Not now' }).click();
    await expect(page.locator('#wb-event-count')).toHaveText('1');
    await page.getByRole('button', { name: 'Replay payload' }).click();
    await expect(page.locator('#wb-event-count')).toHaveText('0');
    await expect(page.getByRole('textbox', { name: 'Name' })).toHaveValue('');
  });

  test('the preview width switch narrows the frame', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Full' }).click();
    await expect(page.locator('#surfaces')).toHaveAttribute('data-viewport', 'full');
    await page.getByRole('button', { name: 'Phone' }).click();
    await expect(page.locator('#surfaces')).toHaveAttribute('data-viewport', 'phone');
    await expect.poll(async () => (await page.locator('#surfaces').boundingBox()).width).toBeLessThanOrEqual(391);
  });
});
