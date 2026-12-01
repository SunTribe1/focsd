import actions from './actions.js';
import forms from './forms.js';
import inputs from './inputs.js';
import overlays from './overlays.js';
import navigation from './navigation.js';
import data from './data.js';
import display from './display.js';
import ai from './ai.js';
import charts from './charts.js';
import variants from './variants.json' with { type: 'json' };

/**
 * @typedef {{ id: string, title: string, summary: string, html: string, script?: string, frame?: boolean,
 *   a11y: string[], keyboard?: [string, string][] }} MoreExample A further example on the same page
 *   (an opt-in mode), shown under its own heading with its own notes.
 * @typedef {{ summary: string, html: string, script?: string, frame?: boolean,
 *   props?: { name: string, type: string, description: string }[],
 *   methods?: { name: string, description: string }[],
 *   a11y: string[], keyboard?: [string, string][], more?: MoreExample[] }} Example
 * @type {Record<string, Example>}
 */
const authored = { ...actions, ...forms, ...inputs, ...overlays, ...navigation, ...data, ...display, ...ai, ...charts };

/**
 * Reviewed variants drafted by scripts/ai/gen-variants.mjs (its `merge` step writes variants.json and
 * rejects unknown tags and attributes). Hand-written `more` examples come first.
 */
const generatedVariants = /** @type {Record<string, MoreExample[]>} */ (variants);

export const examples = Object.fromEntries(
  Object.entries(authored).map(([slug, ex]) => {
    const extra = generatedVariants[slug] ?? [];

    return [slug, extra.length ? { ...ex, more: [...(ex.more ?? []), ...extra] } : ex];
  }),
);
