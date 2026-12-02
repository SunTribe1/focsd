/**
 * The Focsd side of the conformance harness: finding the element that renders a component, and
 * acting on it as a user would. A2UI's own harness reaches for its stock elements' light-DOM
 * classes (`input.a2ui-option-input`, `button.a2ui-tab-button`); these find the Focsd control in
 * the adapter instead and drive it through the events the adapter listens to.
 */
import { assert } from './assert.js';

/** An element A2UI renders a component into (an adapter host). */
const isComponentElement = (el) => Boolean(el.node || el.context);

/** The adapter host rendering `componentId`, searching the surface's light DOM. */
export function findByComponentId(container, componentId) {
  for (const el of container.querySelectorAll('*')) {
    if (el.context?.componentModel?.id === componentId) return el;
  }

  return undefined;
}

/** The adapter host rendering exactly this resolved node (same id and data path). */
export function findForNode(container, node) {
  for (const el of container.querySelectorAll('*')) {
    if (el.node === node) return el;

    if (el.node === undefined && el.context?.componentModel?.id === node.componentId && el.context?.dataContext?.path === node.dataPath) {
      return el;
    }
  }

  return undefined;
}

/**
 * Everything a component renders itself: its light DOM and the shadow roots of the Focsd elements
 * in it, without descending into nested components.
 */
function* ownElements(host) {
  const stack = [...host.children].reverse();

  while (stack.length) {
    const el = stack.pop();

    if (isComponentElement(el)) continue;
    yield el;
    stack.push(...[...el.children].reverse());

    if (el.shadowRoot) stack.push(...[...el.shadowRoot.children].reverse());
  }
}

/** Text a component shows, including text inside Focsd shadow roots (hints, messages). */
export function deepText(host) {
  const parts = [host.textContent ?? ''];

  for (const el of ownElements(host)) if (el.shadowRoot) parts.push(el.shadowRoot.textContent ?? '');

  return parts.join(' ');
}

/** The `src` of the first image, video or audio element a component renders. */
export function mediaSource(host) {
  for (const el of ownElements(host)) if (el.matches('img, video, audio')) return el.getAttribute('src');

  return undefined;
}

/** The value of `attribute` on the host or on its own (non-nested) rendering, as A2UI's harness reads it. */
export function ownAttribute(host, attribute) {
  const own = host.getAttribute(attribute);

  if (own) return own;

  for (const el of ownElements(host)) {
    const value = el.getAttribute(attribute);

    if (value) return value;
  }

  return undefined;
}

const fire = (el, type) => el.dispatchEvent(new Event(type, { bubbles: true, composed: true }));

/** A2UI's ISO value as the local value a Focsd date, time or date-time field holds. */
function toFocsdDateTime(value, tag) {
  const [day = '', time = ''] = value.includes('T') ? value.split('T') : /^\d{1,2}:/.test(value) ? ['', value] : [value, ''];

  if (tag === 'focsd-date-field') return day.slice(0, 10);

  if (tag === 'focsd-time-field') return time.slice(0, 5);

  return `${day.slice(0, 10)}T${time.slice(0, 5) || '00:00'}`;
}

/** Find a Focsd control inside an adapter, or fail naming what was expected. */
function control(host, selector, what) {
  const el = host.querySelector(selector);
  assert.ok(el, `Expected ${what} inside ${host.localName}`);

  return el;
}

function checkBoxInput(host, inputValue) {
  const box = control(host, 'focsd-checkbox', 'focsd-checkbox');
  box.checked = Boolean(inputValue);
  fire(box, 'change');
}

function choicePickerInput(host, inputValue) {
  const values = (Array.isArray(inputValue) ? inputValue : [inputValue]).map(String);
  const group = control(host, 'focsd-radio-group, focsd-checkbox-group, focsd-toggle-group', 'a Focsd choice group');

  if (group.localName !== 'focsd-checkbox-group') {
    group.value = group.localName === 'focsd-toggle-group' ? values.join(',') : (values[0] ?? '');
    fire(group, 'change');

    return;
  }

  for (const box of group.querySelectorAll('focsd-checkbox')) {
    const shouldCheck = values.includes(box.value);

    if (box.checked === shouldCheck) continue;
    box.checked = shouldCheck;
    fire(box, 'change');
  }
}

function tabsInput(host, inputValue) {
  const index = Number(inputValue ?? 0);
  const tab = host.querySelectorAll('focsd-tab')[index];
  assert.ok(tab, `Expected focsd-tab ${index} inside ${host.localName}`);
  tab.click();
}

function sliderInput(host, inputValue) {
  const slider = control(host, 'focsd-slider', 'focsd-slider');
  slider.value = Number(inputValue ?? 0);
  fire(slider, 'input');
}

function dateTimeInput(host, inputValue) {
  const field = control(host, 'focsd-date-time-picker, focsd-time-field, focsd-date-field', 'a Focsd date or time field');
  field.value = toFocsdDateTime(String(inputValue ?? ''), field.localName);
  fire(field, 'change');
}

function textInput(host, inputValue) {
  const field = control(host, 'focsd-text-field, focsd-textarea, focsd-number-field, focsd-password-field', 'a Focsd text control');
  field.value = String(inputValue ?? '');
  fire(field, 'input');
}

const USER_INPUT = {
  'focsd-a2ui-check-box': checkBoxInput,
  'focsd-a2ui-choice-picker': choicePickerInput,
  'focsd-a2ui-tabs': tabsInput,
  'focsd-a2ui-slider': sliderInput,
  'focsd-a2ui-date-time-input': dateTimeInput,
};

/** One user edit of a component's value (A2UI's `user_input` step). */
export function userInput(host, inputValue) {
  (USER_INPUT[host.localName] ?? textInput)(host, inputValue);
}

/** A click on a component's control (A2UI's `user_gesture` step), with `window.open` stubbed. */
export function userGesture(host) {
  const target = host.querySelector('focsd-button') ?? host;
  const open = window.open;
  window.open = () => null;

  try {
    target.click();
  } finally {
    window.open = open;
  }
}

/** Tag every component host with its id, so the Node side can find it by locator. */
export function markComponentHosts(container) {
  for (const el of container.querySelectorAll('*')) {
    const id = el.context?.componentModel?.id;

    if (id) el.dataset.a2uiId = id;
  }
}
