import { test } from 'node:test';
import assert from 'node:assert/strict';
import { components } from '../src/data/catalogue.js';
import { examples } from '../src/data/examples/index.js';
import {
  DESCRIPTION_MAX,
  TITLE_MAX,
  componentDescription,
  componentStructuredData,
  componentTitle,
  homeStructuredData,
  plainText,
} from '../src/lib/structured-data.js';
import { filterSitemap, keepUrl } from '../src/integrations/sitemap-filter.mjs';

const SITE = 'https://focsd.dev';

test('component titles name the web component and fit a search result', () => {
  assert.equal(componentTitle('Button'), 'Button web component (accessible, MIT) | Focsd');

  const titles = components.map((c) => componentTitle(c.name));

  for (const title of titles) assert.ok(title.length <= TITLE_MAX, `${title} is ${title.length} characters`);
  assert.equal(new Set(titles).size, titles.length, 'every component title is unique');
});

test('component descriptions start with the summary, drop markup and fit a search result', () => {
  for (const c of components) {
    const summary = plainText(examples[c.slug].summary);
    const description = componentDescription(examples[c.slug].summary);

    assert.ok(description.length <= DESCRIPTION_MAX, `${c.slug}: ${description.length} characters`);
    assert.ok(description.startsWith(summary.slice(0, 40)), c.slug);
    assert.doesNotMatch(description, /`/, c.slug);
  }
});

test('plainText removes inline code and links', () => {
  assert.equal(plainText('Call `show()`, see [Toast](/components/toast/).'), 'Call show(), see Toast.');
});

test('the home graph has the site, the project and the software, with no ratings', () => {
  const data = homeStructuredData({
    site: SITE,
    repo: 'https://github.com/x/focsd',
    npm: 'https://www.npmjs.com/package/x',
    description: 'D.',
  });

  const types = data['@graph'].map((n) => n['@type']).flat();

  assert.deepEqual(types, ['WebSite', 'Organization', 'SoftwareSourceCode', 'SoftwareApplication']);
  const software = data['@graph'][2];

  assert.equal(software.applicationCategory, 'DeveloperApplication');
  assert.equal(software.offers.price, '0');
  assert.equal(software.codeRepository, 'https://github.com/x/focsd');
  assert.doesNotMatch(JSON.stringify(data), /aggregateRating|review|interactionStatistic/i);
});

test('a component graph is a TechArticle with a three-step breadcrumb', () => {
  const data = componentStructuredData({
    site: SITE,
    name: 'Button',
    slug: 'button',
    tag: 'focsd-button',
    category: 'Actions',
    description: 'D.',
  });

  const [article, crumbs] = data['@graph'];

  assert.equal(article['@type'], 'TechArticle');
  assert.equal(article.url, `${SITE}/components/button/`);
  assert.equal(crumbs['@type'], 'BreadcrumbList');
  assert.deepEqual(
    crumbs.itemListElement.map((i) => [i.position, i.item]),
    [
      [1, `${SITE}/`],
      [2, `${SITE}/components/`],
      [3, `${SITE}/components/button/`],
    ],
  );
});

test('the sitemap keeps pages and drops gallery fragments and noindex preview frames', () => {
  assert.ok(keepUrl(`${SITE}/components/button/`));
  assert.ok(keepUrl(`${SITE}/guides/blocks/`));
  assert.ok(!keepUrl(`${SITE}/gallery/button/`));
  assert.ok(!keepUrl(`${SITE}/examples/header/`));
  assert.ok(!keepUrl(`${SITE}/blocks/sign-in/`));

  const xml = `<urlset><url><loc>${SITE}/</loc></url><url><loc>${SITE}/gallery/button/</loc></url><url><loc>${SITE}/examples/x/</loc></url></urlset>`;

  assert.equal(filterSitemap(xml), `<urlset><url><loc>${SITE}/</loc></url></urlset>`);
});
