/**
 * The gallery's search, category filter and sort. Cards are never re-rendered: filtering toggles
 * `hidden`, and the A–Z sort moves the same card nodes into one flat list (and back), so DOM order
 * matches visual order for keyboard and screen reader users. State lives in the URL query.
 */

type Field = HTMLElement & { value: string };

interface FilterState {
  q: string;
  cat: string;
  sort: 'category' | 'az';
}

const DEFAULTS: FilterState = { q: '', cat: '', sort: 'category' };
const ANNOUNCE_DELAY = 500;

/** Pause after the last key before filtering: short enough to feel instant, long enough to skip work. */
const TYPING_DELAY = 80;

function readState(search: string): FilterState {
  const params = new URLSearchParams(search);

  return {
    q: (params.get('q') ?? '').slice(0, 100),
    cat: (params.get('cat') ?? '').replaceAll(/[^a-z-]/g, ''),
    sort: params.get('sort') === 'az' ? 'az' : 'category',
  };
}

/** The current URL with the state in its query (defaults left out), keeping other params and the hash. */
function urlFor(state: FilterState, location: Location): string {
  const params = new URLSearchParams(location.search);

  for (const key of ['q', 'cat', 'sort'] as const) {
    const value = state[key].trim();

    if (value && value !== DEFAULTS[key]) params.set(key, value);
    else params.delete(key);
  }

  const query = params.toString();

  return `${location.pathname}${query ? `?${query}` : ''}${location.hash}`;
}

/** Every word of the query appears in the card's text. */
const matches = (text: string, q: string) =>
  q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => text.includes(word));

/** The search, category and sort fields inside `root`. */
const fieldsIn = (root: HTMLElement) => ({
  search: root.querySelector<Field>('[data-gp-search]'),
  category: root.querySelector<Field>('[data-gp-category]'),
  sort: root.querySelector<Field>('[data-gp-sort]'),
});

/** Write a container's visible-card count into its `.gp-count`. */
function setCount(container: HTMLElement, visible: number) {
  const count = container.querySelector('.gp-count');

  if (count) count.textContent = String(visible);
}

/** Hide the cards the state filters out; returns how many stay visible. */
function showMatches(cards: HTMLElement[], state: FilterState): number {
  let visible = 0;

  for (const card of cards) {
    const shown = matches(card.dataset.gpSearch ?? '', state.q) && (!state.cat || card.dataset.gpCat === state.cat);

    // Only touch cards whose state changes: an unchanged write still invalidates style.
    if (card.hidden === shown) card.hidden = !shown;

    if (shown) visible += 1;
  }

  return visible;
}

/** Show the category sections or the flat A–Z list, hiding empty ones, and update their counts. */
function showGroups(root: HTMLElement, sort: FilterState['sort'], visible: number) {
  const flat = root.querySelector<HTMLElement>('[data-gp-az]');

  for (const section of root.querySelectorAll<HTMLElement>('[data-gp-section]')) {
    const count = section.querySelectorAll('[data-gp-card]:not([hidden])').length;
    section.hidden = sort === 'az' || count === 0;
    setCount(section, count);
  }

  if (flat) {
    flat.hidden = sort !== 'az' || visible === 0;
    setCount(flat, visible);
  }
}

/** Wire the search, category, sort and clear controls to `update`. */
function bindControls(root: HTMLElement, update: (patch: Partial<FilterState>) => void) {
  const { search, category, sort } = fieldsIn(root);

  // Typing is coalesced: one update after a short pause, in the next frame, instead of one per key.
  let typing = 0;
  search?.addEventListener('input', () => {
    clearTimeout(typing);
    typing = window.setTimeout(() => requestAnimationFrame(() => update({ q: search.value })), TYPING_DELAY);
  });
  category?.addEventListener('change', () => update({ cat: category.value }));
  sort?.addEventListener('change', () => update({ sort: sort.value === 'az' ? 'az' : 'category' }));

  root.querySelector('[data-gp-clear]')?.addEventListener('click', () => {
    if (search) search.value = '';

    if (category) category.value = '';
    update({ q: '', cat: '' });
    search?.focus();
  });
}

/** Once the form elements are defined, show the state in them. */
function syncFields(root: HTMLElement, state: FilterState) {
  const { search, category, sort } = fieldsIn(root);
  const tags = ['focsd-search-field', 'focsd-select'];
  Promise.all(tags.map((tag) => customElements.whenDefined(tag))).then(() => {
    if (search) search.value = state.q;

    if (category) category.value = state.cat;

    if (sort) sort.value = state.sort;
  });
}

export function initFilters(root: HTMLElement) {
  const status = root.querySelector<HTMLElement>('[data-gp-status]');
  const empty = root.querySelector<HTMLElement>('[data-gp-empty]');
  const flatList = root.querySelector<HTMLElement>('[data-gp-az] ul');
  const cards = [...root.querySelectorAll<HTMLElement>('[data-gp-card]')];
  const homes = new Map(cards.map((card) => [card, card.parentElement]));
  const alphabetical = cards.toSorted((a, b) => (a.dataset.gpName ?? '').localeCompare(b.dataset.gpName ?? ''));

  let state = readState(location.search);
  let sorted: FilterState['sort'] = 'category';
  let announceTimer = 0;

  const arrange = (next: FilterState['sort']) => {
    if (next === sorted || !flatList) return;
    sorted = next;

    if (next === 'az') flatList.append(...alphabetical);
    else for (const card of cards) homes.get(card)?.append(card);
  };

  const apply = (announce: boolean) => {
    arrange(state.sort);
    const visible = showMatches(cards, state);
    showGroups(root, state.sort, visible);

    if (empty) empty.hidden = visible > 0;
    history.replaceState(history.state, '', urlFor(state, location));

    if (!status) return;
    const text = visible === cards.length ? `${visible} components` : `${visible} of ${cards.length} components`;
    clearTimeout(announceTimer);

    // On load the count is shown at once; while typing it waits for a pause, so it is read once.
    if (announce) announceTimer = window.setTimeout(() => (status.textContent = text), ANNOUNCE_DELAY);
    else status.textContent = text;
  };

  bindControls(root, (patch) => {
    state = { ...state, ...patch };
    apply(true);
  });

  // A category in the URL that no card has is ignored rather than hiding everything.
  if (state.cat && !cards.some((card) => card.dataset.gpCat === state.cat)) state = { ...state, cat: '' };
  apply(false);
  syncFields(root, state);
}
