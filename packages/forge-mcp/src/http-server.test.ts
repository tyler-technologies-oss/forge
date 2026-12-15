import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { AddressInfo } from 'net';
import { request } from 'http';
import { createHttpServer, HttpServerOptions } from './http-server.js';

interface TestResponse {
  status: number;
  headers: Record<string, string | string[] | undefined>;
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
        res.resume();
        res.on('end', () => resolve({ status: res.statusCode ?? 0, headers: res.headers }));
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
  const post = (client: string): Promise<TestResponse> => send('/mcp', { method: 'POST', headers: { 'X-Forwarded-For': client }, body: '{' });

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
