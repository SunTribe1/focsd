# @focsd-dev/ai

## 1.1.1

### Patch Changes

- ed606a6: `focsd-chat-thread` keeps the reader where they scrolled: a wheel or touch scroll up stops following at once, a late scroll event from an earlier auto-scroll no longer pulls the view back down (WebKit), and "Jump to latest" no longer scrolls a tall reply back to its top when it moves focus there.
- Updated dependencies [33971d5]
  - @focsd-dev/primitives@1.1.1
  - @focsd-dev/components@1.1.1
  - @focsd-dev/tokens@1.1.1

## 1.1.0

### Patch Changes

- 3b02833: The built-in icons are now [Tabler Icons](https://tabler.io/icons) (MIT, outline set), replacing Lucide (ISC), so every icon Focsd ships is under the same MIT license as Focsd itself.
  
  - **Same names.** Every system icon name keeps working (`check`, `x`, `chevron-down`, `search`, `trash`, `external`, `more`, `settings` and the rest), and so do `setSystemIcons` overrides. The icons keep the 24 × 24 grid, 2px stroke and round caps and joins; their shapes change slightly.
  - **Icons components draw inline** move to Tabler too: the stat's trend arrows, the notification bell, the theme toggle's options, the AI kit's attach, file, image, stop, retry and feedback icons, and the editor toolbar.
  - **Licenses.** `LICENSE-lucide.txt` is replaced by `LICENSE-tabler.txt` in `@focsd-dev/primitives`, `@focsd-dev/ai` and `@focsd-dev/editor`.
  - **Lucide is still one adapter away.** `fromLucide` is unchanged: register Lucide yourself (`registerIconLibrary('lucide', { resolve: fromLucide(icons) })`) and carry its license with your app.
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
