/**
 * Formats an example's markup for its code block, at build time: Prettier's HTML printer, so long
 * tags break one attribute per line and every example reads the same way. On any failure the markup
 * is returned as written; the live preview always renders the original.
 */
import { format } from 'prettier';

/**
 * @param {string} html
 * @returns {Promise<string>}
 */
export async function formatExampleHtml(html) {
  try {
    const out = await format(html, { parser: 'html', printWidth: 90, htmlWhitespaceSensitivity: 'css', bracketSameLine: true });

    return out.trimEnd();
  } catch {
    return html;
  }
}

/** Prettier settings shared by every snippet the gallery drawer shows (it fits about 100 columns). */
const SNIPPET = { printWidth: 90, singleQuote: true, htmlWhitespaceSensitivity: 'css', bracketSameLine: true };

/**
 * Formats code with one Prettier parser, at build time; on any failure the code is returned as written.
 * @param {string} code
 * @param {string} parser
 */
async function formatWith(code, parser) {
  try {
    return (await format(code, { ...SNIPPET, parser })).trimEnd();
  } catch {
    return code;
  }
}

/**
 * Formats the framework usage snippets for the gallery drawer, so long one-line tags break one
 * attribute per line instead of scrolling sideways. Angular's template part is formatted with the
 * Angular template parser; Svelte has no parser here, so its markup keeps the formatted element.
 * @param {{ html: string, react: string, vue: string, angular: string, svelte: string }} usage
 */
export async function formatUsage(usage) {
  const [head, template] = usage.angular.split('// template\n');

  return {
    html: await formatWith(usage.html, 'html'),
    react: await formatWith(usage.react, 'babel'),
    vue: await formatWith(usage.vue, 'vue'),
    angular: template === undefined ? usage.angular : `${head}// template\n${await formatWith(template, 'angular')}`,
    svelte: usage.svelte,
  };
}
