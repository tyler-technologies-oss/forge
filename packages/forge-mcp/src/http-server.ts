import { createServer, Server as HttpServer, ServerResponse } from 'http';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createForgeServer } from './server.js';
import { isOriginAllowed } from './http-origin.js';
import { getClientAddress, RateLimiter } from './http-rate-limit.js';

const MCP_PATH = '/mcp';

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

/**
 * The Streamable HTTP server for Forge MCP, not yet listening. `/healthz` answers any caller; every
 * other request from a browser `Origin` that isn't loopback or in `allowedOrigins` gets a 403.
 * MCP requests past `rateLimitPerMinute` from one client get a 429 with `Retry-After`.
 *
 * `/mcp` serves 2026-07-28 requests (per-request `_meta`, `server/discover`) and 2025-era requests
 * (`initialize`, served statelessly) from a fresh `createForgeServer()` per request.
 */
export function createHttpServer({ allowedOrigins = [], rateLimitPerMinute = 0, trustProxy = false }: HttpServerOptions = {}): HttpServer {
  const rateLimiter = rateLimitPerMinute > 0 ? new RateLimiter(rateLimitPerMinute) : null;
  const handleMcpRequest = toNodeHandler(createMcpHandler(createForgeServer, { onerror: logError }), { onerror: logError });

  return createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');

    if (url.pathname === '/healthz') {
      res.writeHead(200, { 'Content-Type': 'text/plain' }).end('ok');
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
