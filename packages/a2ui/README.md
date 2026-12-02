# @focsd-dev/a2ui

Render [A2UI](https://a2ui.org/) agent interfaces with Focsd components.

An AI agent describes a UI as A2UI v1.0 JSON messages. This package draws that UI with Focsd components, so it is themed, keyboard-operable and tested against WCAG 2.2 AA. It implements all 18 components of A2UI's basic catalog under the basic catalog's own id. An agent that already speaks A2UI needs no changes.

> **Experimental.** The package is not on npm yet, and A2UI itself is pre-1.0 (`@a2ui/web_core` 0.16). APIs can change in any release.

- Guide: https://focsd.dev/a2ui/overview/
- Quickstart: https://focsd.dev/a2ui/quickstart/
- For AI agents: https://focsd.dev/a2ui/for-agents/
- Workbench (in this repository): `pnpm --filter @focsd-dev/playground dev`, then open `/a2ui.html`

## Install

```sh
npm install @focsd-dev/a2ui @focsd-dev/components @focsd-dev/primitives @focsd-dev/tokens @a2ui/lit @a2ui/web_core lit
```

`@a2ui/lit` defines the `<a2ui-surface>` element. `@a2ui/web_core` parses and validates the messages. Keep one copy of each (and of Lit) in your bundle.

## Render a surface

```js
import '@focsd-dev/tokens/tokens.css';
import '@focsd-dev/a2ui/theme.css';
import '@a2ui/lit';
import { createFocsdProcessor } from '@focsd-dev/a2ui';

const surfaces = document.querySelector('#agent-ui');

// 1. Actions from the UI go back to your agent.
const processor = createFocsdProcessor((action) => {
  sendToAgent({ version: '1.0', action });
});

// 2. Each surface the agent creates gets an <a2ui-surface>.
processor.onSurfaceCreated((surface) => {
  const element = document.createElement('a2ui-surface');
  element.surface = surface;
  surfaces.append(element);
});

// 3. Feed it the agent's messages. Invalid messages come back as A2UI error messages.
const errors = processor.processMessagesWithErrors(messagesFromAgent);
for (const error of errors) sendToAgent(error);
```

## What you get

| A2UI component | Rendered with |
| --- | --- |
| Text | Safe Markdown (headings, lists, strong, emphasis, code); raw HTML, links and images stay text |
| Image, Icon | `focsd-image`, `focsd-icon` (59 A2UI icons bundled, never fetched) |
| Video, AudioPlayer | Native players with controls |
| Row, Column, List, Card, Divider | Flex layout, `role="list"`, `focsd-card`, `focsd-separator` |
| Tabs, Modal | `focsd-tabs`, `focsd-dialog` (focus trap, Escape, focus returned) |
| Button | `focsd-button` |
| TextField | `focsd-text-field`, `focsd-textarea`, `focsd-number-field`, `focsd-password-field` |
| CheckBox, ChoicePicker | `focsd-checkbox`, `focsd-radio-group`, `focsd-checkbox-group`, `focsd-toggle-group` |
| Slider, DateTimeInput | `focsd-slider`, `focsd-date-field`, `focsd-time-field`, `focsd-date-time-picker` |

What Focsd adds on top of A2UI's own renderer:

- **Every control has a name.** A control the agent left unlabeled gets a screen-reader name from its component id (`terms_checkbox` → "Terms"), and an icon-only button is named after its icon (`skipNext` → "Skip next"). No visible text is added.
- **Errors wait until the field is left.** Errors from A2UI checks appear after the person leaves the field. Warnings never block, and info results show as help text.
- **URLs are checked.** Media URLs must be http, https, data or relative, or nothing renders.
- **Theme and language follow Focsd.** Light, dark, high contrast and the presets all apply. Built-in strings go through Focsd's translation tables.
- **`theme.css` maps A2UI's `--a2ui-*` tokens to Focsd's.** Components from other A2UI catalogs on the same surface match the Focsd theme.

## For AI agents and coding assistants

- The catalog id is A2UI's basic catalog: `https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json`. Use the basic catalog's schema; this package adds no components.
- Component ids must be identifiers (`subscribeButton`, `due_date`), never `kebab-case`: hyphens fail validation.
- Give every input a `label` and every icon-only button an `@accessibility.label`. The fallbacks above are a safety net, not a style.
- Put validation in `@checks` with a `message` that says what to do ("Enter an email like you@example.com.").
- Text is Markdown. Links and images are shown as text, so put URLs in Buttons with actions instead.
- Full guidance, an example payload and a system-prompt snippet: https://focsd.dev/a2ui/for-agents/

## Conformance

A2UI's own v1.0 renderer conformance suite (adapter, accessibility, Markdown subset and end-to-end scenarios) is vendored in [`conformance/`](./conformance) at a pinned commit. It runs in Chromium, Firefox and WebKit with no skipped cases:

```sh
pnpm --filter @focsd-dev/playground exec playwright test e2e/a2ui-conformance.spec.js
```

## License

MIT. The vendored A2UI conformance files and the icon map's source names are Apache-2.0, from the A2UI project.
