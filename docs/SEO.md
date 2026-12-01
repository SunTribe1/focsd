# Search visibility for focsd.dev

<!-- cspell:words backlink npmjs webcomponents webdev -->

Target queries: "web component library", "free web components library", "accessible web components", "framework-agnostic UI components", "WCAG web components", plus "<name> web component" for each component.

On-page work can make the site eligible to rank. For a new domain, ranking for a competitive generic query depends mostly on links and mentions from other sites, and takes weeks to months after indexing. The long-tail pages ("date picker web component", "accessible combobox web component") are the realistic early wins.

## What is in the code (2026-12-01)

| Area | Change | Where |
| --- | --- | --- |
| Home title | "Focsd: free, accessible web components for every framework" → "Focsd: accessible web component library for any framework" (57 chars) | `apps/docs/src/pages/index.astro` |
| Home description | Now starts "Free, open-source web component library for HTML, React, Vue, Angular and Svelte." (146 chars) | same |
| Home lede (visible) | "An open-source component library and design system…" → "A free, open-source web component library and design system…". The H1 is unchanged. | `apps/docs/src/components/landing/Hero.astro` |
| Home JSON-LD | `WebSite`, `Organization` (logo, GitHub and npm as `sameAs`), and one entity typed `SoftwareSourceCode` + `SoftwareApplication` (`DeveloperApplication`, price 0, MIT, `codeRepository`). No ratings, reviews or download counts. | `apps/docs/src/lib/structured-data.js`, `LandingHead.astro` |
| Home social tags | Added `og:locale`, `twitter:title`, `twitter:description`. | `LandingHead.astro` |
| Component pages | `<title>` "Button web component (accessible, MIT) \| Focsd" (falls back to "Button web component \| Focsd" past 60 chars). The H1 stays "Button". Description: the summary, without backticks, plus "A free, accessible web component for …" when it fits in 155 chars. `TechArticle` + `BreadcrumbList` JSON-LD. Set through Starlight's `head` frontmatter, not by patching HTML. | `apps/docs/src/pages/components/[slug].astro` |
| Components index | Title "Accessible web components, by category \| Focsd" via `head` frontmatter. | `src/content/docs/components/index.mdx` |
| Descriptions over 155 chars | Shortened on seven guide and foundation pages. | `src/content/docs/{foundations,guides}/*.mdx` |
| Sitemap | `/gallery/*` (drawer fragments), `/examples/*` and `/blocks/*` (preview frames, already `noindex`) are removed after the build. Component, guide and foundation pages stay. | `apps/docs/src/integrations/sitemap-filter.mjs` |
| robots.txt | `Disallow: /gallery/` (fragments with no `<head>`, so they cannot carry `noindex`). | `apps/docs/public/robots.txt` |
| npm metadata | `@focsd-dev/components` description now says "web component library"; keyword `accessible` on every package, `web-component-library` on components, `wcag` and `custom-elements` on the CLI; react description expanded. Versions unchanged. | `packages/*/package.json` |
| Tests | Title and description lengths for every component, unique titles, JSON-LD shape, sitemap filter. | `apps/docs/test/structured-data.test.mjs` |

Already in place before this pass: canonical links on every page, `lang="en"`, `twitter:card summary_large_image`, og image, one H1 per page, `/llms.txt` linked from the landing footer and the AI section.

Validate after deploy: [Rich Results Test](https://search.google.com/test/rich-results) and [Schema Markup Validator](https://validator.schema.org/) on `/` and `/components/button/`. `SoftwareApplication` rich results need ratings, which Focsd does not have, so expect "valid, no rich result"; the breadcrumb should show.

## Owner checklist (off-page)

These need your accounts. They matter more than anything in the code.

1. **Google Search Console**: add `focsd.dev` as a domain property (DNS TXT at the registrar), submit `https://focsd.dev/sitemap-index.xml`, then use URL Inspection → Request indexing on `/`, `/components/`, and a few component pages.
2. **Bing Webmaster Tools**: import from Search Console, submit the same sitemap. Bing also feeds DuckDuckGo and several AI search tools.
3. **GitHub repo** (`SunTribe1/focsd`, public): set the About description to match the npm one, website `https://focsd.dev`, and topics: `web-components`, `custom-elements`, `component-library`, `design-system`, `accessibility`, `a11y`, `wcag`, `lit`, `react`, `vue`, `angular`, `svelte`, `ui-library`. Add a social preview image (Settings → Social preview, reuse `og.png`).
4. **README**: first line says what it is ("Free, accessible web component library…"), links to https://focsd.dev, and has npm version, license and CI badges. The README shows on GitHub and npm, both of which rank well.
5. **npm**: publish a release so the new descriptions and keywords reach npmjs.com (metadata only updates on publish).
6. **Directories and lists** (each is a real backlink from a relevant site):
   - webcomponents.org (check it still takes new entries first; it has been in maintenance mode) and other catalogs that read `custom-elements.json`, which the package ships;
   - `awesome-web-components` and `awesome-lit` on GitHub (open a PR that follows each list's format);
   - open-wc community resources;
   - `awesome-a11y` / accessibility resource lists, where the WCAG 2.2 AA testing story is the hook.
7. **Launch posts**: Show HN (plain title, link the repo or site, be around to answer), r/webdev and r/webcomponents (read each subreddit's self-promotion rules first), Product Hunt, and a dev.to or Medium post on how the components are tested for accessibility. One good technical post that other people link to is worth more than many announcements.
8. **Comparison pages**: factual pages such as "Focsd vs Shoelace / Web Awesome" or "Migrating from Material Web" (that one exists). Compare checkable things: license, framework support, form association, tested browsers, theming. No claims you cannot back with a link.
9. **Track**: in Search Console, watch impressions for "web component library" and per-component queries monthly. Expect long-tail component queries first; generic queries later, if at all, depending on links earned.

## What not to do

- No fake stats, ratings or review markup; Google ignores or penalizes them, and DESIGN.md bans them.
- No keyword-stuffed headings or hidden text. Keep the H1 copy; the lede carries the description.
- Do not add `/examples/*` or `/blocks/*` back to the sitemap: they are `noindex` preview frames.
