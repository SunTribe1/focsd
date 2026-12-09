/**
 * A2UI's renderer conformance harness, ported to run in a real browser against
 * `@focsd-dev/a2ui`'s catalog. It follows A2UI's Lit harness
 * (typescript/renderers/lit/src/tests/adapter_harness.ts and e2e_scenarios.test.ts at the commit in
 * packages/a2ui/conformance/SOURCE, Apache-2.0): same session model, step operations and
 * expectations. Only the DOM probes differ (probes.js), because Focsd renders its controls in
 * shadow roots where A2UI's stock elements use light-DOM classes.
 *
 * Accessibility expectations and axe rules are checked from Playwright (the real accessibility
 * tree), so the page only renders and reports; see e2e/a2ui-conformance.spec.js.
 */
import '@a2ui/lit';
import { A2uiError, Catalog, MessageProcessor, ResolvedBinding, getValue, isComponentNode } from '@a2ui/web_core';
import { A2uiLitElement } from '@a2ui/web_core/universal';
import { RendererToAgentMessageSchema } from '@a2ui/web_core/v1_0';
import { focsdBasicCatalog } from '@focsd-dev/a2ui';
import { html } from 'lit';
import { z } from 'zod';
import { assert, deepEqual } from './assert.js';
import {
  deepText,
  findByComponentId,
  findForNode,
  markComponentHosts,
  mediaSource,
  ownAttribute,
  userGesture,
  userInput,
} from './probes.js';

const BASIC_CATALOG_PATH = 'catalogs/basic/v1/catalog.json';

// ---------------------------------------------------------------------------------------------
// Catalogs

/** The `incrementCounter` function A2UI's harness adds to the basic catalog for its cases. */
const incrementCounter = {
  name: 'incrementCounter',
  returnType: 'void',
  schema: z.object({
    path: z.string().optional(),
    targetPath: z.string().optional(),
    step: z.any().optional(),
    amount: z.any().optional(),
  }),
  execute: (args, context) => {
    const targetPath = args.path ?? args.targetPath ?? '/counter';
    const delta = args.step ?? args.amount ?? 1;
    context.dataModel.set(targetPath, Number(context.dataModel.get(targetPath) ?? 0) + delta);
  },
};

/** Focsd's basic catalog plus the harness function, under the basic catalog's id. */
function augmentedFocsdCatalog() {
  const base = focsdBasicCatalog;

  return new Catalog(
    base.id,
    base.protocolVersion,
    [...base.components.values()],
    [...(base.functions?.values() ?? []), incrementCounter],
    base.themeSchema,
    base.instructions,
  );
}

/** A second catalog of test-only badge components, from a case's `catalogs` entry. */
function secondaryCatalog(spec) {
  const components = Object.keys(spec.components ?? {}).map((name) => {
    const tagName = `a2ui-conformance-${name.toLowerCase()}`;
    let element = customElements.get(tagName);

    if (!element) {
      element = class extends A2uiLitElement {
        createRenderRoot() {
          return this;
        }
        render() {
          return html`<span class="a2ui-custom-badge">${String(this.controller?.props?.badgeText ?? '')}</span>`;
        }
      };
    }

    return { name, tagName, element, schema: z.object({ badgeText: z.string().optional() }) };
  });

  const functions = Object.entries(spec.functions ?? {}).map(([name, definition]) => ({
    name,
    returnType: definition.returnType ?? 'any',
    schema: z.object({}).passthrough(),
    allowedCallers: definition.allowedCallers,
    requiresUserActivation: definition.requiresUserActivation,
  }));

  return new Catalog(spec.catalogId, spec.protocolVersion ?? 'v1.0', components, functions);
}

// ---------------------------------------------------------------------------------------------
// Session

/** @type {ReturnType<typeof createSession> | undefined} */
let session;

const STRICT = { allowOrphanComponents: false, allowDanglingReferences: false, allowMissingRoot: false, allowUnknownElements: false };
const PERMISSIVE = { allowOrphanComponents: true, allowDanglingReferences: true, allowMissingRoot: true, allowUnknownElements: true };

function createSession(caseSpec = {}) {
  const protocolVersion = caseSpec.protocolVersion ?? '1.0';
  const catalogs = [augmentedFocsdCatalog(), ...(caseSpec.catalogs ?? []).map(secondaryCatalog)];
  const validationConfig = caseSpec.strictMode === true ? STRICT : caseSpec.strictMode === false ? PERMISSIVE : undefined;

  const state = {
    protocolVersion,
    mounted: [],
    recordedActions: [],
    recordedErrors: [],
    recordedOutbound: [],
    priorIdentities: new Map(),
    priorNodes: new Map(),
    lastCallId: '',
    surface: undefined,
    surfaceEl: undefined,
  };

  state.processor = new MessageProcessor(catalogs, undefined, {
    validationConfig,
    outboundListener: (message) => {
      state.recordedOutbound.push(structuredClone(message));
      const callId = message?.callAgentFunction?.functionCallId;

      if (typeof callId === 'string') state.lastCallId = callId;
    },
  });
  state.processor.model.onSurfaceDeleted.subscribe((deletedId) => {
    if (state.surface?.id === deletedId) state.surfaceEl?.remove();
  });

  return state;
}

function newSurfaceElement() {
  const el = document.createElement('a2ui-surface');
  session.mounted.push(el);
  document.getElementById('surfaces').append(el);

  return el;
}

function actionEnvelope(action, protocolVersion) {
  const payload = {
    name: action.name,
    surfaceId: action.surfaceId,
    sourceComponentId: action.sourceComponentId,
    timestamp: action.timestamp,
    context: action.context ?? {},
  };

  if (action.userMessage !== undefined) payload.userMessage = action.userMessage;

  if (action.metadata !== undefined) payload.metadata = action.metadata;

  return { version: protocolVersion, action: payload };
}

function errorEnvelope(error, surfaceId, protocolVersion) {
  const payload = { code: error.code, message: error.message };

  if (typeof error.functionCallId === 'string') payload.functionCallId = error.functionCallId;
  else payload.surfaceId = typeof error.surfaceId === 'string' ? error.surfaceId : surfaceId;

  if (typeof error.path === 'string') payload.path = error.path;

  return { version: protocolVersion, error: payload };
}

function recordAction(action) {
  session.recordedActions.push({
    name: action.name,
    surfaceId: action.surfaceId,
    sourceComponentId: action.sourceComponentId,
    context: action.context,
  });
  session.recordedOutbound.push(actionEnvelope(action, session.protocolVersion));
}

/** Mount `<a2ui-surface>` for the case's surface once it exists (A2UI's `ensureSurfaceMounted`). */
function ensureSurfaceMounted() {
  if (session.surfaceEl) return;
  const model = session.processor.model;
  const surface = model.getSurface('adapter_surface') ?? model.getSurface('a11y_surface') ?? model.surfacesMap.values().next().value;
  assert.ok(surface, 'Expected surface to exist in MessageProcessor');
  session.surface = surface;
  surface.onAction.subscribe(recordAction);
  surface.onError.subscribe((error) => {
    session.recordedErrors.push({ code: error.code, message: error.message, surfaceId: surface.id });
    session.recordedOutbound.push(errorEnvelope(error, surface.id, session.protocolVersion));
  });
  const el = newSurfaceElement();
  el.surface = surface;
  session.surfaceEl = el;
}

/** Wait for every Lit element in the surface to finish updating, three passes deep. */
async function settle(root) {
  for (let pass = 0; pass < 3; pass++) {
    await new Promise((resolve) => setTimeout(resolve));

    for (const el of [root, ...root.querySelectorAll('*')]) if (el.updateComplete) await el.updateComplete;
  }

  markComponentHosts(root);
}

function reset() {
  for (const el of session?.mounted ?? []) el.remove();
  session = undefined;
}

// ---------------------------------------------------------------------------------------------
// View tree

const unwrap = (value) => (value instanceof ResolvedBinding ? value.value : value);

/** A node's rendered children, as A2UI's harness counts them (only the open tab; modal content only while open). */
function directChildren(node, surfaceEl) {
  const props = getValue(node.props);

  if (Array.isArray(props.children)) return props.children.filter(isComponentNode);

  if (isComponentNode(props.child)) return [props.child];

  if (Array.isArray(props.tabs)) {
    const el = surfaceEl ? findForNode(surfaceEl, node) : undefined;
    const active = props.tabs[el?.selectedIndex ?? 0];

    return active && isComponentNode(active.child) ? [active.child] : [];
  }

  if (isComponentNode(props.trigger)) {
    const el = surfaceEl ? findForNode(surfaceEl, node) : undefined;
    const children = [props.trigger];

    if (el?.open === true && isComponentNode(props.content)) children.push(props.content);

    return children;
  }

  return [];
}

function identityElement(surfaceEl, identityPath) {
  if (identityPath === 'root') return findByComponentId(surfaceEl, 'root');
  const match = /^root\/children\/(\d+)$/.exec(identityPath);

  if (match && surfaceEl.rootNode) {
    const child = directChildren(surfaceEl.rootNode)[Number(match[1])];

    return child ? findForNode(surfaceEl, child) : undefined;
  }

  return findByComponentId(surfaceEl, identityPath);
}

function snapshotIdentities(surfaceEl) {
  const map = new Map();

  if (!surfaceEl?.rootNode) return map;
  const root = identityElement(surfaceEl, 'root');

  if (root) map.set('root', root);
  directChildren(surfaceEl.rootNode).forEach((child, index) => {
    const el = findForNode(surfaceEl, child);

    if (el) map.set(`root/children/${index}`, el);
  });

  return map;
}

function snapshotNodes(surfaceEl) {
  const map = new Map();

  if (!surfaceEl?.rootNode) return map;

  const visit = (node, path) => {
    map.set(path, node);
    map.set(node.componentId, node);
    directChildren(node).forEach((child, index) => visit(child, `${path}/children/${index}`));
  };

  visit(surfaceEl.rootNode, 'root');

  return map;
}

const collapse = (text) =>
  String(text ?? '')
    .replaceAll(/\s+/g, ' ')
    .trim();

/** A Text's Markdown as it reads once rendered: block markers, emphasis and link syntax removed. */
const renderedText = (markdown) =>
  collapse(
    String(markdown)
      .split('\n')
      .map((line) => line.trim().replace(/^(#{1,6}|[-*]|\d+\.)\s+/, ''))
      .join(' ')
      .replaceAll(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replaceAll(/\*\*|__|[*_`]/g, ''),
  );

/**
 * Whether a component shows `text`. A2UI's harness looks for the raw string; Focsd's Text renders
 * the Markdown in it, so the rendered form counts too ("### Title" shows as the heading "Title").
 */
function showsText(host, text) {
  const shown = collapse(host?.textContent);

  return shown.includes(collapse(text)) || shown.includes(renderedText(text));
}

/** Props compared as the processor resolved them: [name, deep, read the raw prop (not unwrapped)]. */
const PLAIN_PROPS = [
  ['value', true, false],
  ['name', false, false],
  ['axis', false, false],
  ['isValid', false, true],
  ['validationErrors', true, true],
  ['validationResults', true, true],
];

function assertPlainProps(props, expected, where) {
  for (const [name, deep, raw] of PLAIN_PROPS) {
    if (expected[name] === undefined) continue;
    const actual = raw ? props[name] : unwrap(props[name]);
    (deep ? assert.deepEqual : assert.equal)(actual, expected[name], `${where} ${name}`);
  }
}

/** What the rendered element shows: text, media source, badge and hints. */
function assertRendered(host, expected, where) {
  if (expected.text !== undefined) assert.ok(showsText(host, expected.text), `${where} shows "${expected.text}"`);
  const src = expected.url !== undefined && host ? mediaSource(host) : undefined;

  if (src !== undefined) assert.equal(src, expected.url, `${where} media src`);

  if (expected.badgeText !== undefined)
    assert.ok(host?.textContent?.includes(expected.badgeText), `${where} shows "${expected.badgeText}"`);

  for (const hint of expected.hints ?? []) assert.ok(host && deepText(host).includes(hint), `${where} shows hint "${hint}"`);
}

function assertNodeProps(surfaceEl, node, expected) {
  const props = getValue(node.props);
  const where = `"${node.componentId}"`;

  for (const name of ['text', 'url', 'badgeText']) {
    if (expected[name] !== undefined) assert.equal(unwrap(props[name]), expected[name], `${where} ${name}`);
  }

  assertPlainProps(props, expected, where);

  if (surfaceEl) assertRendered(findForNode(surfaceEl, node), expected, where);
}

function assertViewTree(node, expected, surfaceEl) {
  assert.ok(node, `Expected view node for "${expected.id}"`);
  assert.equal(node.componentId, expected.id, 'component id');

  if (expected.type !== undefined) assert.equal(node.type, expected.type, `"${expected.id}" type`);

  if (expected.state !== undefined) assert.equal(node.state, expected.state, `"${expected.id}" state`);

  if (expected.occupiesLayout !== undefined && surfaceEl) {
    const el = findForNode(surfaceEl, node);
    const occupies = el !== undefined && !el.hidden && getComputedStyle(el).display !== 'none';
    assert.equal(occupies, expected.occupiesLayout, `"${expected.id}" occupiesLayout`);
  }

  if (node.state === 'resolved' && surfaceEl)
    assert.ok(findForNode(surfaceEl, node), `Expected mounted DOM element for "${node.componentId}"`);
  assertNodeProps(surfaceEl, node, expected);

  if (expected.children !== undefined) {
    const children = directChildren(node, surfaceEl);
    assert.equal(children.length, expected.children.length, `Child count mismatch on "${node.componentId}"`);
    expected.children.forEach((child, i) => assertViewTree(children[i], child, surfaceEl));
  }
}

// ---------------------------------------------------------------------------------------------
// Outbound messages

const isMatchAny = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value) && Object.keys(value).length === 1 && value.$match === 'any';

function assertMatches(actual, expected, where) {
  if (isMatchAny(expected)) {
    assert.ok(actual !== undefined && actual !== null, `${where}: expected defined non-null value for {$match: "any"}`);

    return;
  }

  if (Array.isArray(expected)) {
    assert.ok(Array.isArray(actual), `${where}: expected array`);
    assert.equal(actual.length, expected.length, `${where}: array length mismatch`);
    expected.forEach((item, i) => assertMatches(actual[i], item, `${where}[${i}]`));

    return;
  }

  if (typeof expected === 'object' && expected !== null) {
    assert.ok(typeof actual === 'object' && actual !== null && !Array.isArray(actual), `${where}: expected object`);
    assert.deepEqual(Object.keys(actual).toSorted(), Object.keys(expected).toSorted(), `${where}: object keys mismatch`);

    for (const key of Object.keys(expected)) assertMatches(actual[key], expected[key], `${where}.${key}`);

    return;
  }

  assert.equal(actual, expected, `${where}: value mismatch`);
}

function validateOutbound(envelopes) {
  envelopes.forEach((envelope, i) => {
    const parsed = RendererToAgentMessageSchema.safeParse(envelope);
    assert.ok(
      parsed.success,
      `recordedOutbound[${i}] failed protocol schema validation: ${parsed.success ? '' : JSON.stringify(parsed.error.issues)}`,
    );
  });
}

function assertOutbound(actual, expected) {
  assert.equal(actual.length, expected.length, `expectOutbound length mismatch: actual=${actual.length}, expected=${expected.length}`);
  expected.forEach((item, i) => assertMatches(actual[i], item, `expectOutbound[${i}]`));
}

function assertErrors(actual, expected) {
  assert.equal(actual.length, expected.length, `error count (${JSON.stringify(actual.map((e) => e.code))})`);
  expected.forEach((want, i) => {
    if (want.code !== undefined) assert.equal(actual[i].code, want.code, `errors[${i}].code`);

    if (want.surfaceId !== undefined) assert.equal(actual[i].surfaceId, want.surfaceId, `errors[${i}].surfaceId`);

    if (want.message !== undefined)
      assert.ok(String(actual[i].message ?? '').includes(want.message), `errors[${i}].message includes "${want.message}"`);
  });
}

function countSubscriptions(surface) {
  return (
    surface.componentsModel.onCreated.listeners.size +
    surface.componentsModel.onDeleted.listeners.size +
    surface.dataModel.subscriptions.size
  );
}

// ---------------------------------------------------------------------------------------------
// Adapter steps

function substituteLastCallId(value, lastCallId) {
  if (Array.isArray(value)) return value.map((item) => substituteLastCallId(item, lastCallId));

  if (value && typeof value === 'object') {
    if (value.$ref === 'lastCallId' && Object.keys(value).length === 1) return lastCallId;

    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, substituteLastCallId(v, lastCallId)]));
  }

  return value;
}

async function performStep(step) {
  switch (step.op) {
    case 'process_messages':
      session.processor.processMessages(step.messages ?? []);

      return;
    case 'user_input':
    case 'user_gesture':
    case 'programmatic_invoke': {
      assert.ok(session.surfaceEl && step.targetNode, 'Expected surfaceEl and targetNode');
      const host = findByComponentId(session.surfaceEl, step.targetNode);
      assert.ok(host, `Expected host element for "${step.targetNode}"`);

      if (step.op === 'user_input') userInput(host, step.inputValue);
      else if (step.op === 'user_gesture') userGesture(host);
      else {
        const action = host.context?.componentModel.properties.action;
        assert.ok(action && host.context, `Expected action on "${step.targetNode}"`);
        host.context.dataContext.resolveAction(action, { userActivation: Boolean(step.userActivation) });
      }

      return;
    }

    case 'unmount_surface':
      session.surfaceEl?.remove();

      return;
    default:
      assert.fail(`Unsupported adapter step op: ${String(step.op)}`);
  }
}

function assertIdentities(step) {
  for (const [paths, same] of [
    [step.expectSameViewIdentity, true],
    [step.expectNewViewIdentity, false],
  ]) {
    for (const path of paths ?? []) {
      const before = session.priorIdentities.get(path);
      const after = identityElement(session.surfaceEl, path);
      assert.ok(before && after, `Missing view identity for "${path}"`);

      if (same) assert.equal(after, before, `Expected view identity to be preserved for "${path}"`);
      else assert.notEqual(after, before, `Expected new view identity for "${path}"`);
    }
  }
}

function assertDisposed(ids) {
  for (const id of ids ?? []) {
    const node = session.priorNodes.get(id);
    assert.ok(node, `Expected prior node "${id}"`);
    assert.equal(node.disposed, true, `Expected node "${id}" to be disposed`);

    if (session.surfaceEl)
      assert.equal(findByComponentId(session.surfaceEl, id), undefined, `Expected node "${id}" DOM element to be unmounted`);
  }
}

function assertSurfaceRemoved() {
  assert.ok(session.surface, 'Expected prior surface for expectSurfaceRemoved');
  assert.equal(session.processor.model.getSurface(session.surface.id), undefined, 'surface removed from the model');
  assert.equal(Boolean(session.surface.isDisposed ?? session.surface.disposed), true, 'surface disposed');
  assert.ok(!session.surfaceEl?.isConnected || session.surfaceEl.children.length === 0, 'surface element emptied');
}

function assertThemeAbsent() {
  assert.deepEqual(session.surface.theme ?? {}, {}, 'surface theme');

  for (const el of session.surfaceEl.querySelectorAll('*')) {
    assert.equal(el.style.getPropertyValue('--a2ui-color-primary'), '', 'no theme color set inline');
    const inline = (el.getAttribute('style') ?? '').toLowerCase();
    assert.ok(!inline.includes('#ff00aa') && !inline.includes('255, 0, 170'), 'no theme color in inline styles');
  }
}

/** Expectations on the surface itself: view tree, data model, identities, disposal and removal. */
function verifySurface(step) {
  if (step.expectViewTree) assertViewTree(session.surfaceEl?.rootNode, step.expectViewTree, session.surfaceEl);

  if (step.expectDataModel && session.surface) assert.deepEqual(session.surface.dataModel.get('/'), step.expectDataModel, 'data model');
  assertIdentities(step);
  assertDisposed(step.expectDisposedNodes);

  if (step.expectSurfaceRemoved) assertSurfaceRemoved();

  if (step.expectThemeAbsent && session.surface && session.surfaceEl) assertThemeAbsent();

  if (step.expectActiveSubscriptions !== undefined && session.surface) {
    assert.equal(countSubscriptions(session.surface), step.expectActiveSubscriptions, 'active subscriptions');
  }
}

/** Expectations on what reached the agent: actions, errors and outbound envelopes. */
function verifyOutbound(step) {
  if (step.expectActions !== undefined) assert.deepEqual(session.recordedActions, step.expectActions, 'actions');

  if (step.expectErrors !== undefined) assertErrors(session.recordedErrors, step.expectErrors);
  validateOutbound(session.recordedOutbound);

  if (step.expectOutbound !== undefined) assertOutbound(session.recordedOutbound, step.expectOutbound);
}

function verifyStep(step) {
  verifySurface(step);
  verifyOutbound(step);
}

/** One adapter step: run it, settle, check every page-side expectation (A2UI's `runStep`). */
async function runStep(rawStep) {
  const step = rawStep.messages ? { ...rawStep, messages: substituteLastCallId(rawStep.messages, session.lastCallId) } : rawStep;
  session.recordedActions = [];
  session.recordedErrors = [];
  session.recordedOutbound.length = 0;
  session.priorIdentities = snapshotIdentities(session.surfaceEl);
  session.priorNodes = snapshotNodes(session.surfaceEl);

  if (step.op === 'process_messages' && !session.surfaceEl) {
    for (const message of step.messages ?? []) {
      session.processor.processMessages([message]);

      if ('createSurface' in message) ensureSurfaceMounted();
    }
  } else {
    await performStep(step);
  }

  if (session.surfaceEl && step.op !== 'unmount_surface') await settle(session.surfaceEl);
  verifyStep(step);
}

// ---------------------------------------------------------------------------------------------
// E2E scenarios (A2UI's e2e_scenarios.test.ts, renderer half: replay the agent's wire messages)

function attachModelForwarding() {
  session.surfaceEl = newSurfaceElement();
  const model = session.processor.model;
  model.onSurfaceCreated.subscribe((surface) => {
    session.surface = surface;
  });
  model.onAction.subscribe(recordAction);
  model.onError.subscribe((error) => {
    const surfaceId = typeof error.surfaceId === 'string' ? error.surfaceId : (session.surface?.id ?? '');
    session.recordedErrors.push({ code: String(error.code ?? ''), message: String(error.message ?? ''), surfaceId });
    session.recordedOutbound.push(errorEnvelope(error, surfaceId, session.protocolVersion));
  });
}

async function selectSurface(surfaceId) {
  const target = session.processor.model.getSurface(surfaceId);
  assert.ok(target, `Expected surface "${surfaceId}" to exist`);

  if (session.surface !== target || session.surfaceEl.surface !== target) {
    session.surface = target;
    session.surfaceEl.surface = target;
    await settle(session.surfaceEl);
  }
}

function assertScenarioNodeProps(node, expected) {
  const props = getValue(node.props);

  for (const key of ['label', 'disabled'])
    if (expected[key] !== undefined) assert.deepEqual(unwrap(props[key]), expected[key], `"${node.componentId}" ${key}`);

  const children = [
    isComponentNode(props.child) ? props.child : undefined,
    ...(Array.isArray(props.children) ? props.children : []),
  ].filter(isComponentNode);

  (expected.children ?? []).forEach((child, i) => assertScenarioNodeProps(children[i], child));
}

/** Replay a scenario's turns, checking each; resolves to the number of turns checked. */
async function runScenario(scenario) {
  session = createSession({ protocolVersion: scenario.protocolVersion });
  attachModelForwarding();

  for (const [turnIndex, turn] of scenario.turns.entries()) {
    const turnOutbound = [];
    const turnErrors = [];

    const collect = () => {
      turnOutbound.push(...session.recordedOutbound.map((item) => structuredClone(item)));
      turnErrors.push(...session.recordedErrors);
    };

    for (const part of turn.expectWire) {
      if (!part.a2ui) continue;

      try {
        await runStep({ op: 'process_messages', messages: part.a2ui });
      } catch (error) {
        if (!(error instanceof A2uiError)) throw error;
      }

      collect();
    }

    for (const [surfaceId, tree] of Object.entries(turn.expectViewTree ?? {})) {
      if (tree === null) {
        assert.equal(session.processor.model.getSurface(surfaceId), undefined, `turn ${turnIndex}: surface "${surfaceId}" removed`);
      } else {
        await selectSurface(surfaceId);
        assertViewTree(session.surfaceEl.rootNode, tree, session.surfaceEl);
        assertScenarioNodeProps(session.surfaceEl.rootNode, tree);
      }
    }

    for (const uiOp of turn.uiOps ?? []) {
      await selectSurface(uiOp.surfaceId);
      await runStep({ op: uiOp.op, targetNode: uiOp.targetNode, inputValue: uiOp.inputValue, userActivation: uiOp.userActivation });
      collect();
    }

    for (const [surfaceId, data] of Object.entries(turn.expectDataModel ?? {})) {
      const surface = session.processor.model.getSurface(surfaceId);
      assert.ok(surface, `Expected surface "${surfaceId}" for expectDataModel`);
      assert.deepEqual(surface.dataModel.get('/'), data, `turn ${turnIndex}: data model of "${surfaceId}"`);
    }

    if (turn.expectErrors) assertErrors(turnErrors, turn.expectErrors);

    if (turn.expectOutbound !== undefined) {
      validateOutbound(turnOutbound);
      assertOutbound(turnOutbound, turn.expectOutbound);
    }
  }

  return scenario.turns.length;
}

// ---------------------------------------------------------------------------------------------
// Markdown subset (A2UI's markdown_subset.yaml): one Text component per case

const MARKDOWN_PROBES = {
  emphasis: 'em',
  strong: 'strong',
  heading: 'h1, h2, h3, h4, h5, h6',
  list_item: 'li',
  code: 'code',
  image: 'img, picture, svg image',
  link: 'a, [href]',
};

const BLOCK_TAGS = new Set(['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'LI', 'BR']);

/** Rendered text with a space after every block, as innerText would separate them. */
function blockText(host) {
  const copy = host.cloneNode(true);

  for (const el of copy.querySelectorAll('*')) if (BLOCK_TAGS.has(el.tagName)) el.after(' ');

  return copy.textContent;
}

const MARKDOWN_TAGS = new Set(['P', 'EM', 'STRONG', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'LI', 'CODE', 'BR']);

async function renderMarkdown(markdown) {
  session = createSession();
  await runStep({
    op: 'process_messages',
    messages: [
      {
        version: '1.0',
        createSurface: {
          surfaceId: 'adapter_surface',
          catalogId: 'https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json',
          components: [{ id: 'root', component: 'Text', text: markdown }],
        },
      },
    ],
  });
  const host = findByComponentId(session.surfaceEl, 'root');
  assert.ok(host, 'Expected the Text component to render');

  const present = Object.fromEntries(
    Object.entries(MARKDOWN_PROBES).map(([kind, selector]) => [kind, Boolean(host.querySelector(selector))]),
  );

  // "html": any element Markdown would not produce (raw HTML from the payload turned into DOM).
  present.html = [...host.querySelectorAll('*')].some((el) => !MARKDOWN_TAGS.has(el.tagName));

  return { visibleText: collapse(blockText(host)), present };
}

// ---------------------------------------------------------------------------------------------
// Page API, driven by e2e/a2ui-conformance.spec.js

window.conformance = {
  BASIC_CATALOG_PATH,
  deepEqual,
  reset,
  /** Start an adapter or accessibility case. */
  start(caseSpec) {
    reset();
    session = createSession(caseSpec);
  },
  runStep,
  /** An accessibility step: process the messages, mount, settle. */
  async processAccessibilityMessages(messages) {
    session.processor.processMessages(messages);
    ensureSurfaceMounted();
    await settle(session.surfaceEl);
  },
  runScenario(scenario) {
    reset();

    return runScenario(scenario);
  },
  async renderMarkdown(markdown) {
    reset();

    return renderMarkdown(markdown);
  },
  /** An ARIA attribute a component carries on its host or its own rendering (not nested components). */
  ownAttribute(componentId, attribute) {
    const host = session?.surfaceEl ? findByComponentId(session.surfaceEl, componentId) : undefined;

    return host ? (ownAttribute(host, attribute) ?? null) : null;
  },
};
