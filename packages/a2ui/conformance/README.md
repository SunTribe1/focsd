# A2UI renderer conformance suite (vendored)

A2UI's own conformance cases, copied unchanged from the A2UI project at the commit in `SOURCE`,
under the Apache License 2.0 (`LICENSE-APACHE-2.0.txt`). Copyright Google LLC and the A2UI authors.

| File | What it checks |
| --- | --- |
| `core/adapter_conformance.yaml` | Rendering, binding, actions, checks, teardown and every basic component |
| `core/accessibility.yaml` | `@accessibility` plumbing, roles, states and axe rules |
| `adapter/markdown_subset.yaml` | Text's Markdown subset: raw HTML, links and images stay text |
| `e2e/*.yaml` | Agent turns replayed end to end (the renderer half) |

Only the v1.0 suites are here: `@focsd-dev/a2ui` implements the v1.0 basic catalog.

`apps/playground/e2e/a2ui-conformance.spec.js` runs every case in Chromium, Firefox and WebKit
through a browser port of A2UI's Lit harness (`apps/playground/src/a2ui-conformance/`). Cases
Focsd cannot meet go in that spec's `UNSUPPORTED` list with a reason; it is empty.

To move to a newer A2UI commit:

```sh
pnpm --filter @focsd-dev/a2ui sync:conformance <full commit sha>
```

then run the spec and review the diff of this folder.
