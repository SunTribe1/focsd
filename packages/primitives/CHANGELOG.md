# @focsd-dev/primitives

## 1.1.1

### Patch Changes

- 33971d5: A slider keeps the `value`, `min` and `max` set before its first render instead of resetting them to defaults. A button forwards `aria-label` and `aria-description` set on its host to the inner button. Adds the "Filter options" term to the built-in translations.

## 1.1.0

### Minor Changes

- 3b02833: Four new components, bringing the library to 132 (141 custom elements in `@focsd-dev/components`).
  
  - **`focsd-range-slider`**: two thumbs on one track for a lower and an upper value (WAI-ARIA multi-thumb slider). Thumbs cannot cross; the form gets two entries under `name`, low then high.
  - **`focsd-banner`**: a page-level message (`tone`, `headline`, optional actions, `closable`) in a named region, not a live region. Dismissing fires a cancelable `focsd-dismiss`.
  - **`focsd-countdown`**: counts down to `datetime` with localized units (`unit-display`, `precision`). It announces only once, when time is up, fires `focsd-finish`, and pauses while off screen or hidden.
  - **`focsd-activity-feed`** and **`focsd-activity-item`**: a list of events with an actor, avatar, icon and relative time, built from `focsd-avatar` and `focsd-relative-time`.
  
  React wrappers for all five elements are included.

### Patch Changes

- 3b02833: A combobox or multi-select with `error` set in its markup no longer throws before its first render; the input is marked invalid as soon as it renders.
- 1915465: Fix three edge cases found by property tests: currency fields no longer give the form value "NaN" for very small or very large amounts (`0.0000001`, `1e21`); byte sizes just under a unit boundary print in the next unit ("1 MB", not "1,000 kB"); and a phone number whose national part starts with "00" or the trunk prefix is shown with its dial code so it reads back as the same number.
- 1915465: Security: remove two regular expressions that could take very long on crafted input (ReDoS). Parsing a CSS color number, and checking that a fetched icon file is an SVG document, now run in linear time.
- 3b02833: The built-in icons are now [Tabler Icons](https://tabler.io/icons) (MIT, outline set), replacing Lucide (ISC), so every icon Focsd ships is under the same MIT license as Focsd itself.
  
  - **Same names.** Every system icon name keeps working (`check`, `x`, `chevron-down`, `search`, `trash`, `external`, `more`, `settings` and the rest), and so do `setSystemIcons` overrides. The icons keep the 24 × 24 grid, 2px stroke and round caps and joins; their shapes change slightly.
  - **Icons components draw inline** move to Tabler too: the stat's trend arrows, the notification bell, the theme toggle's options, the AI kit's attach, file, image, stop, retry and feedback icons, and the editor toolbar.
  - **Licenses.** `LICENSE-lucide.txt` is replaced by `LICENSE-tabler.txt` in `@focsd-dev/primitives`, `@focsd-dev/ai` and `@focsd-dev/editor`.
  - **Lucide is still one adapter away.** `fromLucide` is unchanged: register Lucide yourself (`registerIconLibrary('lucide', { resolve: fromLucide(icons) })`) and carry its license with your app.

## 1.0.0

### Major Changes

- First public release: 128 accessible, framework-agnostic components, the data grid, a rich text editor, accessible charts, an AI chat kit, an MCP server for AI assistants, WebMCP support for agent-ready sites, a CLI that copies components into your project (`npx focsd add`), design tokens with three themes and three densities, icons (bring your own), localization, TypeScript types and framework typings.
