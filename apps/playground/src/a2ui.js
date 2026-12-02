import './base.js';
import './a2ui-workbench.css';
import '@a2ui/lit';
import '@focsd-dev/a2ui/theme.css';
import { createFocsdProcessor } from '@focsd-dev/a2ui';
import { registerTranslation } from '@focsd-dev/components';
import componentsPackage from '@focsd-dev/components/package.json';

// A scripted agent turn (A2UI v1.0 wire messages), so this page needs no server and no key.
const SURFACE = 'newsletter';

const MESSAGES = [
  {
    version: '1.0',
    createSurface: {
      surfaceId: SURFACE,
      catalogId: 'https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json',
      dataModel: { form: { name: '', email: '' } },
    },
  },
  {
    version: '1.0',
    updateComponents: {
      surfaceId: SURFACE,
      components: [
        { id: 'root', component: 'Column', children: ['title', 'intro', 'name', 'email', 'divider', 'actions'] },
        { id: 'title', component: 'Text', text: '# Join the newsletter' },
        { id: 'intro', component: 'Text', variant: 'caption', text: 'One short email a month. Unsubscribe any time.' },
        { id: 'name', component: 'TextField', label: 'Name', value: { '@path': '/form/name' } },
        {
          id: 'email',
          component: 'TextField',
          label: 'Email',
          placeholder: 'you@example.com',
          value: { '@path': '/form/email' },
          '@checks': [
            {
              condition: { '@call': 'email', args: { value: { '@path': '/form/email' } } },
              message: 'Enter an email address like you@example.com.',
            },
          ],
        },
        { id: 'divider', component: 'Divider' },
        { id: 'actions', component: 'Row', justify: 'end', children: ['cancel', 'subscribe'] },
        { id: 'cancelLabel', component: 'Text', text: 'Not now' },
        {
          id: 'cancel',
          component: 'Button',
          variant: 'borderless',
          child: 'cancelLabel',
          action: { event: { name: 'dismiss' } },
        },
        { id: 'subscribeLabel', component: 'Text', text: 'Subscribe' },
        {
          id: 'subscribe',
          component: 'Button',
          variant: 'primary',
          child: 'subscribeLabel',
          action: {
            event: {
              name: 'subscribe',
              context: { name: { '@path': '/form/name' }, email: { '@path': '/form/email' } },
            },
          },
        },
      ],
    },
  },
];

/** A2UI's own basic-catalog examples (see a2ui-examples/README.md), by file name. */
const EXAMPLES = Object.fromEntries(
  Object.entries(import.meta.glob('./a2ui-examples/*.json', { eager: true, import: 'default' })).map(([path, example]) => [
    path.slice(path.lastIndexOf('/') + 1, -'.json'.length),
    example,
  ]),
);

/** Focsd's own payloads (the docs examples), by file name. */
const FOCSD_EXAMPLES = Object.fromEntries(
  Object.entries(import.meta.glob('./a2ui-focsd-examples/*.json', { eager: true, import: 'default' })).map(([path, example]) => [
    path.slice(path.lastIndexOf('/') + 1, -'.json'.length),
    example,
  ]),
);

/** The scripted payload, listed first. */
const SCRIPTED = {
  name: 'Newsletter sign-up',
  description:
    'A Focsd form with a checked email field, a quiet dismiss action and a primary subscribe action. Edit the fields and press the buttons to see the data model and events change.',
  messages: MESSAGES,
};

/** Sidebar groups: the scripted form, A2UI's small scaffolds, then the full examples. */
const GROUPS = [
  { label: 'Start here', entries: [['', SCRIPTED], ...Object.entries(FOCSD_EXAMPLES)] },
  { label: 'Building blocks', entries: Object.entries(EXAMPLES).filter(([key]) => key.startsWith('scaffold-')) },
  { label: 'A2UI examples', entries: Object.entries(EXAMPLES).filter(([key]) => !key.startsWith('scaffold-')) },
];

/**
 * Where the docs links go. The A2UI pages ship with this branch, so the public site only has them
 * once it is deployed: locally, the links go to a local docs server (`astro preview --port 4335`
 * in apps/docs after a build, or set VITE_FOCSD_DOCS_URL to another one).
 */
const LOCAL_DOCS = import.meta.env.VITE_FOCSD_DOCS_URL ?? 'http://localhost:4335';
const DOCS = (['localhost', '127.0.0.1'].includes(location.hostname) ? LOCAL_DOCS : componentsPackage.homepage).replace(/\/$/, '');
const REPO = componentsPackage.repository.url.replace(/^git\+/, '').replace(/\.git$/, '');

const ALL = { ...EXAMPLES, ...FOCSD_EXAMPLES };

/** Every payload in sidebar order ('' is the scripted form): the order Previous and Next follow. */
const ORDER = GROUPS.flatMap((group) => group.entries.map(([key]) => key));
const payloadFor = (key) => (key && ALL[key]) || SCRIPTED;

const keyFromUrl = () => {
  const key = new URLSearchParams(location.search).get('example') ?? '';

  return ALL[key] ? key : '';
};

let currentKey = keyFromUrl();
let messages = payloadFor(currentKey).messages;

const $ = (id) => document.getElementById(id);
const surfaces = $('surfaces');
const modelLog = $('model');
const outboundLog = $('outbound');

// ---------------------------------------------------------------------------------------------
// Links

for (const link of document.querySelectorAll('[data-docs]')) link.href = `${DOCS}/${link.dataset.docs}`;

// The repository root until packages/a2ui is on the main branch (its folder link would 404 before).
for (const link of document.querySelectorAll('[data-repo]')) link.href = [REPO, link.dataset.repo].filter(Boolean).join('/');

// ---------------------------------------------------------------------------------------------
// Sidebar

const nav = $('wb-nav');

const hrefFor = (key) => {
  const url = new URL(location.href);

  if (key) url.searchParams.set('example', key);
  else url.searchParams.delete('example');

  return `${url.pathname}${url.search}`;
};

for (const group of GROUPS) {
  const section = document.createElement('section');
  section.className = 'wb-nav-group';
  const heading = document.createElement('h3');
  heading.textContent = group.label;
  const list = document.createElement('ul');

  for (const [key, example] of group.entries) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = hrefFor(key);
    link.dataset.key = key;
    link.textContent = example.name ?? key;
    item.append(link);
    list.append(item);
  }

  section.append(heading, list);
  nav.append(section);
}

$('wb-filter').addEventListener('input', (event) => {
  const query = event.currentTarget.value.trim().toLocaleLowerCase();
  let shown = 0;

  for (const section of nav.querySelectorAll('.wb-nav-group')) {
    let inGroup = 0;

    for (const item of section.querySelectorAll('li')) {
      const match = !query || item.textContent.toLocaleLowerCase().includes(query);
      item.hidden = !match;
      inGroup += Number(match);
    }

    section.hidden = inGroup === 0;
    shown += inGroup;
  }

  $('wb-nav-empty').hidden = shown > 0;
});

// ---------------------------------------------------------------------------------------------
// Page head

/** Component types a payload uses, in first-use order. */
const componentTypes = (list) =>
  [
    ...new Set(
      list.flatMap((m) => [...(m.updateComponents?.components ?? []), ...(m.createSurface?.components ?? [])]).map((c) => c.component),
    ),
  ].filter(Boolean);

const nameOf = (key) => payloadFor(key).name ?? key;

/** Point a Previous or Next link at a payload, or hide it at either end of the list. */
function setPager(link, key, label) {
  link.toggleAttribute('hidden', key === undefined);

  if (key === undefined) return;
  link.setAttribute('href', hrefFor(key));
  link.setAttribute('data-key', key);
  link.querySelector('.wb-pager-name').replaceChildren(nameOf(key));
  link.setAttribute('aria-label', `${label}: ${nameOf(key)}`);
}

/** Show a payload's heading, facts, payload JSON, sidebar state and pager. */
function showHead(key) {
  const current = payloadFor(key);
  $('wb-eyebrow').textContent = GROUPS.find((g) => g.entries.some(([k]) => k === key))?.label ?? 'Start here';
  $('wb-title').textContent = current.name ?? key;
  $('wb-description').textContent = current.description ?? '';
  document.title = `${current.name ?? key} · A2UI workbench · Focsd`;
  const count = current.messages.length;
  $('wb-facts').replaceChildren(
    ...[`${count} ${count === 1 ? 'message' : 'messages'}`, ...componentTypes(current.messages)].map((text) => {
      const item = document.createElement('li');
      item.textContent = text;

      return item;
    }),
  );

  for (const link of nav.querySelectorAll('a[data-key]')) {
    if (link.dataset.key === key) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }

  nav.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' });
  const index = ORDER.indexOf(key);
  setPager($('wb-prev'), index > 0 ? ORDER[index - 1] : undefined, 'Previous payload');
  setPager($('wb-next'), index < ORDER.length - 1 ? ORDER[index + 1] : undefined, 'Next payload');
}

// ---------------------------------------------------------------------------------------------
// Preview width

// The width is remembered while you move between payloads (this tab only).
const VIEWPORT_WIDTHS = new Set(['full', 'tablet', 'phone']);
const viewportControl = $('wb-viewport');
const savedViewport = sessionStorage.getItem('a2ui-workbench-viewport');

const setViewport = (value) => {
  const viewport = VIEWPORT_WIDTHS.has(value) ? value : 'phone';
  surfaces.dataset.viewport = viewport;
  viewportControl.value = viewport;
  sessionStorage.setItem('a2ui-workbench-viewport', viewport);
};

setViewport(savedViewport);

// A single-choice toggle group can be emptied by pressing the pressed toggle again: keep the last width.
viewportControl.addEventListener('change', (event) => setViewport(event.currentTarget.value || surfaces.dataset.viewport));

// ---------------------------------------------------------------------------------------------
// Wire

/** Pretty JSON, with keys and punctuation marked so the code block can style them. */
function renderJson(target, value) {
  const text = JSON.stringify(value, null, 2);
  const fragment = document.createDocumentFragment();
  let last = 0;

  for (const match of text.matchAll(/("(?:[^"\\]|\\.)*")(\s*:)?|[{}[\],]/g)) {
    if (match.index > last) fragment.append(text.slice(last, match.index));
    const span = document.createElement('span');
    span.className = match[2] ? 'wb-json-key' : match[1] ? 'wb-json-string' : 'wb-json-mark';
    span.textContent = match[0];
    fragment.append(span);
    last = match.index + match[0].length;
  }

  fragment.append(text.slice(last));
  target.replaceChildren(fragment);
}

/** Everything the renderer would send to the agent, newest first. */
let sent = [];
const status = $('wb-status');

/** Say what just went to the agent, so pressing a button visibly does something. */
const describe = (message) =>
  message.action
    ? `Sent “${message.action.name}” to the agent${Object.keys(message.action.context ?? {}).length ? ' with the form values' : ''}. See Events.`
    : `Sent an error to the agent: ${message.error?.code ?? 'unknown'}. See Events.`;

const send = (message) => {
  sent = [message, ...sent];
  renderJson(outboundLog, sent);
  $('wb-event-count').textContent = String(sent.length);
  status.textContent = describe(message);
};

let processor;

const showModel = () => {
  const models = Object.fromEntries([...processor.getSurfaces().values()].map((s) => [s.id, s.dataModel.get('/')]));
  renderJson(modelLog, models);
};

/** Render the payload from scratch: a new processor, new surfaces, empty event log. */
function run() {
  surfaces.replaceChildren();
  sent = [];
  renderJson(outboundLog, sent);
  $('wb-event-count').textContent = '0';
  status.textContent = '';
  // ?locale=de-DE formats numbers, currency and dates in that locale.
  const locale = new URLSearchParams(location.search).get('locale') ?? undefined;
  processor = createFocsdProcessor((action) => send({ version: '1.0', action }), { reportErrorsOnly: true, locale });
  processor.onSurfaceCreated((surface) => {
    const element = document.createElement('a2ui-surface');
    element.surface = surface;
    element.dataset.surfaceId = surface.id;
    surfaces.append(element);
  });
  const errors = processor.processMessagesWithErrors(messages);

  for (const error of errors) send(error);
  showModel();
  // For the end-to-end specs.
  Object.assign(window, { a2uiProcessor: processor, a2uiMessages: messages, a2uiExamples: Object.keys(EXAMPLES), a2uiErrors: errors });
}

/** Switch to a payload in place: no page load, so the page never flashes or goes blank. */
function show(key) {
  currentKey = key;
  messages = payloadFor(key).messages;
  showHead(key);
  renderJson($('payload'), messages);
  run();
}

/** Go to a payload: a new history entry, so Back and Forward move between payloads. */
function go(key) {
  if (key === currentKey) return;
  history.pushState(null, '', hrefFor(key));
  show(key);
}

// Sidebar, Previous and Next are real links (open in a new tab, copy the address); a plain click
// switches the payload in place instead of loading the page again.
document.addEventListener('click', (event) => {
  const link = event.target.closest?.('a[data-key]');

  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  go(link.dataset.key);
});

window.addEventListener('popstate', () => show(keyFromUrl()));

show(currentKey);

// The data model has no change event on the public API, so refresh the view after each edit.
for (const type of ['input', 'change', 'click']) surfaces.addEventListener(type, () => queueMicrotask(showModel));

$('wb-replay').addEventListener('click', run);

// Show the page once its components are defined and have rendered (see the style in a2ui.html).
const workbenchTags = ['focsd-tabs', 'focsd-code', 'focsd-toggle-group', 'focsd-search-field', 'focsd-theme-toggle', 'focsd-badge'];

Promise.all(workbenchTags.map((tag) => customElements.whenDefined(tag)))
  .then(() => Promise.all([...document.querySelectorAll(workbenchTags.join(','))].map((el) => el.updateComplete)))
  .finally(() => document.documentElement.classList.remove('wb-loading'));

// Tests switch the page language through Focsd's translation tables.
window.focsd = { registerTranslation };
