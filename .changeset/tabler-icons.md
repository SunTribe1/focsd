---
'@focsd-dev/primitives': patch
'@focsd-dev/components': patch
'@focsd-dev/ai': patch
'@focsd-dev/editor': patch
---

The built-in icons are now [Tabler Icons](https://tabler.io/icons) (MIT, outline set), replacing Lucide (ISC), so every icon Focsd ships is under the same MIT license as Focsd itself.

- **Same names.** Every system icon name keeps working (`check`, `x`, `chevron-down`, `search`, `trash`, `external`, `more`, `settings` and the rest), and so do `setSystemIcons` overrides. The icons keep the 24 × 24 grid, 2px stroke and round caps and joins; their shapes change slightly.
- **Icons components draw inline** move to Tabler too: the stat's trend arrows, the notification bell, the theme toggle's options, the AI kit's attach, file, image, stop, retry and feedback icons, and the editor toolbar.
- **Licenses.** `LICENSE-lucide.txt` is replaced by `LICENSE-tabler.txt` in `@focsd-dev/primitives`, `@focsd-dev/ai` and `@focsd-dev/editor`.
- **Lucide is still one adapter away.** `fromLucide` is unchanged: register Lucide yourself (`registerIconLibrary('lucide', { resolve: fromLucide(icons) })`) and carry its license with your app.
