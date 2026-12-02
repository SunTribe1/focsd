#!/usr/bin/env node
/**
 * Checks a deployed Focsd MCP endpoint the way Claude and other clients use it:
 *   node scripts/mcp-smoke.mjs https://focsd.dev/mcp
 * Exits 1 with the failed checks listed. Makes six requests, well under the WAF rule's limit.
 */

const ACCEPT = 'application/json, text/event-stream';
const RETRIES = 6;
const RETRY_MS = 10_000;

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

/**
 * @param {string} url
 * @param {unknown} payload
 */
const rpc = (url, payload) =>
  fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', accept: ACCEPT }, body: JSON.stringify(payload) });

const initialize = {
  jsonrpc: '2.0',
  id: 1,
  method: 'initialize',
  params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'focsd-smoke', version: '1' } },
};

/**
 * Each check returns an error message, or undefined when it passes.
 * @param {string} url
 * @returns {Array<[string, () => Promise<string | undefined>]>}
 */
const checks = (url) => [
  [
    'initialize answers 200 with server "focsd" and asks for no login',
    async () => {
      const response = await rpc(url, initialize);

      if (response.status !== 200) return `status ${response.status}`;

      if (response.headers.has('www-authenticate')) return 'sent WWW-Authenticate, so clients would start a sign-in';

      const name = (await message(response))?.result?.serverInfo?.name;

      return name === 'focsd' ? undefined : `server name ${name}`;
    },
  ],
  [
    'tools/list lists read-only tools with titles',
    async () => {
      const tools = (await message(await rpc(url, { jsonrpc: '2.0', id: 2, method: 'tools/list' })))?.result?.tools ?? [];
      const bad = tools.filter((tool) => !tool.title || tool.annotations?.readOnlyHint !== true);

      if (tools.length === 0) return 'no tools';

      return bad.length ? `missing title or readOnlyHint: ${bad.map((tool) => tool.name).join(', ')}` : undefined;
    },
  ],
  [
    'search_components finds the button',
    async () => {
      const call = { name: 'search_components', arguments: { query: 'button' } };
      const result = (await message(await rpc(url, { jsonrpc: '2.0', id: 3, method: 'tools/call', params: call })))?.result;

      return result?.content?.[0]?.text?.includes('focsd-button') ? undefined : 'focsd-button not in the result';
    },
  ],
  [
    'GET answers 405',
    async () => {
      const { status } = await fetch(url, { headers: { accept: ACCEPT } });

      return status === 405 ? undefined : `status ${status}`;
    },
  ],
  [
    'no OAuth metadata is served (the server needs no sign-in)',
    async () => {
      const { status } = await fetch(new URL('/.well-known/oauth-protected-resource', url));

      return status === 404 ? undefined : `status ${status}`;
    },
  ],
];

/**
 * Runs every check, retrying while a fresh deployment propagates.
 * @param {string} url
 */
async function run(url) {
  for (let attempt = 1; ; attempt += 1) {
    const failures = [];

    for (const [name, check] of checks(url)) {
      const error = await check().catch((caught) => caught.message);

      if (error) failures.push(`${name}: ${error}`);
    }

    if (failures.length === 0 || attempt === RETRIES) return failures;
    console.warn(`Attempt ${attempt} failed (${failures.length} checks); retrying in ${RETRY_MS / 1000} s.`);
    await new Promise((resolve) => setTimeout(resolve, RETRY_MS));
  }
}

const url = process.argv[2];

if (!url) {
  console.error('Usage: node scripts/mcp-smoke.mjs <url of /mcp>');
  process.exit(2);
}

const failures = await run(url);

if (failures.length) {
  console.error(`MCP smoke test failed for ${url}:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}

process.stdout.write(`MCP smoke test passed for ${url}.\n`);
