# @focsd-dev/react

## 1.1.1

### Patch Changes

- Updated dependencies [3fb4e25]
- Updated dependencies [ed606a6]
  - @focsd-dev/charts@1.1.1
  - @focsd-dev/ai@1.1.1
  - @focsd-dev/components@1.1.1
  - @focsd-dev/data-grid@1.1.1
  - @focsd-dev/editor@1.1.1

## 1.1.0

### Minor Changes

- 3b02833: Four new components, bringing the library to 132 (141 custom elements in `@focsd-dev/components`).
  
  - **`focsd-range-slider`**: two thumbs on one track for a lower and an upper value (WAI-ARIA multi-thumb slider). Thumbs cannot cross; the form gets two entries under `name`, low then high.
  - **`focsd-banner`**: a page-level message (`tone`, `headline`, optional actions, `closable`) in a named region, not a live region. Dismissing fires a cancelable `focsd-dismiss`.
  - **`focsd-countdown`**: counts down to `datetime` with localized units (`unit-display`, `precision`). It announces only once, when time is up, fires `focsd-finish`, and pauses while off screen or hidden.
  - **`focsd-activity-feed`** and **`focsd-activity-item`**: a list of events with an actor, avatar, icon and relative time, built from `focsd-avatar` and `focsd-relative-time`.
  
  React wrappers for all five elements are included.

### Patch Changes

- Updated dependencies [3b02833]
- Updated dependencies [1915465]
- Updated dependencies [3b02833]
- Updated dependencies [3b02833]
- Updated dependencies [3b02833]
  - @focsd-dev/components@1.1.0
  - @focsd-dev/data-grid@1.1.0
  - @focsd-dev/ai@1.1.0
  - @focsd-dev/editor@1.1.0
  - @focsd-dev/charts@1.1.0

## 1.0.0

### Major Changes

- First public release: 128 accessible, framework-agnostic components, the data grid, a rich text editor, accessible charts, an AI chat kit, an MCP server for AI assistants, WebMCP support for agent-ready sites, a CLI that copies components into your project (`npx focsd add`), design tokens with three themes and three densities, icons (bring your own), localization, TypeScript types and framework typings.

### Patch Changes

- Updated dependencies
  - @focsd-dev/components@1.0.0
  - @focsd-dev/data-grid@1.0.0
  - @focsd-dev/editor@1.0.0
  - @focsd-dev/charts@1.0.0
  - @focsd-dev/ai@1.0.0
