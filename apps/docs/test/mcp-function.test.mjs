import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MCP_HOSTS, MCP_RATE_LIMIT, createMcpEndpoint, onRequest, visitorKey } from '../functions/mcp.js';

// The public MCP endpoint (functions/mcp.js), called the way Cloudflare Pages calls it.

const MCP_URL = 'https://focsd.dev/mcp';

/**
 * A request as Cloudflare delivers it, with the Host header the URL implies.
 * @param {string} url
 * @param {RequestInit & { headers?: Record<string, string> }} [init]
 */
const request = (url, init = {}) => new Request(url, { ...init, headers: { host: new URL(url).host, ...init.headers } });

/**
 * A JSON-RPC POST to /mcp.
 * @param {unknown} payload
 * @param {{ url?: string, headers?: Record<string, string> }} [options]
 */
const post = (payload, { url = MCP_URL, headers = {} } = {}) =>
  request(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      'cf-connecting-ip': '203.0.113.7',
      ...headers,
    },
    body: JSON.stringify(payload),
  });

const initialize = {
  jsonrpc: '2.0',
  id: 1,
  method: 'initialize',
  params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' } },
};

/**
 * The JSON-RPC message in a JSON or single-event SSE body.
 * @param {Response} response
 */
async function message(response) {
  const text = await response.text();

  const data = text.startsWith('{')
    ? text
    : text
        .split('\n')
        .find((line) => line.startsWith('data: '))
        ?.slice(6);

  return JSON.parse(data ?? 'null');
}

test('_routes.json runs the function for /mcp only, so static pages cost no function requests', () => {
  const routes = JSON.parse(readFileSync(new URL('../public/_routes.json', import.meta.url), 'utf8'));

  assert.deepEqual(routes, { version: 1, include: ['/mcp'], exclude: [] });
});

test('initialize answers 200 on focsd.dev, with no login asked for', async () => {
  const response = await onRequest({ request: post(initialize) });

  assert.equal(response.status, 200);
  assert.equal(response.headers.get('www-authenticate'), null);
  assert.equal((await message(response)).result.serverInfo.name, 'focsd');
});

test('tools/list lists read-only tools, each with a title', async () => {
  const response = await onRequest({ request: post({ jsonrpc: '2.0', id: 2, method: 'tools/list' }) });
  const { tools } = (await message(response)).result;

  assert.ok(tools.length > 0);

  for (const tool of tools) {
    assert.ok(tool.title, `${tool.name} has a title`);
    assert.equal(tool.annotations?.readOnlyHint, true, `${tool.name} is read-only`);
    assert.ok(tool.name.length <= 64, `${tool.name} is 64 characters or fewer`);
  }
});

test('*.pages.dev, which the WAF rule does not cover, is refused', async () => {
  for (const url of ['https://focsd.pages.dev/mcp', 'https://abc123.focsd.pages.dev/mcp']) {
    const response = await onRequest({ request: post(initialize, { url }) });

    assert.equal(response.status, 403, url);
  }
});

test('loopback is served, for wrangler pages dev', async () => {
  const response = await onRequest({ request: post(initialize, { url: 'http://127.0.0.1:8788/mcp' }) });

  assert.equal(response.status, 200);
  assert.ok(MCP_HOSTS.includes('focsd.dev'));
});

test('GET and DELETE answer 405 (the server keeps no session)', async () => {
  for (const method of ['GET', 'DELETE']) {
    const response = await onRequest({ request: request(MCP_URL, { method }) });

    assert.equal(response.status, 405, method);
  }
});

test('any browser origin may call it, and preflight is answered', async () => {
  const response = await onRequest({
    request: request(MCP_URL, {
      method: 'OPTIONS',
      headers: { origin: 'https://example.com', 'access-control-request-method': 'POST' },
    }),
  });

  assert.equal(response.status, 204);
  assert.equal(response.headers.get('access-control-allow-origin'), '*');

  const cross = await onRequest({ request: post(initialize, { headers: { origin: 'https://example.com' } }) });

  assert.equal(cross.status, 200);
});

test('a body over 64 KB answers 413 before it is parsed', async () => {
  const big = request(MCP_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.8' },
    body: 'x'.repeat(70_000),
  });

  assert.equal((await onRequest({ request: big })).status, 413);
});

test('each visitor IP gets its own rate limit; past the burst it answers 429 with Retry-After', async () => {
  const endpoint = createMcpEndpoint({ onerror: () => {} });
  const from = (ip) => post({ jsonrpc: '2.0', id: 3, method: 'tools/list' }, { headers: { 'cf-connecting-ip': ip } });
  const statuses = [];

  for (let i = 0; i <= MCP_RATE_LIMIT.burst; i += 1) statuses.push((await endpoint(from('198.51.100.1'))).status);

  assert.deepEqual(
    statuses.slice(0, MCP_RATE_LIMIT.burst),
    Array.from({ length: MCP_RATE_LIMIT.burst }, () => 200),
  );
  const limited = await endpoint(from('198.51.100.1'));

  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers.get('retry-after')) > 0);
  assert.equal((await endpoint(from('198.51.100.2'))).status, 200, 'another visitor is not affected');
});

test('the rate-limit key is the IP Cloudflare saw, not a header the client can forge', () => {
  const forged = request(MCP_URL, { headers: { 'cf-connecting-ip': '192.0.2.1', 'x-forwarded-for': '10.0.0.1' } });

  assert.equal(visitorKey(forged), '192.0.2.1');
  assert.equal(visitorKey(new Request(MCP_URL)), 'shared');
});
