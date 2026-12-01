/**
 * Search metadata built from the catalog: page titles, meta descriptions and schema.org JSON-LD.
 * Kept here, not in the page templates, so the length limits and shapes are unit-tested.
 */

/** Search results cut titles at about 60 characters and descriptions at about 155. */
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 155;

const LICENSE = 'https://opensource.org/license/mit';

/**
 * Summary text without its inline markup: `code` and [links](/path) become plain words.
 * @param {string} text
 */
export const plainText = (text) =>
  text
    .replaceAll(/`([^`]+)`/g, '$1')
    .replaceAll(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .trim();

/** The first candidate that fits `max`, else the last one cut at a word boundary. */
function firstThatFits(/** @type {string[]} */ candidates, /** @type {number} */ max) {
  const fit = candidates.find((c) => c.length <= max);

  if (fit) return fit;
  const last = candidates.at(-1) ?? '';

  return `${last.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

/**
 * `Button web component (accessible, MIT) | Focsd`, shortened for long names.
 * @param {string} name
 */
export const componentTitle = (name) =>
  firstThatFits([`${name} web component (accessible, MIT) | Focsd`, `${name} web component | Focsd`, `${name} | Focsd`], TITLE_MAX);

/**
 * The component's summary, plus what it is when there is room.
 * @param {string} summary
 */
export function componentDescription(summary) {
  const text = plainText(summary);

  return firstThatFits(
    [
      `${text} A free, accessible web component for HTML, React, Vue, Angular and Svelte.`,
      `${text} A free, accessible web component for any framework.`,
      `${text} Free and accessible.`,
      text,
    ],
    DESCRIPTION_MAX,
  );
}

/**
 * The home page graph: the site, the project behind it, and the library as software.
 * No ratings, reviews or download counts: only what can be checked.
 * @param {{ site: string, repo: string, npm: string, description: string }} options
 */
export function homeStructuredData({ site, repo, npm, description }) {
  const home = `${site}/`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${home}#website`,
        name: 'Focsd',
        url: home,
        description,
        inLanguage: 'en',
        publisher: { '@id': `${home}#organization` },
      },
      {
        '@type': 'Organization',
        '@id': `${home}#organization`,
        name: 'Focsd',
        url: home,
        logo: `${site}/icon-512.png`,
        sameAs: [repo, npm],
      },
      {
        '@type': ['SoftwareSourceCode', 'SoftwareApplication'],
        '@id': `${home}#software`,
        name: 'Focsd',
        alternateName: 'Focsd web component library',
        description,
        url: home,
        codeRepository: repo,
        license: LICENSE,
        programmingLanguage: ['JavaScript', 'TypeScript', 'CSS'],
        runtimePlatform: 'Web browsers',
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Any (runs in web browsers)',
        keywords:
          'web components, web component library, custom elements, accessible components, WCAG 2.2, design system, UI library, framework agnostic, Lit, React, Vue, Angular, Svelte',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        author: { '@id': `${home}#organization` },
        sameAs: [repo, npm],
      },
    ],
  };
}

/**
 * A component page: the page as a technical article, and its place in the site.
 * @param {{ site: string, name: string, slug: string, tag: string, category: string, description: string }} options
 */
export function componentStructuredData({ site, name, slug, tag, category, description }) {
  const url = `${site}/components/${slug}/`;
  const home = `${site}/`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': `${url}#article`,
        headline: `${name} web component`,
        name: `${name} (${tag})`,
        description,
        url,
        inLanguage: 'en',
        articleSection: category,
        keywords: `${name}, ${tag}, web component, custom element, accessible, WCAG 2.2`,
        isAccessibleForFree: true,
        license: LICENSE,
        isPartOf: { '@type': 'WebSite', '@id': `${home}#website`, name: 'Focsd', url: home },
        about: { '@type': 'SoftwareSourceCode', '@id': `${home}#software`, name: 'Focsd' },
        publisher: { '@type': 'Organization', '@id': `${home}#organization`, name: 'Focsd', url: home },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Focsd', item: home },
          { '@type': 'ListItem', position: 2, name: 'Components', item: `${site}/components/` },
          { '@type': 'ListItem', position: 3, name, item: url },
        ],
      },
    ],
  };
}
