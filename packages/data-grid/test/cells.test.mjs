// @vitest-environment happy-dom
// Built-in cell displays: enum options with a tone, color or icon show as status chips; display: 'avatar'
// shows a name with an avatar. The plain value still drives sorting, search, CSV and row names.
import { afterEach, describe, expect, it } from 'vitest';

await import('../src/index.js');

afterEach(() => document.body.replaceChildren());

const COLUMNS = [
  { id: 'owner', header: 'Owner', display: 'avatar' },
  {
    id: 'status',
    header: 'Status',
    type: 'enum',
    options: [
      { value: 'paid', label: 'Paid', tone: 'positive', icon: 'check' },
      { value: 'draft', label: 'Draft' },
    ],
  },
  { id: 'region', header: 'Region', type: 'enum', options: [{ value: 'eu', label: 'Europe' }] },
];

async function grid() {
  const el = /** @type {any} */ (document.createElement('focsd-data-grid'));

  el.label = 'Invoices';
  el.columns = COLUMNS;
  el.rows = [
    { id: 1, owner: 'Amara Okafor', status: 'paid', region: 'eu' },
    { id: 2, owner: 'Lukas Brandt', status: 'draft', region: 'eu' },
  ];
  document.body.append(el);
  await el.updateComplete;

  return el;
}

describe('built-in cells', () => {
  it('shows enum values with a tone as status chips, with the option label as text', async () => {
    const el = await grid();
    const chips = [...el.shadowRoot.querySelectorAll('focsd-tag[part~="chip"]')];

    expect(chips.map((c) => c.textContent.trim())).toEqual(['Paid', 'Draft']);
    expect(chips[0].getAttribute('tone')).toBe('positive');
    expect(chips[0].getAttribute('icon')).toBe('check');
    expect(chips[1].getAttribute('tone')).toBe('neutral');
  });

  it('leaves an enum column without tones, colors or icons as plain text', async () => {
    const el = await grid();

    expect(el.shadowRoot.innerHTML).toMatch(/Europe/);
    expect([...el.shadowRoot.querySelectorAll('focsd-tag')].some((t) => t.textContent.includes('Europe'))).toBe(false);
  });

  it('shows names with a decorative avatar, and keeps the plain name for row labels', async () => {
    const el = await grid();
    const avatars = [...el.shadowRoot.querySelectorAll('[part~="person"] focsd-avatar')];

    expect(avatars.map((a) => a.getAttribute('name'))).toEqual(['Amara Okafor', 'Lukas Brandt']);
    expect(avatars.every((a) => a.hasAttribute('decorative'))).toBe(true);
    expect(el.rowName(el.rows[0])).toBe('Amara Okafor');
  });
});

describe('sparkline cells', () => {
  async function sparkGrid(trend) {
    const el = /** @type {any} */ (document.createElement('focsd-data-grid'));

    el.label = 'Revenue';
    el.locale = 'en-US';
    el.columns = [
      { id: 'name', header: 'Name' },
      { id: 'trend', header: 'Trend', display: 'sparkline', formatOptions: { style: 'currency', currency: 'USD' } },
    ];
    el.rows = [{ id: 1, name: 'North', trend }];
    document.body.append(el);
    await el.updateComplete;

    return el;
  }

  it('draws a decorative trend line and reads as the latest value', async () => {
    const el = await sparkGrid([4, 8, 2, 10]);
    const cell = el.shadowRoot.querySelector('[part~="sparkline"]');
    const svg = cell.querySelector('svg');

    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.querySelector('polyline').getAttribute('points').split(' ')).toHaveLength(4);
    expect(cell.textContent.trim()).toBe('$10.00');
  });

  it('puts the lowest point at the bottom and the highest at the top of the box', async () => {
    const el = await sparkGrid([0, 5, 10]);

    const ys = el.shadowRoot
      .querySelector('[part~="sparkline"] polyline')
      .getAttribute('points')
      .split(' ')
      .map((p) => Number(p.split(',')[1]));

    expect(ys).toEqual([15, 8, 1]);
  });

  it('shows the plain text when there are fewer than two numbers', async () => {
    const el = await sparkGrid([7]);

    expect(el.shadowRoot.querySelector('[part~="sparkline"]')).toBeNull();
  });
});
