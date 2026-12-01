# focsd

Copy Focsd components into your project to own their look, and keep them up to date.

```sh
npx focsd init --install
npx focsd add button select
npx focsd diff button
npx focsd update --all
```

Blocks are whole pages (plain HTML plus one JS module) built from the public packages:

```sh
npx focsd list --blocks
npx focsd add block dashboard          # writes blocks/dashboard/
npx focsd add block dashboard --out src/pages/home
```

A block never overwrites: if any target file exists, nothing is written and the clashing files are listed (`--overwrite` is refused). It needs no `focsd.json`; install the packages it prints.

Import your copies before `@focsd-dev/components` (or instead of it): a copy registers the same tag, and the first registration wins.

Only the styled layer is copied: the component module (its CSS, parts and variants) and the local modules it imports. Shared style rules (fields, listboxes, surfaces, motion) are not copied: they come from `@focsd-dev/primitives/styles/*.js` (for example `@focsd-dev/primitives/styles/field.js`). To change one, copy that module into your project and point the component's import at your copy. Keyboard, ARIA and form behavior stay in `@focsd-dev/primitives`, an npm dependency, so accessibility fixes keep arriving with `npm update`. `update` merges your edits with new versions and never overwrites them silently.

## AI coding agents

```sh
npx focsd init --agent            # or --ai; add --dry-run to see the plan first
```

Writes `.claude/skills/focsd/SKILL.md` (setup, theming with `--focsd-*` tokens and presets, links to `https://focsd.dev/llms.txt`, `/AGENTS.md` and `/components/<tag>.md`, and an index of every element generated from this version's manifest), a short Focsd section in `AGENTS.md` and a pointer line in `CLAUDE.md`, then prints the MCP server setup. Each lives between `<!-- focsd:start -->` and `<!-- focsd:end -->`: a missing file is created, an existing one gets the block appended, and running it again replaces only the block. Text outside the markers is never changed; a `SKILL.md` without markers, a file with unmatched markers, and symlinks are skipped. `focsd.json` is not needed.

## Find hand-rolled UI

```sh
npx focsd validate                # this folder
npx focsd validate src --json     # or --quiet: exit code only
```

Scans `.html`, `.js`, `.ts`, `.jsx`, `.tsx`, `.vue`, `.svelte` and `.astro` files (skipping `node_modules`, `dist`, `.git` and `.focsd`) for markup that duplicates a Focsd element, and exits 1 when it finds any:

```
src/App.jsx:4:7  focsd/clickable-div  <div> has a click handler but no role: keyboard and screen reader users cannot reach or use it. Use <focsd-button>.
```

| Rule | Finds | Use |
| --- | --- | --- |
| `focsd/clickable-div` | `<div>`/`<span>` with a click handler (`onClick`, `@click`, `on:click`, `(click)`, `onclick`) and no `role`. Backdrops (`backdrop`/`overlay`/`scrim` classes) and handlers that only stop propagation or move focus are skipped | `focsd-button` |
| `focsd/custom-dialog` | `<div>`/`<section>`/`<aside>`/`<article>` whose class or id is a modal or dialog (`modal`, `confirm-dialog`, `EditModal`) without `role="dialog"` or `"alertdialog"`. Parts such as `modal-body` are not flagged | `focsd-dialog` |
| `focsd/anchor-button` | `<a>` with a click handler and no `href`, `href="#"` or a `javascript:` URL | `focsd-button` (or `focsd-link` if it navigates) |
| `focsd/range-pair` | Two `<input type="range">` within 10 lines (a min/max pair). On only in versions that ship `focsd-range-slider` | `focsd-range-slider` |

Elements with a spread (`{...props}`) are skipped, since it may carry the role or `href`. To silence a finding, put `focsd-validate-ignore` (optionally followed by rule ids) in a comment on the line above; an `eslint-disable` for the matching jsx-a11y / lit-a11y rule counts too.

Documentation: [focsd.dev](https://focsd.dev) · Part of [Focsd](https://github.com/SunTribe1/focsd), MIT licensed.
