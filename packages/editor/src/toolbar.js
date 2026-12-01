/**
 * Toolbar commands for focsd-rich-text. Each entry knows its label key (translated), its icon, its
 * keyboard shortcut, how to run it and whether it is active at the selection.
 */
import { registerPathIconLibrary } from '@focsd-dev/primitives/internal';

/**
 * Editor icon paths (24×24 strokes), by toolbar icon name: Tabler bold, italic, underline,
 * strikethrough, code, h-2, h-3, list, list-numbers, blockquote, link, arrow-back-up and
 * arrow-forward-up. From Tabler Icons, MIT License, Copyright (c) 2020-2026 Paweł Kuna; full text in LICENSE-tabler.txt in this package.
 */
const editorIconPaths = {
  bold: 'M7 5h6a3.5 3.5 0 0 1 0 7h-6l0-7M13 12h1a3.5 3.5 0 0 1 0 7h-7v-7',
  italic: 'M11 5l6 0M7 19l6 0M14 5l-4 14',
  underline: 'M7 5v5a5 5 0 0 0 10 0v-5M5 19h14',
  strike: 'M5 12l14 0M16 6.5a4 2 0 0 0-4-1.5h-1a3.5 3.5 0 0 0 0 7h2a3.5 3.5 0 0 1 0 7h-1.5a4 2 0 0 1-4-1.5',
  code: 'M7 8l-4 4l4 4M17 8l4 4l-4 4M14 4l-4 16',
  'heading-2': 'M17 12a2 2 0 1 1 4 0c0 .591-.417 1.318-.816 1.858l-3.184 4.143l4 0M4 6v12M12 6v12M11 18h2M3 18h2M4 12h8M3 6h2M11 6h2',
  'heading-3': 'M19 14a2 2 0 1 0-2-2M17 16a2 2 0 1 0 2-2M4 6v12M12 6v12M11 18h2M3 18h2M4 12h8M3 6h2M11 6h2',
  'bullet-list': 'M9 6l11 0M9 12l11 0M9 18l11 0M5 6l0 .01M5 12l0 .01M5 18l0 .01',
  'numbered-list': 'M11 6h9M11 12h9M12 18h8M4 16a2 2 0 1 1 4 0c0 .591-.5 1-1 1.5l-3 2.5h4M6 10v-6l-2 2',
  quote: 'M6 15h15M21 19h-15M15 11h6M21 7h-6M9 9h1a1 1 0 1 1-1 1v-2.5a2 2 0 0 1 2-2M3 9h1a1 1 0 1 1-1 1v-2.5a2 2 0 0 1 2-2',
  link: 'M9 15l6-6M11 6l.463-.536a5 5 0 0 1 7.071 7.072l-.534 .464M13 18l-.397 .534a5.068 5.068 0 0 1-7.127 0a4.972 4.972 0 0 1 0-7.071l.524-.463',
  undo: 'M9 14l-4-4l4-4M5 10h11a4 4 0 1 1 0 8h-1',
  redo: 'M15 14l4-4l-4-4M19 10h-11a4 4 0 1 0 0 8h1',
};

/** @param {string} d */
const svg = (d) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

/**
 * Editor icons as SVG markup, for apps that build on them. The editor itself registers the path data
 * as the `editor` icon library, drawn without the icon sanitizer (quality B11); apps can replace
 * it with `registerIconLibrary('editor', …)`.
 * @type {Record<keyof typeof editorIconPaths, string>}
 */
export const editorIcons = /** @type {Record<keyof typeof editorIconPaths, string>} */ (
  Object.fromEntries(Object.entries(editorIconPaths).map(([name, d]) => [name, svg(d)]))
);

registerPathIconLibrary('editor', editorIconPaths);

/** @typedef {{ id: string, label: string, icon: string, keys?: string, toggle?: boolean,
 *   run: (editor: Editor, host: { openLinkForm(): void }) => void, active?: (editor: Editor) => boolean,
 *   enabled?: (editor: Editor) => boolean, separatorBefore?: boolean }} ToolbarItem */
/** @typedef {import('@tiptap/core').Editor} Editor */

/** @type {ToolbarItem[]} */
export const toolbarItems = [
  {
    id: 'bold',
    label: 'bold',
    icon: 'bold',
    keys: 'Control+B',
    toggle: true,
    run: (e) => e.chain().focus().toggleBold().run(),
    active: (e) => e.isActive('bold'),
  },
  {
    id: 'italic',
    label: 'italic',
    icon: 'italic',
    keys: 'Control+I',
    toggle: true,
    run: (e) => e.chain().focus().toggleItalic().run(),
    active: (e) => e.isActive('italic'),
  },
  {
    id: 'underline',
    label: 'underline',
    icon: 'underline',
    keys: 'Control+U',
    toggle: true,
    run: (e) => e.chain().focus().toggleUnderline().run(),
    active: (e) => e.isActive('underline'),
  },
  {
    id: 'strike',
    label: 'strikethrough',
    icon: 'strike',
    keys: 'Control+Shift+S',
    toggle: true,
    run: (e) => e.chain().focus().toggleStrike().run(),
    active: (e) => e.isActive('strike'),
  },
  {
    id: 'code',
    label: 'inlineCode',
    icon: 'code',
    keys: 'Control+E',
    toggle: true,
    run: (e) => e.chain().focus().toggleCode().run(),
    active: (e) => e.isActive('code'),
  },
  {
    id: 'h2',
    label: 'heading2',
    icon: 'heading-2',
    keys: 'Control+Alt+2',
    toggle: true,
    separatorBefore: true,
    run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
    active: (e) => e.isActive('heading', { level: 2 }),
  },
  {
    id: 'h3',
    label: 'heading3',
    icon: 'heading-3',
    keys: 'Control+Alt+3',
    toggle: true,
    run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(),
    active: (e) => e.isActive('heading', { level: 3 }),
  },
  {
    id: 'ul',
    label: 'bulletList',
    icon: 'bullet-list',
    keys: 'Control+Shift+8',
    toggle: true,
    run: (e) => e.chain().focus().toggleBulletList().run(),
    active: (e) => e.isActive('bulletList'),
  },
  {
    id: 'ol',
    label: 'numberedList',
    icon: 'numbered-list',
    keys: 'Control+Shift+7',
    toggle: true,
    run: (e) => e.chain().focus().toggleOrderedList().run(),
    active: (e) => e.isActive('orderedList'),
  },
  {
    id: 'quote',
    label: 'quote',
    icon: 'quote',
    keys: 'Control+Shift+B',
    toggle: true,
    run: (e) => e.chain().focus().toggleBlockquote().run(),
    active: (e) => e.isActive('blockquote'),
  },
  {
    id: 'link',
    label: 'link',
    icon: 'link',
    keys: 'Control+K',
    toggle: true,
    separatorBefore: true,
    run: (e, host) => host.openLinkForm(),
    active: (e) => e.isActive('link'),
  },
  {
    id: 'undo',
    label: 'undo',
    icon: 'undo',
    keys: 'Control+Z',
    separatorBefore: true,
    run: (e) => e.chain().focus().undo().run(),
    enabled: (e) => e.can().undo(),
  },
  {
    id: 'redo',
    label: 'redo',
    icon: 'redo',
    keys: 'Control+Shift+Z',
    run: (e) => e.chain().focus().redo().run(),
    enabled: (e) => e.can().redo(),
  },
];

/**
 * Links may only go to the web, mail, phone, or a path on this site.
 * @param {unknown} url
 * @returns {boolean}
 */
export const isSafeLink = (url) => /^(https?:\/\/|mailto:|tel:|\/(?![/\\])|#|\?)/i.test(String(url ?? '').trim());
