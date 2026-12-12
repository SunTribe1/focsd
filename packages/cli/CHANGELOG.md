# focsd

## 1.1.1

No changes in this release.

## 1.1.0

### Minor Changes

- 3b02833: - **`focsd init --ai`** (alias of `--agent`) installs a Focsd skill for AI coding agents in `.claude/skills/focsd/`, and adds marked Focsd sections to `AGENTS.md` and `CLAUDE.md`. Re-running updates only those sections; `--dry-run` shows what would change.
  - **`focsd validate [paths…]`** flags hand-rolled UI that a Focsd component already covers, with file, line and the element to use: clickable `div`/`span` without a role, a hand-rolled modal without `role="dialog"`, an `<a>` without a real `href` used as a button, and two range inputs used as a min/max pair. `--json`, `--quiet`, and a `focsd-validate-ignore` comment on the line above. Exits 1 when it finds something.

## 1.0.0

### Major Changes

- First public release: 128 accessible, framework-agnostic components, the data grid, a rich text editor, accessible charts, an AI chat kit, an MCP server for AI assistants, WebMCP support for agent-ready sites, a CLI that copies components into your project (`npx focsd add`), design tokens with three themes and three densities, icons (bring your own), localization, TypeScript types and framework typings.
