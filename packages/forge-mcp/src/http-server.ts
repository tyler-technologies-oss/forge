import { createHash } from 'crypto';
import { createServer, IncomingMessage, Server as HttpServer, ServerResponse } from 'http';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createForgeServer } from './server.js';
import { isOriginAllowed } from './http-origin.js';
import { getClientAddress, RateLimiter } from './http-rate-limit.js';
import { buildServerCard, SERVER_CARD_MEDIA_TYPE, SERVER_CARD_PATH_SUFFIX } from './server-card.js';

const MCP_PATH = '/mcp';
const SERVER_CARD_PATH = `${MCP_PATH}${SERVER_CARD_PATH_SUFFIX}`;

// Server Cards are public, read-only metadata, so any origin may read them (SEP-2127 discovery).
const SERVER_CARD_CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET',
  'Access-Control-Allow-Headers': 'Content-Type, If-None-Match',
  'Access-Control-Expose-Headers': 'ETag'
};
const SERVER_CARD_CACHE_CONTROL = 'public, max-age=3600';

const CORS_HEADERS = {
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization, Mcp-Protocol-Version, Mcp-Method, Mcp-Name',
  'Access-Control-Expose-Headers': 'Retry-After',
  Vary: 'Origin'
};

export interface HttpServerOptions {
  /** Browser origins allowed besides loopback ones, as parsed from `FORGE_MCP_ALLOWED_ORIGINS`. */
  allowedOrigins?: readonly string[];
  /** MCP requests allowed per client per minute; 0 or unset turns rate limiting off. */
  rateLimitPerMinute?: number;
  /** Read the client address from `X-Forwarded-For`, as set by a proxy such as the Heroku router. */
  trustProxy?: boolean;
  /** The public MCP endpoint URL the Server Card advertises, from `FORGE_MCP_PUBLIC_URL`. Defaults to the request's host. */
  publicUrl?: string;
}

function sendJsonRpcError(res: ServerResponse, status: number, message: string, headers: Record<string, string> = {}): void {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers }).end(
    JSON.stringify({
      jsonrpc: '2.0',
      error: { code: -32000, message },
      id: null
    })
  );
}

const logError = (error: Error): void => {
  console.error(`Forge MCP: ${error.message}`);
};

/** The MCP endpoint URL as the client reached it, behind a proxy such as the Heroku router when `trustProxy` is set. */
function requestMcpUrl(req: IncomingMessage, trustProxy: boolean): string {
  const forwardedProto = trustProxy
    ? String(req.headers['x-forwarded-proto'] ?? '')
        .split(',')[0]
        .trim()
    : '';
  return `${forwardedProto || 'http'}://${req.headers.host ?? 'localhost'}${MCP_PATH}`;
}

/** Answers `GET /mcp/server-card` with an ETag, and a 304 when the client already has this version. */
function sendServerCard(req: IncomingMessage, res: ServerResponse, mcpUrl: string): void {
  const body = JSON.stringify(buildServerCard(mcpUrl));
  const etag = `"${createHash('sha256').update(body).digest('base64url')}"`;
  const headers = { ...SERVER_CARD_CORS_HEADERS, 'Cache-Control': SERVER_CARD_CACHE_CONTROL, ETag: etag };
  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304, headers).end();
    return;
  }
  res.writeHead(200, { ...headers, 'Content-Type': SERVER_CARD_MEDIA_TYPE }).end(body);
}

/**
 * The Streamable HTTP server for Forge MCP, not yet listening. `/healthz` and the Server Card at
 * `/mcp/server-card` answer any caller; every other request from a browser `Origin` that isn't loopback
 * or in `allowedOrigins` gets a 403.
 * MCP requests past `rateLimitPerMinute` from one client get a 429 with `Retry-After`.
 *
 * `/mcp` serves 2026-07-28 requests (per-request `_meta`, `server/discover`) and 2025-era requests
 * (`initialize`, served statelessly) from a fresh `createForgeServer()` per request.
 */
export function createHttpServer({ allowedOrigins = [], rateLimitPerMinute = 0, trustProxy = false, publicUrl }: HttpServerOptions = {}): HttpServer {
  const rateLimiter = rateLimitPerMinute > 0 ? new RateLimiter(rateLimitPerMinute) : null;
  const handleMcpRequest = toNodeHandler(createMcpHandler(createForgeServer, { onerror: logError }), { onerror: logError });

  return createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');

    if (url.pathname === '/healthz') {
      res.writeHead(200, { 'Content-Type': 'text/plain' }).end('ok');
      return;
    }

    if (url.pathname === SERVER_CARD_PATH) {
      if (req.method === 'OPTIONS') {
        res.writeHead(204, SERVER_CARD_CORS_HEADERS).end();
        return;
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        sendJsonRpcError(res, 405, 'Method not allowed.', { Allow: 'GET' });
        return;
      }
      const decision = rateLimiter?.check(getClientAddress(req, trustProxy));
      if (decision && !decision.allowed) {
        sendJsonRpcError(res, 429, `Too many requests. Retry in ${decision.retryAfterSeconds}s.`, { 'Retry-After': String(decision.retryAfterSeconds) });
        return;
      }
      sendServerCard(req, res, publicUrl ?? requestMcpUrl(req, trustProxy));
      return;
    }

    const { origin } = req.headers;
    if (!isOriginAllowed(origin, allowedOrigins)) {
      sendJsonRpcError(res, 403, 'Origin not allowed.');
      return;
    }

    Object.entries(CORS_HEADERS).forEach(([key, value]) => {
      res.setHeader(key, value);
    });
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
    }

    if (req.method === 'OPTIONS') {
      res.writeHead(204).end();
      return;
    }

    if (url.pathname !== MCP_PATH) {
      res.writeHead(404).end('Not found');
      return;
    }

    if (req.method === 'POST') {
      const decision = rateLimiter?.check(getClientAddress(req, trustProxy));
      if (decision && !decision.allowed) {
        const { retryAfterSeconds } = decision;
        sendJsonRpcError(res, 429, `Too many requests. Retry in ${retryAfterSeconds}s.`, { 'Retry-After': String(retryAfterSeconds) });
        return;
      }
    }

    // The SDK answers GET and DELETE with 405: stateless serving has no session or standalone stream.
    handleMcpRequest(req, res).catch(error => {
      logError(error instanceof Error ? error : new Error(String(error)));
      if (!res.headersSent) {
        sendJsonRpcError(res, 500, 'Internal server error');
      }
    });
  });
}
