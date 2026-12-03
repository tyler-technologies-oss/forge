import { createServer, IncomingMessage, Server as HttpServer, ServerResponse } from 'http';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createForgeServer } from './server.js';
import { isOriginAllowed } from './http-origin.js';

const MCP_PATH = '/mcp';
const MAX_BODY_BYTES = 4 * 1024 * 1024; // 4mb, matches SDK's own request size limit

const CORS_HEADERS = {
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Mcp-Method, Mcp-Name, Last-Event-ID',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id',
  Vary: 'Origin'
};

export interface HttpServerOptions {
  /** Browser origins allowed besides loopback ones, as parsed from `FORGE_MCP_ALLOWED_ORIGINS`. */
  allowedOrigins?: readonly string[];
}

function sendJsonRpcError(res: ServerResponse, status: number, message: string): void {
  res.writeHead(status, { 'Content-Type': 'application/json' }).end(
    JSON.stringify({
      jsonrpc: '2.0',
      error: { code: -32000, message },
      id: null
    })
  );
}

function readRequestBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let received = 0;
    const chunks: Buffer[] = [];

    req.on('data', chunk => {
      received += chunk.length;
      if (received > MAX_BODY_BYTES) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf-8');
      if (!raw) {
        resolve(undefined);
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON in request body'));
      }
    });

    req.on('error', reject);
  });
}

async function handleMcpRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
  let parsedBody: unknown;
  try {
    parsedBody = req.method === 'POST' ? await readRequestBody(req) : undefined;
  } catch (error) {
    sendJsonRpcError(res, 400, error instanceof Error ? error.message : 'Invalid request body');
    return;
  }

  // Stateless mode: no session ID is issued, so each request gets a fresh
  // Server/transport pair rather than being tied to a long-lived session.
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined
  });

  let server: Server | undefined;
  res.on('close', () => {
    transport.close();
    server?.close();
  });

  try {
    server = await createForgeServer();
    await server.connect(transport);
    await transport.handleRequest(req, res, parsedBody);
  } catch (error) {
    if (!res.headersSent) {
      sendJsonRpcError(res, 500, error instanceof Error ? error.message : 'Internal server error');
    }
  }
}

/**
 * The Streamable HTTP server for Forge MCP, not yet listening. `/healthz` answers any caller; every
 * other request from a browser `Origin` that isn't loopback or in `allowedOrigins` gets a 403.
 */
export function createHttpServer({ allowedOrigins = [] }: HttpServerOptions = {}): HttpServer {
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
      handleMcpRequest(req, res).catch(() => {
        if (!res.headersSent) {
          sendJsonRpcError(res, 500, 'Internal server error');
        }
      });
      return;
    }

    // Stateless mode has no server-initiated SSE stream or session to delete.
    sendJsonRpcError(res, 405, 'Method not allowed.');
  });
}
