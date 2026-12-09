# Dependency audit exceptions

`pnpm audit --prod` must report nothing (CI enforces it). Advisories without a published fix that
reach no published package are listed here, reviewed with each Dependabot update.

| Package | Advisory | Where | Why accepted | Review |
| --- | --- | --- | --- | --- |
| braces 3.0.3 | stack exhaustion on crafted brace patterns | `@custom-elements-manifest/analyzer` → `chokidar` 3 (build-time manifest generation only) | No patched 3.x is published; the analyzer only reads this repository's own source files, never user input. Nothing ships to npm users. | Remove when the analyzer moves to chokidar 4 or braces publishes a fix. |
| zod 3.25.76 | GHSA-mrhx-c7xc-m3w5: memory exhaustion validating oversized constrained collections (fixed in 4.6.6) | `@a2ui/lit` and `@a2ui/web_core` 0.16–0.17 (A2UI test bench in the private playground, and peer dependencies of the private `@focsd-dev/a2ui`) | No zod 3 fix exists, and the A2UI packages break on zod 4 (an override to 4.6.7 failed the A2UI example suite). Ignored by GHSA in `pnpm-workspace.yaml` (`auditConfig.ignoreGhsas`). Nothing ships to npm users: `@focsd-dev/a2ui` is private. | Before publishing `@focsd-dev/a2ui`, or when `@a2ui/*` moves to zod 4. |
