---
'@focsd-dev/data-grid': minor
---

Typed cells. A number column takes `currency` (formats money, still sorts and filters as a number), and `display` gains `status` (options carry a `status`), `progress` (`min`/`max`), `boolean`, `relative` (date columns) and `link` (`href(value, row)`, `target`; URLs are checked before use). Link cells stay out of the tab order; Enter on the cell follows the link.
