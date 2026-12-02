/**
 * The public Focsd MCP server at https://focsd.dev/mcp, as a Cloudflare Pages Function.
 *
 * Only /mcp runs this function (public/_routes.json), so the static site never counts toward the free
 * plan's daily function requests. Abuse protection is layered:
 * 1. A Cloudflare WAF rate-limiting rule on /mcp (dashboard), which blocks floods before the function
 *    runs, so they cost no quota.
 * 2. The handler's own token bucket per visitor IP (`CF-Connecting-IP`, set by Cloudflare, which
 *    the client cannot change). It holds per isolate, so it is a second line, not the first.
 * 3. The handler's size caps: 64 KB request body, 10 s body read, 64 KB tool result.
 *
 * Only focsd.dev (and loopback, for `wrangler pages dev`) is served. The WAF rule covers the custom
 * domain only, so *.pages.dev, including preview deployments, answers 403 instead of serving MCP.
 */
import { createHttpHandler } from '@focsd-dev/mcp/http';

/** Host names this function serves. */
export const MCP_HOSTS = ['focsd.dev', 'localhost', '127.0.0.1'];

/** Requests a visitor may make per minute (sustained) and at once (burst), per isolate. */
export const MCP_RATE_LIMIT = { perMinute: 30, burst: 10 };

/**
 * The rate-limit key for a request: the visitor's IP as Cloudflare saw it.
 * @param {Request} request
 */
export const visitorKey = (request) => request.headers.get('cf-connecting-ip') ?? 'shared';

/**
 * The /mcp handler. Exported for tests, which pass their own clock-free options.
 * @param {Parameters<typeof createHttpHandler>[0]} [overrides]
 */
export function createMcpEndpoint(overrides = {}) {
  return createHttpHandler({
    clientKey: visitorKey,
    rateLimit: MCP_RATE_LIMIT,
    allowedHosts: MCP_HOSTS,
    // Public, read-only docs data with no cookies or credentials, so any browser origin may call it.
    cors: { origin: '*' },
    // Refusals and errors go to the Pages function log (`wrangler pages deployment tail`).
    onerror: (error) => console.warn(`focsd mcp: ${error.message}`),
    ...overrides,
  });
}

// Module scope: the component catalog is parsed once per isolate, not on every request.
const handler = createMcpEndpoint();

/** @param {{ request: Request }} context */
export const onRequest = ({ request }) => handler(request);
