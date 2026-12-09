# Focsd Figma kit (development plugin)

A Figma plugin, run locally, that builds Focsd's Figma kit from this repo. It creates the variables (the Theme, Density and Base collections from `@focsd-dev/tokens`, with each variable's CSS name as its code syntax) and draws the kit's components as component sets bound to those variables. `components/index.mjs` lists what it draws, in page order: 146 components in 11 groups (Actions, Forms, Choice and pickers, Display, Feedback, Navigation, Overlays and layout, Data and dates, Charts, AI kit, Foundations). It covers `@focsd-dev/components`, `@focsd-dev/ai`, `@focsd-dev/charts`, `@focsd-dev/data-grid` and `@focsd-dev/editor`. It leaves out the parts that draw nothing on their own (`focsd-visually-hidden`, the formatters, the scroll and layout wrappers).

It is never published as a plugin, needs no network access and works on Figma's free plan.

## Run it

1. Build the tokens and the plugin:

   ```sh
   pnpm build
   pnpm figma:kit
   ```

2. Open the Figma desktop app (development plugins do not load in the browser) and open a new design file.
3. Menu → Plugins → Development → Import plugin from manifest…, and pick `tools/figma-kit/manifest.json`.
4. Menu → Plugins → Development → Focsd kit (dev) → **Create or update variables**.

5. **Draw components** draws the whole kit on one page, Components, with a section per group (Actions, Forms, ...). It removes pages that older versions drew (one per component) and opens the Components page when done. Figma's free plan allows three pages per file, so the kit uses one. Running it again replaces the last run's drawing. If a component fails to draw, the others still draw, and a message names the one that failed.

The plugin closes with a one-line report, for example `Theme: 42 variables, light, dark, contrast | …`.

## Themes and densities on the free plan

Figma's free plan allows one mode per variable collection, so a free file holds one theme and one density at a time. Use the plugin's menu to switch:

- **Theme: light / dark / contrast** and **Density: default / comfortable / compact**.
- On the free plan the collection's only mode is renamed and its values rewritten, so the whole file switches.
- On a paid plan, where the file has every mode, the command sets the current page to that mode instead.

Running it again updates the same collections and variables in place, so it is safe to re-run after a token change.

## Publishing the Focsd UI Kit

The kit is published as **Focsd UI Kit** from a separate Focsd Figma profile, not a personal one. Draw components also draws a **Cover** page as the file's first page, and sets it as the file's thumbnail. The cover has:

- the Focsd logo
- the kit's name and component count
- the version from `@focsd-dev/components`
- the license and focsd.dev

Only the owner can do these steps, in Figma:

1. **Set up the profile.** Create a Figma account for Focsd and open its Community profile.
   - Name: Focsd. Handle: `@focsd`, or the closest free one.
   - Avatar: `apps/docs/public/icon-512.png`.
   - Links: focsd.dev and the GitHub repository.
2. **Build the file.**
   - In that account, make a new design file and rename it from Untitled to **Focsd UI Kit**. A plugin can't rename a file.
   - Import this plugin from `manifest.json`.
   - Run **Create or update variables**, then **Draw components**.
3. **Publish.** Use Share, then Publish to Community.
   - Title: Focsd UI Kit.
   - Thumbnail: the cover frame. The plugin already set it.
   - Tags: design system, UI kit, accessibility, web components, variables, dark mode.
   - Support link: GitHub Discussions.
   - Description, to paste:

     > Every Focsd web component as a real Figma component, with a variant for each state and every color, size and space bound to the Focsd variables. Switch between light, dark and high contrast, and three densities. Each component's description names its tag, the import, sample markup and how its properties map to code. The code is free and open source (MIT) at focsd.dev.

4. **Link it.** Done: the kit is live at https://www.figma.com/community/file/1712512776301420143 (profile `@focsd`, published 2026-12-09) and linked from `apps/docs/src/content/docs/foundations/figma.mdx`.

Figma publishes Community files under its own Community license, which is separate from the code's MIT license. Read the terms on the publish screen.

To update the kit after a release, rebuild the plugin, rerun both commands in the published file, then publish an update.

## Files

- `plan.mjs`: turns the token files into collections, modes and values. Tested in `scripts/checks/test/figma-kit-plan.test.mjs`.
- `components/`: each component as data (variant properties and a layer tree whose values are variable names). `shared.mjs` documents the node types (frame, text, icon, svg, instance) and holds the helpers; files named `*-parts.mjs` hold helpers shared within a family; `index.mjs` sets the order (a component that holds instances of another comes after it). The test checks every variable name exists and every instance is drawn first.
- `render.js`: draws one layer tree (frames, text, icons, instances), binding values to the variables.
- `component.js`: turns the variants into a component set with text properties, and lays the sheets out in group columns on the Components page.
- `sheet.js`: the labeled sheet around each set (title, intro, row and column labels).
- `cover.js`: the Cover page and file thumbnail (logo, name, count, version).
- `plugin.js`: the menu commands; `build.mjs` prepends the plan, the components, the icons and the kit's name, version and logo, and writes `dist/code.js`.
- `manifest.json`: the development plugin manifest.
