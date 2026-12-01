/**
 * Keep the sitemap to pages people should land on from search. Starlight adds @astrojs/sitemap with no
 * filter, so after the build this removes:
 * - /gallery/*: HTML fragments the components gallery loads into its drawer (`partial = true`, no <head>);
 * - /examples/* and /blocks/*: preview frames embedded in the docs, already marked `noindex`.
 * A noindex page listed in the sitemap sends search engines two opposite signals.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const EXCLUDED_PATHS = ['/gallery/', '/examples/', '/blocks/'];

/** Whether a sitemap URL belongs in the sitemap. */
export const keepUrl = (/** @type {string} */ loc) => !EXCLUDED_PATHS.some((path) => new URL(loc).pathname.startsWith(path));

/** A sitemap file's XML without the excluded <url> entries. */
export const filterSitemap = (/** @type {string} */ xml) =>
  xml.replaceAll(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g, (entry, /** @type {string} */ loc) => (keepUrl(loc) ? entry : ''));

/** @returns {import('astro').AstroIntegration} */
export default function sitemapFilter() {
  return {
    name: 'focsd:sitemap-filter',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const files = readdirSync(out).filter((f) => /^sitemap-\d+\.xml$/.test(f));

        if (!files.length) throw new Error('sitemap-filter: no sitemap-N.xml in the build output; is the sitemap integration still on?');

        for (const file of files) {
          const path = join(out, file);
          const xml = readFileSync(path, 'utf8');
          const filtered = filterSitemap(xml);
          const removed = (xml.match(/<url>/g)?.length ?? 0) - (filtered.match(/<url>/g)?.length ?? 0);

          writeFileSync(path, filtered);
          logger.info(`${file}: removed ${removed} preview and fragment URLs`);
        }
      },
    },
  };
}
