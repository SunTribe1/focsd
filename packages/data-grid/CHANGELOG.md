# @focsd-dev/data-grid

## 1.1.1

### Patch Changes

- Updated dependencies [33971d5]
  - @focsd-dev/primitives@1.1.1
  - @focsd-dev/components@1.1.1
  - @focsd-dev/tokens@1.1.1

## 1.1.0

### Minor Changes

- 1915465: Add `display: 'sparkline'`: a column of number arrays shows each as a small decorative trend line, read as its latest value formatted with the column's `formatOptions`.
- 3b02833: Typed cells. A number column takes `currency` (formats money, still sorts and filters as a number), and `display` gains `status` (options carry a `status`), `progress` (`min`/`max`), `boolean`, `relative` (date columns) and `link` (`href(value, row)`, `target`; URLs are checked before use). Link cells stay out of the tab order; Enter on the cell follows the link.

### Patch Changes

- Updated dependencies [3b02833]
- Updated dependencies [3b02833]
- Updated dependencies [3b02833]
- Updated dependencies [1915465]
- Updated dependencies [1915465]
- Updated dependencies [3b02833]
  - @focsd-dev/components@1.1.0
  - @focsd-dev/primitives@1.1.0
  - @focsd-dev/tokens@1.1.0

## 1.0.0

### Major Changes

- First public release: 128 accessible, framework-agnostic components, the data grid, a rich text editor, accessible charts, an AI chat kit, an MCP server for AI assistants, WebMCP support for agent-ready sites, a CLI that copies components into your project (`npx focsd add`), design tokens with three themes and three densities, icons (bring your own), localization, TypeScript types and framework typings.

### Patch Changes

- Updated dependencies
  - @focsd-dev/tokens@1.0.0
  - @focsd-dev/primitives@1.0.0
  - @focsd-dev/components@1.0.0
