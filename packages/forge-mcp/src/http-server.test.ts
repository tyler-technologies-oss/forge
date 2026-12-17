import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { AddressInfo } from 'net';
import { request } from 'http';
import { createHttpServer, HttpServerOptions } from './http-server.js';

interface TestResponse {
  status: number;
  headers: Record<string, string | string[] | undefined>;
  body: string;
}

interface JsonRpcReply {
  result?: Record<string, unknown>;
  error?: { code: number };
}

interface SendOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
}

/** Starts the server on a free port for the suite and returns a request helper. */
const useServer = (options: HttpServerOptions): ((path: string, sendOptions?: SendOptions) => Promise<TestResponse>) => {
  const server = createHttpServer(options);
  let port: number;

  beforeAll(async () => {
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
    ({ port } = server.address() as AddressInfo);
  });

  afterAll(async () => {
    await new Promise(resolve => server.close(resolve));
  });

  // node:http rather than fetch, which won't send a custom Origin header.
  return (path, { method = 'GET', headers = {}, body }: SendOptions = {}) =>
    new Promise((resolve, reject) => {
      const req = request({ port, path, method, headers }, res => {
        let responseBody = '';
        res.setEncoding('utf-8');
        res.on('data', chunk => (responseBody += chunk));
        res.on('end', () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body: responseBody }));
      });
      req.on('error', reject);
      req.end(body);
    });
};

describe('createHttpServer', () => {
  const sendRequest = useServer({ allowedOrigins: ['https://tylerforge.design'] });
  const send = (path: string, { method, origin }: { method?: string; origin?: string } = {}): Promise<TestResponse> =>
    sendRequest(path, { method, headers: origin ? { Origin: origin } : {} });

  it('should reject a request from a foreign origin', async () => {
    const { status, headers } = await send('/mcp', { method: 'POST', origin: 'https://evil.example' });

    expect(status).toBe(403);
    expect(headers['access-control-allow-origin']).toBeUndefined();
  });

  it('should reject a preflight from a foreign origin', async () => {
    expect((await send('/mcp', { method: 'OPTIONS', origin: 'https://evil.example' })).status).toBe(403);
  });

  it('should echo an allowed loopback origin and vary on Origin', async () => {
    const { status, headers } = await send('/mcp', { origin: 'http://localhost:6274' });

    expect(status).toBe(405);
    expect(headers['access-control-allow-origin']).toBe('http://localhost:6274');
    expect(headers.vary).toBe('Origin');
  });

  it('should answer a preflight from a configured origin', async () => {
    const { status, headers } = await send('/mcp', { method: 'OPTIONS', origin: 'https://tylerforge.design' });

    expect(status).toBe(204);
    expect(headers['access-control-allow-origin']).toBe('https://tylerforge.design');
    expect(headers['access-control-allow-headers']).toContain('Mcp-Protocol-Version');
  });

  it('should not send an allowed origin when the request has none', async () => {
    const { status, headers } = await send('/mcp');

    expect(status).toBe(405);
    expect(headers['access-control-allow-origin']).toBeUndefined();
  });

  it('should answer the health check from any origin', async () => {
    expect((await send('/healthz', { origin: 'https://evil.example' })).status).toBe(200);
  });
});

describe('createHttpServer rate limiting', () => {
  const send = useServer({ rateLimitPerMinute: 2, trustProxy: true });
  // Invalid JSON gets a 400 before any MCP work, so only the limiter decides the status.
  const post = (client: string): Promise<TestResponse> =>
    send('/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'X-Forwarded-For': client },
      body: '{'
    });

  it('should reject a client past the limit with Retry-After', async () => {
    expect((await post('203.0.113.1')).status).toBe(400);
    expect((await post('203.0.113.1')).status).toBe(400);

    const { status, headers } = await post('203.0.113.1');

    expect(status).toBe(429);
    expect(Number(headers['retry-after'])).toBeGreaterThan(0);
  });

  it('should keep a separate budget for each client', async () => {
    expect((await post('203.0.113.2')).status).toBe(400);
  });

  it('should not limit the health check', async () => {
    for (let i = 0; i < 3; i++) {
      expect((await send('/healthz', { headers: { 'X-Forwarded-For': '203.0.113.1' } })).status).toBe(200);
    }
  });
});

describe('createHttpServer protocol eras', () => {
  const send = useServer({});
  const MODERN_META = {
    'io.modelcontextprotocol/protocolVersion': '2026-07-28',
    'io.modelcontextprotocol/clientCapabilities': {},
    'io.modelcontextprotocol/clientInfo': { name: 'test', version: '0' }
  };

  beforeAll(() => {
    // Instructions come from the docs site; keep the suite offline.
    vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
  });

  afterAll(() => {
    vi.unstubAllGlobals();
  });

  // A 2025-era response may arrive as an SSE event; a 2026-07-28 one is plain JSON.
  const parseBody = (body: string): JsonRpcReply => {
    const data = body.split('\n').find(line => line.startsWith('data: '));
    return JSON.parse(data ? data.slice('data: '.length) : body);
  };

  const postModern = async (method: string, params: Record<string, unknown> = {}, name?: string): Promise<JsonRpcReply> => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'Mcp-Protocol-Version': '2026-07-28',
      'Mcp-Method': method,
      ...(name ? { 'Mcp-Name': name } : {})
    };
    const { body } = await send('/mcp', {
      method: 'POST',
      headers,
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params: { ...params, _meta: MODERN_META } })
    });
    return parseBody(body);
  };

  const postLegacy = async (method: string, params: Record<string, unknown> = {}): Promise<JsonRpcReply> => {
    const headers = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'Mcp-Protocol-Version': '2025-11-25' };
    const { body } = await send('/mcp', { method: 'POST', headers, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) });
    return parseBody(body);
  };

  it('should advertise 2026-07-28 from server/discover with public cache hints', async () => {
    const { result } = await postModern('server/discover');

    expect(result?.supportedVersions).toEqual(['2026-07-28']);
    expect(result?.capabilities).toEqual({ tools: {}, resources: {}, prompts: {} });
    expect(result?.cacheScope).toBe('public');
    expect(result?.ttlMs).toBeGreaterThan(0);
  });

  it('should list tools on a 2026-07-28 request in a stable order with server info', async () => {
    const first = await postModern('tools/list');
    const second = await postModern('tools/list');
    const names = (result: Record<string, unknown> | undefined): string[] => (result?.tools as { name: string }[]).map(({ name }) => name);

    expect(names(first.result)[0]).toBe('plan_forge_ui');
    expect(names(second.result)).toEqual(names(first.result));
    expect(first.result?.cacheScope).toBe('public');
    expect(first.result?._meta).toMatchObject({ 'io.modelcontextprotocol/serverInfo': { name: '@tylertech/forge-mcp' } });
  });

  it('should run a tool on a 2026-07-28 request', async () => {
    const { result } = await postModern('tools/call', { name: 'get_forge_guidance', arguments: { topic: 'not-a-topic' } }, 'get_forge_guidance');

    expect(result?.resultType).toBe('complete');
    expect(result?.isError).toBe(true);
  });

  it('should answer an unknown resource with invalid params', async () => {
    const { error } = await postModern('resources/read', { uri: 'forge://not-a-resource' }, 'forge://not-a-resource');

    expect(error?.code).toBe(-32602);
  });

  it('should still serve a 2025-era initialize handshake', async () => {
    const { result } = await postLegacy('initialize', { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'test', version: '0' } });

    expect(result?.protocolVersion).toBe('2025-11-25');
    expect(result?.serverInfo).toMatchObject({ name: '@tylertech/forge-mcp' });
  });

  it('should list tools on a 2025-era request without cache hints', async () => {
    const { result } = await postLegacy('tools/list');

    expect((result?.tools as unknown[]).length).toBeGreaterThan(0);
    expect(result?.ttlMs).toBeUndefined();
  });
});
