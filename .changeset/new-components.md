---
'@focsd-dev/primitives': minor
'@focsd-dev/components': minor
'@focsd-dev/react': minor
---

Four new components, bringing the library to 132 (141 custom elements in `@focsd-dev/components`).

- **`focsd-range-slider`**: two thumbs on one track for a lower and an upper value (WAI-ARIA multi-thumb slider). Thumbs cannot cross; the form gets two entries under `name`, low then high.
- **`focsd-banner`**: a page-level message (`tone`, `headline`, optional actions, `closable`) in a named region, not a live region. Dismissing fires a cancelable `focsd-dismiss`.
- **`focsd-countdown`**: counts down to `datetime` with localized units (`unit-display`, `precision`). It announces only once, when time is up, fires `focsd-finish`, and pauses while off screen or hidden.
- **`focsd-activity-feed`** and **`focsd-activity-item`**: a list of events with an actor, avatar, icon and relative time, built from `focsd-avatar` and `focsd-relative-time`.

React wrappers for all five elements are included.
