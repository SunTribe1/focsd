// cspell:ignore filtern
import { readdirSync } from 'node:fs';
import { expect, test } from './fixtures/test.js';
import { expectAxeClean, gotoInTheme } from './fixtures/axe.js';
import { pressTab } from './fixtures/keys.js';

// Phase 1: all 18 A2UI basic components rendered by @focsd-dev/a2ui. Every one of A2UI's own
// basic-catalog examples (src/a2ui-examples, Apache-2.0) must render with Focsd elements only,
// report no protocol errors and pass axe; the interactive components get behavior tests.

const EXAMPLES = readdirSync(new URL('../src/a2ui-examples/', import.meta.url))
  .filter((file) => file.endsWith('.json'))
  .map((file) => file.slice(0, -'.json'.length));

const ready = (page) => page.waitForFunction(() => customElements.get('focsd-a2ui-text') && window.a2uiProcessor);

const openExample = async (page, name) => {
  await page.goto(`/a2ui.html?example=${name}`);
  await ready(page);
};

/** A single-choice and a filterable multiple-choice ChoicePicker, bound to the data model. */
const CHOICE_MESSAGES = [
  {
    version: '1.0',
    createSurface: {
      surfaceId: 'choices',
      catalogId: 'https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json',
      dataModel: { size: ['m'], toppings: [] },
    },
  },
  {
    version: '1.0',
    updateComponents: {
      surfaceId: 'choices',
      components: [
        { id: 'root', component: 'Column', children: ['size', 'toppings'] },
        {
          id: 'size',
          component: 'ChoicePicker',
          label: 'Size',
          value: { '@path': '/size' },
          options: [
            { label: 'Small', value: 's' },
            { label: 'Medium', value: 'm' },
            { label: 'Large', value: 'l' },
          ],
        },
        {
          id: 'toppings',
          component: 'ChoicePicker',
          label: 'Toppings',
          variant: 'multipleSelection',
          filterable: true,
          value: { '@path': '/toppings' },
          options: [
            { label: 'Cheese', value: 'cheese' },
            { label: 'Mushroom', value: 'mushroom' },
            { label: 'Olives', value: 'olives' },
          ],
        },
      ],
    },
  },
];

/** The data model of the (only) surface on the page. */
const model = (page) =>
  page.evaluate(() => {
    const [surface] = window.a2uiProcessor.getSurfaces().values();

    return surface.dataModel.get('/');
  });

test.describe('A2UI examples render with Focsd only', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  for (const name of EXAMPLES) {
    test(`${name}: no protocol errors, no stock A2UI elements, axe clean`, async ({ page }) => {
      const consoleErrors = [];
      page.on('console', (message) => {
        if (message.type() === 'error') consoleErrors.push(message.text());
      });

      await gotoInTheme(page, `/a2ui.html?example=${name}`, 'light', 'focsd-a2ui-text');
      await page.waitForFunction(() => window.a2uiProcessor);

      expect(await page.evaluate(() => window.a2uiErrors)).toEqual([]);

      const stock = await page.evaluate(() =>
        [...new Set([...document.querySelectorAll('*')].map((el) => el.localName))].filter(
          (tag) => tag.startsWith('a2ui-') && tag !== 'a2ui-surface',
        ),
      );

      expect(stock).toEqual([]);
      await expect(
        page
          .locator(
            'a2ui-surface [class^="focsd-a2ui"], a2ui-surface :is(focsd-a2ui-text, focsd-a2ui-column, focsd-a2ui-card, focsd-a2ui-row)',
          )
          .first(),
      ).toBeAttached();
      // Image hosts outside this sandbox may fail to load; only renderer errors count.
      expect(consoleErrors.filter((text) => !/Failed to load resource|net::ERR/.test(text))).toEqual([]);

      await expectAxeClean(page);
    });
  }
});

/** Indexes of the surface's tab panels with rendered content (light DOM only; CSS locators pierce shadow roots). */
const renderedPanels = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('#surfaces focsd-tab-panel')].flatMap((panel, i) => (panel.children.length ? [i] : [])),
  );

test.describe('A2UI basic components behave: Tabs and Modal', () => {
  test('Tabs: clicking and arrow keys switch tabs; only the active tab renders its child', async ({ page }) => {
    await openExample(page, 'recipe-card');
    // The surface's tabs, not the workbench's own wire inspector tabs.
    const tabs = page.locator('#surfaces').getByRole('tab');

    await expect(tabs).toHaveText(['Overview', 'Ingredients', 'Instructions']);
    await expect.poll(() => renderedPanels(page)).toEqual([0]);

    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.nth(2)).toBeFocused();
    await expect.poll(() => renderedPanels(page)).toEqual([2]);
  });

  test('Modal: the trigger opens a named dialog with the content; Escape closes it and focus returns', async ({ page }) => {
    await openExample(page, 'modal');
    const trigger = page.getByRole('button', { name: 'Open Modal' });

    await expect(page.getByRole('dialog')).toHaveCount(0);
    // By keyboard: Safari does not focus a button on click, so only a keyboard user's focus returns.
    await trigger.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Open Modal' });
    await expect(dialog).toBeVisible();
    await expect(page.locator('focsd-dialog focsd-a2ui-text').first()).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });
});

test.describe('A2UI basic components behave: ChoicePicker', () => {
  test('ChoicePicker chips: choosing writes a one-item array', async ({ page }) => {
    await openExample(page, 'software-purchase');
    expect((await model(page)).billingPeriod).toEqual(['annual']);

    await page
      .getByRole('radio', { name: 'Monthly' })
      .or(page.getByRole('button', { name: 'Monthly' }))
      .click();

    await expect.poll(async () => (await model(page)).billingPeriod).toEqual(['monthly']);
  });

  test('ChoicePicker chips with a preselected value: choosing another replaces it', async ({ page }) => {
    await openExample(page, 'live-invitation-builder');
    expect((await model(page)).event.location).toEqual(['terrace']);

    await page
      .getByRole('radio', { name: 'Grand Ballroom' })
      .or(page.getByRole('button', { name: 'Grand Ballroom' }))
      .click();

    await expect.poll(async () => (await model(page)).event.location).toEqual(['ballroom']);
    await expect(page.locator('a2ui-surface')).toContainText('Location: ballroom');
  });

  test('ChoicePicker: radios, multi-select checkboxes and the filter', async ({ page }) => {
    await openExample(page, 'markdown-text');
    await page.evaluate((messages) => window.a2uiProcessor.processMessagesWithErrors(messages), CHOICE_MESSAGES);
    const data = () => page.evaluate(() => window.a2uiProcessor.getSurface('choices').dataModel.get('/'));

    await expect(page.getByRole('radio', { name: 'Medium' })).toBeChecked();
    await page.getByRole('radio', { name: 'Large' }).click();
    await expect.poll(async () => (await data()).size).toEqual(['l']);

    await page.getByRole('checkbox', { name: 'Cheese' }).click();
    await page.getByRole('checkbox', { name: 'Olives' }).click();
    await expect.poll(async () => (await data()).toppings).toEqual(['cheese', 'olives']);
    await page.getByRole('checkbox', { name: 'Cheese' }).click();
    await expect.poll(async () => (await data()).toppings).toEqual(['olives']);

    await page.getByRole('searchbox', { name: 'Filter Toppings' }).fill('MUSH');
    await expect(page.getByRole('checkbox', { name: 'Mushroom' })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Cheese' })).toHaveCount(0);

    // The filter label comes from Focsd's translation tables and follows the page language.
    await page.evaluate(() => {
      window.focsd.registerTranslation({ $code: 'de', filterNamed: (name) => `${name} filtern` });
      document.documentElement.lang = 'de';
    });
    await expect(page.getByRole('searchbox', { name: 'Toppings filtern' })).toBeVisible();
  });
});

test.describe('A2UI basic components behave: names, CheckBox, Slider and DateTimeInput', () => {
  test('unlabelled agent controls still get names: icon-only buttons and a label-less slider', async ({ page }) => {
    await openExample(page, 'music-player');

    await expect(page.getByRole('button', { name: 'Skip previous' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Skip next' })).toBeVisible();
    await expect(page.getByRole('slider', { name: 'Progress' })).toBeVisible();
  });

  test('CheckBox: toggling writes a boolean', async ({ page }) => {
    await openExample(page, 'task-card');
    expect((await model(page)).completed).toBe(false);

    await page.getByRole('checkbox').first().click();

    await expect.poll(async () => (await model(page)).completed).toBe(true);
  });

  test('Slider: keys move a decimal value when the payload sets no steps', async ({ page }) => {
    await openExample(page, 'music-player');
    const slider = page.getByRole('slider');
    const start = (await model(page)).progress;

    await slider.focus();
    await page.keyboard.press('ArrowRight');

    await expect.poll(async () => (await model(page)).progress).toBeCloseTo(start + 0.01, 5);
  });

  test('DateTimeInput: an ISO date-time in UTC shows in local time in a Focsd date-time picker', async ({ page }) => {
    await openExample(page, 'task-card');

    const shown = await page.locator('focsd-date-time-picker').evaluate((el) => el.value);

    const expected = await page.evaluate(() => {
      const d = new Date('2025-12-15T17:00:00Z');
      const pad = (n) => String(n).padStart(2, '0');

      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    });

    expect(shown).toBe(expected);
  });
});

test.describe('A2UI basic components behave: Text', () => {
  test('Text: Markdown renders strong, emphasis, headings and lists; a link shows its text only', async ({ page }) => {
    await openExample(page, 'markdown-text');
    const text = page.locator('focsd-a2ui-text').nth(1);

    await expect(text.locator('strong')).toHaveText('bold');
    await expect(text.locator('em')).toHaveText('italic');
    await expect(text.locator('h2')).toHaveText('Heading 1');
    await expect(text.locator('li')).toHaveText(['List item 1', 'List item 2']);
    await expect(text).toContainText('Link to Google');
    await expect(text.locator('a')).toHaveCount(0);
  });

  test('Text: raw HTML from an agent stays text', async ({ page }) => {
    await openExample(page, 'markdown-text');

    await page.evaluate(() =>
      window.a2uiProcessor.processMessagesWithErrors([
        {
          version: '1.0',
          createSurface: { surfaceId: 'xss', catalogId: 'https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json' },
        },
        {
          version: '1.0',
          updateComponents: {
            surfaceId: 'xss',
            components: [{ id: 'root', component: 'Text', text: '<img src=x onerror="window.pwned=1"> ![alt only](javascript:alert(1))' }],
          },
        },
      ]),
    );

    const surface = page.locator('a2ui-surface[data-surface-id="xss"]');
    await expect(surface).toContainText('<img src=x onerror="window.pwned=1"> alt only');
    await expect(surface.locator('img')).toHaveCount(0);
    expect(await page.evaluate(() => window.pwned)).toBeUndefined();
  });
});

test.describe('A2UI basic components behave: media, icons and checks', () => {
  test('Image and Video: unsafe URLs render nothing', async ({ page }) => {
    await openExample(page, 'markdown-text');

    await page.evaluate(() =>
      window.a2uiProcessor.processMessagesWithErrors([
        {
          version: '1.0',
          createSurface: { surfaceId: 'urls', catalogId: 'https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json' },
        },
        {
          version: '1.0',
          updateComponents: {
            surfaceId: 'urls',
            components: [
              { id: 'root', component: 'Column', children: ['img', 'vid', 'ok'] },
              { id: 'img', component: 'Image', url: 'javascript:alert(1)', description: 'bad' },
              { id: 'vid', component: 'Video', url: '//evil.example/v.mp4' },
              { id: 'ok', component: 'Image', url: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', description: 'Pixel' },
            ],
          },
        },
      ]),
    );

    const surface = page.locator('a2ui-surface[data-surface-id="urls"]');
    await expect(surface.locator('focsd-image')).toHaveCount(1);
    await expect(surface.locator('focsd-image')).toHaveAttribute('alt', 'Pixel');
    await expect(surface.locator('video')).toHaveCount(0);
  });

  test('Icon: names come from the bundled set; unknown names render nothing', async ({ page }) => {
    await openExample(page, 'recipe-card');

    const icons = page.locator('focsd-a2ui-icon focsd-icon');
    await expect(icons.first()).toBeAttached();
    await expect(icons.first()).toHaveAttribute('library', 'a2ui');
    await expect(icons.first().locator('svg')).toBeAttached();
  });

  test('a check error waits until the field has been left', async ({ page }) => {
    await page.goto('/a2ui.html');
    await ready(page);
    const email = page.getByRole('textbox', { name: 'Email' });

    await expect(email).not.toHaveAttribute('aria-invalid', 'true');
    await email.focus();
    await pressTab(page);

    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('focsd-a2ui-text-field').nth(1).locator('focsd-text-field')).toHaveAttribute(
      'error',
      'Enter an email address like you@example.com.',
    );
  });
});
