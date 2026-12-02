#!/usr/bin/env node
/**
 * Drafts extra docs examples ("variants") for every component with the Claude Message Batches API, for
 * people to review before they reach the docs. Nothing here writes to the docs until `merge`.
 *
 *   node scripts/ai/gen-variants.mjs submit [--only button,slider] [--limit 5]   queue one request per component
 *   node scripts/ai/gen-variants.mjs status <batch-id>                            show progress
 *   node scripts/ai/gen-variants.mjs collect <batch-id>                           save drafts for review
 *   node scripts/ai/gen-variants.mjs merge <review-file>                          check and add reviewed drafts to the docs
 *
 * Needs ANTHROPIC_API_KEY in the environment (never in a file in the repo). Batch requests cost half the
 * normal price; run `submit --limit 5` first to see real token use before the full run.
 */
import Anthropic from '@anthropic-ai/sdk';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = join(ROOT, 'scripts/ai/out');
const VARIANTS_FILE = join(ROOT, 'apps/docs/src/data/examples/variants.json');
const MODEL = 'claude-opus-5-5';
const MAX_TOKENS = 16000;
const SLUG = /^[a-z][a-z0-9-]*$/;

/** Tag → manifest declaration, across every package that ships a custom elements manifest. */
function readDeclarations() {
  const declarations = new Map();

  for (const dir of readdirSync(join(ROOT, 'packages'))) {
    const file = join(ROOT, 'packages', dir, 'custom-elements.json');

    if (!existsSync(file)) continue;
    const manifest = JSON.parse(readFileSync(file, 'utf8'));

    for (const module of manifest.modules ?? []) {
      for (const d of module.declarations ?? []) if (d.tagName) declarations.set(d.tagName, d);
    }
  }

  return declarations;
}

/** The parts of a declaration a writer needs: no source paths or private members. */
function apiSummary(d) {
  const pick = (list, map) => (list ?? []).filter((x) => x.name && !x.name.startsWith('_')).map(map);

  return {
    tag: d.tagName,
    description: d.description ?? '',
    attributes: pick(d.attributes, (a) => ({
      name: a.name,
      type: a.type?.text ?? '',
      default: a.default ?? '',
      description: a.description ?? '',
    })),
    slots: (d.slots ?? []).map((s) => ({ name: s.name || '(default)', description: s.description ?? '' })),
    events: pick(d.events, (e) => ({ name: e.name, description: e.description ?? '' })),
  };
}

/** The "Voice" section of DESIGN.md: how Focsd examples and labels are written. */
function voiceRules() {
  const design = readFileSync(join(ROOT, 'DESIGN.md'), 'utf8');
  const start = design.indexOf('## Voice');
  const end = design.indexOf('## Decisions Log');

  if (start === -1) throw new Error('DESIGN.md has no "## Voice" section; update gen-variants.mjs.');

  return design.slice(start, end === -1 ? undefined : end).trim();
}

async function loadExamples() {
  const mod = await import(pathToFileURL(join(ROOT, 'apps/docs/src/data/examples/index.js')).href);

  return mod.examples;
}

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['variants'],
  properties: {
    variants: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'title', 'summary', 'html', 'a11y'],
        properties: {
          id: { type: 'string', description: 'kebab-case, unique on the page, e.g. "sizes" or "with-error".' },
          title: { type: 'string', description: 'Sentence case heading, under 40 characters.' },
          summary: { type: 'string', description: 'One sentence; wrap attribute and tag names in backticks.' },
          html: { type: 'string', description: 'Self-contained markup using only real focsd-* tags and attributes.' },
          a11y: { type: 'array', items: { type: 'string' }, description: '1-3 notes specific to this variant.' },
        },
      },
    },
  },
};

function systemPrompt(exemplars) {
  return `You write extra live examples ("variants") for the docs of Focsd, an accessible web component library (WCAG 2.2 AA). Each component page already has one main example; you add 2 or 3 variants that show what the main example does not: sizes, states (disabled, read-only, loading), validation and error messages, with an icon, long or localized content, right-to-left where layout matters.

Rules:
- Use ONLY tags, attributes, slots and values listed in the component's API (given as JSON) or in the main example. Never invent an attribute, event, slot or value. If the API is small, return fewer variants rather than padding.
- Markup is HTML only: no <script>, no inline event handlers, no style attributes, no classes except "row", "stack" and "center", which the docs provide for layout.
- Every form control has a visible label. Examples must pass axe with no violations.
- Use realistic, specific content (names, amounts, dates), never "Lorem ipsum", "Foo" or "Test".
- Do not repeat the main example or an existing variant.
- Follow this house writing style exactly:

${voiceRules()}

Here are existing variants that show the expected shape and tone:
${JSON.stringify(exemplars, null, 2)}`;
}

function pickExemplars(examples) {
  return Object.entries(examples)
    .filter(([, ex]) => ex.more?.length && !ex.more[0].script && !ex.more[0].frame)
    .slice(0, 2)
    .map(([slug, ex]) => ({ component: slug, variant: { ...ex.more[0], keyboard: undefined } }));
}

function parseFlags(argv) {
  const flags = { only: null, limit: Infinity };

  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--only') flags.only = new Set(argv[++i].split(',').map((s) => s.trim()));
    else if (argv[i] === '--limit') flags.limit = Number(argv[++i]);
  }

  if (!Number.isFinite(flags.limit) && flags.limit !== Infinity) throw new Error('--limit takes a number.');

  return flags;
}

async function submit(client, argv) {
  const flags = parseFlags(argv);
  const examples = await loadExamples();
  const declarations = readDeclarations();
  const system = systemPrompt(pickExemplars(examples));

  const slugs = Object.keys(examples)
    .filter((slug) => !flags.only || flags.only.has(slug))
    .filter((slug) => declarations.has(`focsd-${slug}`))
    .slice(0, flags.limit);

  if (!slugs.length) throw new Error('No components matched. Check --only against the docs slugs.');

  const requests = slugs.map((slug) => {
    const ex = examples[slug];

    const input = {
      component: slug,
      api: apiSummary(declarations.get(`focsd-${slug}`)),
      mainExample: { summary: ex.summary, html: ex.html },
      existingVariants: (ex.more ?? []).map(({ id, title }) => ({ id, title })),
    };

    return {
      custom_id: slug,
      params: {
        model: MODEL,
        max_tokens: MAX_TOKENS,
        output_config: { effort: 'medium', format: { type: 'json_schema', schema: SCHEMA } },
        system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
        messages: [{ role: 'user', content: `Write the variants for this component.\n\n${JSON.stringify(input, null, 2)}` }],
      },
    };
  });

  const batch = await client.messages.batches.create({ requests });

  console.log(`Queued ${requests.length} component(s) as batch ${batch.id}.`);
  console.log(`Check it with: node scripts/ai/gen-variants.mjs status ${batch.id}`);
}

async function status(client, id) {
  const batch = await client.messages.batches.retrieve(id);
  const c = batch.request_counts;

  console.log(`${batch.processing_status}: ${c.succeeded} done, ${c.processing} running, ${c.errored} failed, ${c.expired} expired.`);
}

async function collect(client, id) {
  const batch = await client.messages.batches.retrieve(id);

  if (batch.processing_status !== 'ended') {
    console.log(`Batch ${id} is still ${batch.processing_status}; try again later.`);

    return;
  }

  const drafts = {};
  const failures = [];
  const usage = { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 };

  for await (const result of await client.messages.batches.results(id)) {
    const slug = result.custom_id;

    if (result.result.type !== 'succeeded') {
      failures.push(`${slug}: ${result.result.type}`);
      continue;
    }

    const message = result.result.message;
    const u = message.usage;
    usage.input += u.input_tokens;
    usage.cacheRead += u.cache_read_input_tokens ?? 0;
    usage.cacheWrite += u.cache_creation_input_tokens ?? 0;
    usage.output += u.output_tokens;

    if (message.stop_reason !== 'end_turn') {
      failures.push(`${slug}: stopped with ${message.stop_reason}`);
      continue;
    }

    const text = message.content.find((b) => b.type === 'text')?.text;

    try {
      drafts[slug] = JSON.parse(text).variants;
    } catch {
      failures.push(`${slug}: the reply was not valid JSON`);
    }
  }

  mkdirSync(OUT, { recursive: true });
  const file = join(OUT, `${id}.json`);
  writeFileSync(file, `${JSON.stringify(drafts, null, 2)}\n`);

  // Batch prices are half of $4 in / $20 out per million tokens; cache reads cost a tenth of input.
  const cost = (usage.input * 2 + usage.cacheWrite * 2.5 + usage.cacheRead * 0.2 + usage.output * 10) / 1e6;

  console.log(`Saved drafts for ${Object.keys(drafts).length} component(s) to ${file}.`);
  console.log(`Tokens: ${usage.input} in, ${usage.cacheRead} cached, ${usage.output} out. About $${cost.toFixed(2)}.`);

  if (failures.length) console.log(`Not saved:\n  ${failures.join('\n  ')}`);
  console.log('Review the file: delete variants you do not want, edit the rest, then run `merge` on it.');
}

/** Names of focsd-* tags in markup, and the attributes used on each occurrence. */
function tagsIn(html) {
  return [...html.matchAll(/<(focsd-[a-z-]+)([^>]*)>/g)].map(([, tag, rest]) => ({
    tag,
    attributes: [...rest.replaceAll(/"[^"]*"|'[^']*'/g, '""').matchAll(/\s([a-z][a-z0-9-]*)(?==|\s|$)/g)].map((m) => m[1]),
  }));
}

const GLOBAL_ATTRIBUTES = new Set(['id', 'class', 'slot', 'lang', 'dir', 'hidden', 'title', 'role', 'tabindex', 'inert', 'part']);

/** Problems that would break the docs: unknown tags or attributes, scripts, inline styles, bad ids. */
function problemsIn(slug, variant, declarations) {
  const problems = [];

  if (!SLUG.test(variant.id ?? '')) problems.push(`id "${variant.id}" is not kebab-case`);

  if (/<script|\son[a-z]+=|\sstyle=/i.test(variant.html)) problems.push('markup has a script, inline handler or style');

  for (const { tag, attributes } of tagsIn(variant.html)) {
    const d = declarations.get(tag);

    if (!d) {
      problems.push(`<${tag}> is not a Focsd element`);
      continue;
    }

    const known = new Set((d.attributes ?? []).map((a) => a.name));

    for (const name of attributes) {
      if (!known.has(name) && !GLOBAL_ATTRIBUTES.has(name) && !name.startsWith('aria-') && !name.startsWith('data-')) {
        problems.push(`<${tag}> has no "${name}" attribute`);
      }
    }
  }

  return problems.map((p) => `${slug}/${variant.id}: ${p}`);
}

async function merge(file) {
  const reviewed = JSON.parse(readFileSync(resolve(file), 'utf8'));
  const declarations = readDeclarations();
  const examples = await loadExamples();
  const current = existsSync(VARIANTS_FILE) ? JSON.parse(readFileSync(VARIANTS_FILE, 'utf8')) : {};
  const problems = [];
  const next = { ...current };

  for (const [slug, variants] of Object.entries(reviewed)) {
    if (!examples[slug]) {
      problems.push(`${slug}: no such component page`);
      continue;
    }

    // The page's `more` already holds this slug's earlier merge, which this one replaces: only hand-written ids are taken.
    const merged = new Set((current[slug] ?? []).map((v) => v.id));
    const taken = new Set((examples[slug].more ?? []).map((m) => m.id).filter((id) => !merged.has(id)));
    const kept = [];

    for (const v of variants) {
      const found = problemsIn(slug, v, declarations);

      if (taken.has(v.id)) found.push(`${slug}/${v.id}: id already used on the page`);

      if (found.length) problems.push(...found);
      else {
        taken.add(v.id);
        kept.push({ id: v.id, title: v.title, summary: v.summary, html: v.html, a11y: v.a11y });
      }
    }

    if (kept.length) next[slug] = kept;
  }

  writeFileSync(VARIANTS_FILE, `${JSON.stringify(next, null, 2)}\n`);
  console.log(`Wrote ${Object.values(next).flat().length} variant(s) for ${Object.keys(next).length} component(s) to ${VARIANTS_FILE}.`);

  if (problems.length) console.log(`Left out (fix in the review file and merge again):\n  ${problems.join('\n  ')}`);
}

async function main() {
  const [command, ...rest] = process.argv.slice(2);

  if (command === 'merge') {
    if (!rest[0]) throw new Error('merge needs the review file path.');

    return merge(rest[0]);
  }

  if (!process.env.ANTHROPIC_API_KEY) throw new Error('Set ANTHROPIC_API_KEY in your shell first.');
  const client = new Anthropic();

  if (command === 'submit') return submit(client, rest);

  if (command === 'status' && rest[0]) return status(client, rest[0]);

  if (command === 'collect' && rest[0]) return collect(client, rest[0]);

  throw new Error('Usage: gen-variants.mjs submit [--only a,b] [--limit N] | status <id> | collect <id> | merge <file>');
}

main().catch((error) => {
  if (error instanceof Anthropic.AuthenticationError) console.error('The API key was not accepted.');
  else if (error instanceof Anthropic.RateLimitError) console.error('Rate limited; wait a minute and run it again.');
  else if (error instanceof Anthropic.APIError) console.error(`API error ${error.status}: ${error.message}`);
  else console.error(error.message);
  process.exitCode = 1;
});
