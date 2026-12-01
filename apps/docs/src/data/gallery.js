/**
 * Build-time data for the components gallery's code drawer and filter bar: one entry per catalog
 * component, read from the same sources as the component pages (catalog, examples, manifest), so
 * a new component or a new `more` example shows up in the gallery without edits here.
 */
import { components, apiFor, reactWrappers } from './catalogue.js';
import { examples } from './examples/index.js';
import { inline, primaryElement, SCRIPT_CLOSE, SCRIPT_OPEN } from './markup.js';
import { pascalCase, usageSnippets } from '../lib/usage-snippets.js';
import { formatExampleHtml, formatUsage } from '../lib/format-example.js';

/** How many attributes the drawer's API summary lists before pointing to the full page. */
const API_ATTRIBUTE_LIMIT = 6;

/** Attributes many elements share (form plumbing, ARIA): listed after the ones that make a component itself. */
const SHARED_ATTRIBUTES = new Set(['name', 'disabled', 'required', 'readonly', 'form', 'autofocus', 'lang', 'dir']);

/**
 * The summary's order: attributes the example uses first, then the component's own, then shared ones.
 * Stable, so the manifest's order holds within each group.
 * @param {{ name: string }[]} attributes
 * @param {string} html the main example's markup
 */
function rankAttributes(attributes, html) {
  const used = new Set([...html.matchAll(/\s([a-z][a-z0-9-]*)(?=[\s=>/])/g)].map((m) => m[1]));

  const rank = (/** @type {{ name: string }} */ a) =>
    used.has(a.name) ? 0 : SHARED_ATTRIBUTES.has(a.name) || a.name.startsWith('aria-') ? 2 : 1;

  return attributes.toSorted((a, b) => rank(a) - rank(b));
}

/**
 * @typedef {{ key: string, html: string, script?: string, frame: boolean, code: string }} GalleryDemo
 *   A live example: `key` names its script (and its frame page, `/examples/<key>/`).
 * @typedef {{ id: string, title: string, summaryHtml: string, demo: GalleryDemo }} GalleryVariant
 * @typedef {{
 *   slug: string, name: string, tag: string, category: string, summary: string,
 *   demo: GalleryDemo, usage: { html: string, react: string, vue: string, angular: string, svelte: string },
 *   attributes: { name: string, type: string, default: string }[], moreAttributes: number,
 *   events: string[], variants: GalleryVariant[],
 * }} GalleryEntry
 */

/**
 * The code an example shows: formatted markup, then its script, as on the component page.
 * @param {string} html
 * @param {string} [script]
 */
async function exampleCode(html, script) {
  const shown = await formatExampleHtml(html);

  return script ? `${shown}\n\n${SCRIPT_OPEN} type="module">\n${script}\n${SCRIPT_CLOSE}` : shown;
}

/**
 * @param {string} key
 * @param {{ html: string, script?: string, frame?: boolean }} source
 * @returns {Promise<GalleryDemo>}
 */
async function demoFor(key, source) {
  return {
    key,
    html: source.html,
    script: source.script,
    frame: Boolean(source.frame),
    code: await exampleCode(source.html, source.script),
  };
}

/**
 * @param {import('./catalogue.js').CatalogueEntry} c
 * @returns {Promise<GalleryEntry | null>}
 */
async function entryFor(c) {
  const ex = examples[c.slug];

  if (!ex) return null;
  const api = apiFor(c.tag);
  const event = api.events.find((e) => e.name !== 'input')?.name;
  // Formatted first, so every framework snippet starts from markup that already breaks per attribute.
  const element = await formatExampleHtml(primaryElement(ex.html, c.tag));

  const usage = await formatUsage(
    usageSnippets({
      tag: c.tag,
      slug: c.slug,
      module: c.module,
      element,
      event,
      wrapped: reactWrappers.has(pascalCase(c.slug)),
    }),
  );

  const variants = await Promise.all(
    (ex.more ?? []).map(async (m) => ({
      id: m.id,
      title: m.title,
      summaryHtml: inline(m.summary ?? ''),
      demo: await demoFor(`${c.slug}-${m.id}`, m),
    })),
  );

  return {
    slug: c.slug,
    name: c.name,
    tag: c.tag,
    category: c.category,
    summary: ex.summary ?? '',
    demo: await demoFor(c.slug, ex),
    usage,
    attributes: rankAttributes(api.attributes, ex.html)
      .slice(0, API_ATTRIBUTE_LIMIT)
      .map(({ name, type, default: value }) => ({ name, type, default: value })),
    moreAttributes: Math.max(0, api.attributes.length - API_ATTRIBUTE_LIMIT),
    events: api.events.map((e) => e.name),
    variants,
  };
}

/** @type {GalleryEntry[]} */
export const galleryEntries = (await Promise.all(components.map(entryFor))).filter((e) => e !== null);

/**
 * Scripts of the live examples, by demo key: the drawer runs one when it stamps that example.
 * @type {Record<string, string>}
 */
export const galleryScripts = Object.fromEntries(
  galleryEntries
    .flatMap((e) => [e.demo, ...e.variants.map((v) => v.demo)])
    .flatMap((d) => (d.script && !d.frame ? [[d.key, d.script]] : [])),
);

/**
 * Text the gallery search matches for each card: name, tag, summary and category.
 * @param {{ name: string, tag: string, category: string }} c
 */
export const searchText = (c) => [c.name, c.tag, examples[c.slug]?.summary ?? '', c.category].join(' ').toLowerCase();

/** URL value of a category: `Forms` → `forms`. */
export const categoryKey = (/** @type {string} */ category) => category.toLowerCase().replaceAll(/[^a-z]+/g, '-');
