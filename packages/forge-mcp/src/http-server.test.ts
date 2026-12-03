import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { AddressInfo } from 'net';
import { request } from 'http';
import { createHttpServer } from './http-server.js';

interface TestResponse {
  status: number;
  headers: Record<string, string | string[] | undefined>;
}

describe('createHttpServer', () => {
  const server = createHttpServer({ allowedOrigins: ['https://tylerforge.design'] });
  let port: number;

  // node:http rather than fetch, which won't send a custom Origin header.
  const send = (path: string, { method = 'GET', origin }: { method?: string; origin?: string } = {}): Promise<TestResponse> =>
    new Promise((resolve, reject) => {
      const req = request({ port, path, method, headers: origin ? { Origin: origin } : {} }, res => {
        res.resume();
        res.on('end', () => resolve({ status: res.statusCode ?? 0, headers: res.headers }));
      });
      req.on('error', reject);
      req.end();
    });

  beforeAll(async () => {
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
    ({ port } = server.address() as AddressInfo);
  });

  afterAll(async () => {
    await new Promise(resolve => server.close(resolve));
  });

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
