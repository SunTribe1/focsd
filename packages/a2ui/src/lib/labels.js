/**
 * Fallback accessible names for agent UI that leaves them out. A2UI asks renderers to infer names
 * from visible content; when there is none (an icon-only button, a slider without a label), these
 * turn the payload's own identifiers into words, so a control is never unnamed.
 */

/** `skipPrevious`, `due_date`, `due-date` → "Skip previous", "Due date". */
export function humanize(identifier) {
  const words = String(identifier ?? '')
    .replaceAll(/([a-z\d])([A-Z])/g, '$1 $2')
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word) => word.toLowerCase());

  if (!words.length) return '';
  const text = words.join(' ');

  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Trailing words that only repeat the control's role ("terms_checkbox" → "Terms"). */
const ROLE_WORDS = new Set(['btn', 'button', 'check', 'checkbox', 'field', 'input', 'picker', 'select', 'slider', 'toggle', 'control']);

/** A name from a component id, without a trailing role word. */
export function labelFromId(componentId) {
  const words = humanize(componentId).split(' ');

  while (words.length > 1 && ROLE_WORDS.has(words.at(-1).toLowerCase())) words.pop();

  return words.join(' ');
}
