---
'focsd': minor
---

- **`focsd init --ai`** (alias of `--agent`) installs a Focsd skill for AI coding agents in `.claude/skills/focsd/`, and adds marked Focsd sections to `AGENTS.md` and `CLAUDE.md`. Re-running updates only those sections; `--dry-run` shows what would change.
- **`focsd validate [paths…]`** flags hand-rolled UI that a Focsd component already covers, with file, line and the element to use: clickable `div`/`span` without a role, a hand-rolled modal without `role="dialog"`, an `<a>` without a real `href` used as a button, and two range inputs used as a min/max pair. `--json`, `--quiet`, and a `focsd-validate-ignore` comment on the line above. Exits 1 when it finds something.
