import { html, nothing } from 'lit';

/**
 * A2UI's Text Markdown subset, rendered as Lit templates (never innerHTML), so agent text can't
 * inject markup. Supported: headings (`#`–`#####`, shifted one level down because the host page
 * owns its h1), paragraphs, `-`/`*` and `1.` lists, `**strong**`, `*em*`/`_em_`, `` `code` ``.
 * Per A2UI's markdown conformance: raw HTML stays literal text, a link shows its text only, and
 * an image shows its alt text only.
 */
export function renderMarkdown(source) {
  return parseBlocks(source).map(renderBlock);
}

const HEADING = /^(#{1,5})\s+(.*)$/;
const BULLET = /^[-*]\s+/;
const NUMBERED = /^\d+\.\s+/;

/**
 * Lines into blocks. A heading is always a block of its own; consecutive list items of one kind
 * form a list; other consecutive lines form a paragraph; a blank line ends any block.
 * @returns {Array<{ kind: 'heading', level: number, text: string } | { kind: 'p' | 'ul' | 'ol', lines: string[] }>}
 */
function parseBlocks(source) {
  const blocks = [];
  let current = null;

  const flush = () => {
    if (current) blocks.push(current);
    current = null;
  };

  for (const line of String(source ?? '')
    .replaceAll(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.trim())) {
    if (!line) {
      flush();
      continue;
    }

    const heading = HEADING.exec(line);

    if (heading) {
      flush();
      blocks.push({ kind: 'heading', level: heading[1].length + 1, text: heading[2] });
      continue;
    }

    const kind = BULLET.test(line) ? 'ul' : NUMBERED.test(line) ? 'ol' : 'p';

    if (current?.kind !== kind) {
      flush();
      current = { kind, lines: [] };
    }

    const marker = kind === 'ul' ? BULLET : kind === 'ol' ? NUMBERED : null;
    current.lines.push(marker ? line.replace(marker, '') : line);
  }

  flush();

  return blocks;
}

function renderBlock(block) {
  if (block.kind === 'heading') return headingTemplate(block.level, inline(block.text));

  if (block.kind === 'ul') {
    return html`<ul>
      ${block.lines.map((line) => html`<li>${inline(line)}</li>`)}
    </ul>`;
  }

  if (block.kind === 'ol') {
    return html`<ol>
      ${block.lines.map((line) => html`<li>${inline(line)}</li>`)}
    </ol>`;
  }

  return html`<p>${inline(block.lines.join(' '))}</p>`;
}

function headingTemplate(level, content) {
  switch (level) {
    case 2:
      return html`<h2>${content}</h2>`;
    case 3:
      return html`<h3>${content}</h3>`;
    case 4:
      return html`<h4>${content}</h4>`;
    case 5:
      return html`<h5>${content}</h5>`;
    default:
      return html`<h6>${content}</h6>`;
  }
}

/** Inline spans. One pass, left to right; unmatched markers stay as text. */
const INLINE = /`([^`]+)`|!\[([^\]]*)\]\([^)]*\)|\[([^\]]*)\]\([^)]*\)|\*\*([^*]+)\*\*|__([^_]+)__|\*([^*]+)\*|_([^_]+)_/g;

function inline(text) {
  const parts = [];
  let last = 0;

  for (const match of text.matchAll(INLINE)) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    const [, code, imageAlt, linkText, strong1, strong2, em1, em2] = match;

    if (code !== undefined) parts.push(html`<code>${code}</code>`);
    else if (imageAlt !== undefined) parts.push(imageAlt);
    else if (linkText !== undefined) parts.push(inline(linkText));
    else if ((strong1 ?? strong2) !== undefined) parts.push(html`<strong>${inline(strong1 ?? strong2)}</strong>`);
    else parts.push(html`<em>${inline(em1 ?? em2)}</em>`);
    last = match.index + match[0].length;
  }

  if (last < text.length) parts.push(text.slice(last));

  return parts.length ? parts : nothing;
}
