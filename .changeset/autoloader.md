---
'@focsd-dev/components': minor
---

`@focsd-dev/components/autoloader.js` loads each element the first time it appears on the page, including elements added later, for pages without a build step (CDN, CMS, plain HTML). It also exports `discover(root)` for your own shadow roots and `preload(...tags)`. With a bundler, per-element imports remain the recommended way. About 2 KB gzipped on its own.
