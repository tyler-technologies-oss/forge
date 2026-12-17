import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { AddressInfo } from 'net';
import { request } from 'http';
import { createHash } from 'crypto';
import { createHttpServer, HttpServerOptions } from './http-server.js';
import { _resetGuidanceCacheForTests, getGuidanceUrl } from './services/guidance-service.js';
import { _resetSkillsForTests } from './services/skills-service.js';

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

type Send = (path: string, sendOptions?: SendOptions) => Promise<TestResponse>;

// A 2025-era response may arrive as an SSE event; a 2026-07-28 one is plain JSON.
const parseBody = (body: string): JsonRpcReply => {
  const data = body.split('\n').find(line => line.startsWith('data: '));
  return JSON.parse(data ? data.slice('data: '.length) : body);
};

/** Posts a 2026-07-28 request: the standard headers, plus `_meta` with the protocol version and client capabilities. */
const postModernRequest = async (
  send: Send,
  method: string,
  params: Record<string, unknown> = {},
  { name, clientCapabilities = {} }: { name?: string; clientCapabilities?: Record<string, unknown> } = {}
): Promise<JsonRpcReply> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
    'Mcp-Protocol-Version': '2026-07-28',
    'Mcp-Method': method,
    ...(name ? { 'Mcp-Name': name } : {})
  };
  const _meta = {
    'io.modelcontextprotocol/protocolVersion': '2026-07-28',
    'io.modelcontextprotocol/clientCapabilities': clientCapabilities,
    'io.modelcontextprotocol/clientInfo': { name: 'test', version: '0' }
  };
  const { body } = await send('/mcp', { method: 'POST', headers, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params: { ...params, _meta } }) });
  return parseBody(body);
};

const postLegacyRequest = async (send: Send, method: string, params: Record<string, unknown> = {}): Promise<JsonRpcReply> => {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'Mcp-Protocol-Version': '2025-11-25' };
  const { body } = await send('/mcp', { method: 'POST', headers, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) });
  return parseBody(body);
};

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
  beforeAll(() => {
    // Instructions come from the docs site; keep the suite offline.
    vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
  });

  afterAll(() => {
    vi.unstubAllGlobals();
  });

  const postModern = (method: string, params: Record<string, unknown> = {}, name?: string): Promise<JsonRpcReply> =>
    postModernRequest(send, method, params, { name });
  const postLegacy = (method: string, params: Record<string, unknown> = {}): Promise<JsonRpcReply> => postLegacyRequest(send, method, params);

  it('should advertise 2026-07-28 from server/discover with public cache hints', async () => {
    const { result } = await postModern('server/discover');

    expect(result?.supportedVersions).toEqual(['2026-07-28']);
    expect(result?.capabilities).toMatchObject({ tools: {}, resources: {}, prompts: {} });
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

  it('should advertise MCP Apps and serve the preview view with its CSP', async () => {
    const { result: discover } = await postModern('server/discover');
    const { result } = await postModern('resources/read', { uri: 'ui://forge/preview.html' }, 'ui://forge/preview.html');
    const [view] = result?.contents as { mimeType: string; text: string; _meta: { ui: { csp: { resourceDomains: string[] } } } }[];

    expect(discover?.capabilities).toMatchObject({ extensions: { 'io.modelcontextprotocol/ui': {} } });
    expect(view.mimeType).toBe('text/html;profile=mcp-app');
    expect(view.text).toContain('ui/initialize');
    expect(view._meta.ui.csp.resourceDomains).toContain('https://forge.tylerdev.io');
  });

  it('should serve components, framework guides and design tokens through templates with completion', async () => {
    const { result: templates } = await postModern('resources/templates/list');
    const { result: completion } = await postModern('completion/complete', {
      ref: { type: 'ref/resource', uri: 'forge://component/{tag}' },
      argument: { name: 'tag', value: 'forge-butt' }
    });

    expect((templates?.resourceTemplates as { uriTemplate: string }[]).map(({ uriTemplate }) => uriTemplate)).toEqual(
      expect.arrayContaining(['forge://component/{tag}', 'forge://framework/{name}', 'forge://design-tokens/{category}'])
    );
    expect((completion?.completion as { values: string[] }).values).toContain('forge-button');
  });

  it('should answer an unknown component with invalid params', async () => {
    const { error } = await postModern('resources/read', { uri: 'forge://component/forge-nope' }, 'forge://component/forge-nope');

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

describe('createHttpServer skills', () => {
  const send = useServer({});
  const SKILLS_CLIENT = { extensions: { 'io.modelcontextprotocol/skills': {} } };
  const REVIEW_SKILL = '---\nname: review\ndescription: Review Forge UI.\n---\n\n# Review\n\nUse [the checklist](references/checklist.md).\n';
  const CHECKLIST = '# Checklist\n\n- Tokens, not custom styles.\n';
  const GUIDANCE: Record<string, string> = {
    'rules.md': '# Tyler Forge rules\n',
    'skills/index.json': JSON.stringify({ schemaVersion: 1, skills: [{ name: 'review', files: ['SKILL.md', 'references/checklist.md'] }] }),
    'skills/review/SKILL.md': REVIEW_SKILL,
    'skills/review/references/checklist.md': CHECKLIST,
    'references/development/installation.md': '# Installation\n\nInstall @tylertech/forge from npm.\n'
  };

  const post = (
    method: string,
    params: Record<string, unknown> = {},
    options: { name?: string; clientCapabilities?: Record<string, unknown> } = {}
  ): Promise<JsonRpcReply> => postModernRequest(send, method, params, options);
  const sha256 = (text: string): string => `sha256:${createHash('sha256').update(text).digest('hex')}`;

  beforeAll(() => {
    _resetGuidanceCacheForTests();
    _resetSkillsForTests();
    const byUrl = new Map(Object.entries(GUIDANCE).map(([path, text]) => [getGuidanceUrl(path), text]));
    vi.stubGlobal('fetch', async (url: string) => {
      const text = byUrl.get(url);
      return text === undefined ? new Response('Not found', { status: 404 }) : new Response(text);
    });
  });

  afterAll(() => {
    vi.unstubAllGlobals();
    _resetGuidanceCacheForTests();
    _resetSkillsForTests();
  });

  it('should declare the skills extension and point the instructions at the skills', async () => {
    const { result } = await post('server/discover', {}, { clientCapabilities: SKILLS_CLIENT });

    expect(result?.capabilities).toMatchObject({ extensions: { 'io.modelcontextprotocol/skills': {} } });
    expect(result?.instructions).toContain('skill://forge/<name>/SKILL.md');
    expect(result?.instructions).toContain('review');
  });

  it('should list each skill with a digest for every file it serves', async () => {
    const { result } = await post('skills/list', {}, { clientCapabilities: SKILLS_CLIENT });
    const [skill] = result?.skills as { uri: string; frontmatter: Record<string, string>; resources: { uri: string; digest: string }[] }[];

    expect(skill.uri).toBe('skill://forge/review/SKILL.md');
    expect(skill.frontmatter).toEqual({ name: 'review', description: 'Review Forge UI.' });
    expect(skill.resources).toEqual([
      expect.objectContaining({ uri: 'skill://forge/review/SKILL.md', digest: sha256(REVIEW_SKILL) }),
      expect.objectContaining({ uri: 'skill://forge/review/references/checklist.md', digest: sha256(CHECKLIST) })
    ]);
    expect(result?.cacheScope).toBe('public');
  });

  it('should serve a skill file as a resource', async () => {
    const uri = 'skill://forge/review/references/checklist.md';
    const { result } = await post('resources/read', { uri }, { name: uri, clientCapabilities: SKILLS_CLIENT });

    expect((result?.contents as { text: string }[])[0].text).toBe(CHECKLIST);
  });

  it('should serve a guide resource from the docs page, with its source', async () => {
    const { result } = await post('resources/read', { uri: 'forge://installation' }, { name: 'forge://installation' });
    const [page] = result?.contents as { text: string }[];

    expect(page.text).toContain('Install @tylertech/forge from npm.');
    expect(page.text).toContain(`**Source:** ${getGuidanceUrl('references/development/installation.md')}`);
  });

  it('should answer an unknown skill with invalid params', async () => {
    const { error } = await post('skills/get', { uri: 'skill://forge/nope/SKILL.md' }, { clientCapabilities: SKILLS_CLIENT });

    expect(error?.code).toBe(-32602);
  });

  it('should offer each skill as a prompt to clients that cannot load skills', async () => {
    const prompts = async (clientCapabilities: Record<string, unknown>): Promise<string[]> =>
      ((await post('prompts/list', {}, { clientCapabilities })).result?.prompts as { name: string }[]).map(({ name }) => name);

    expect(await prompts({})).toEqual(['mode', 'review']);
    expect(await prompts(SKILLS_CLIENT)).toEqual(['mode']);
  });

  it('should put the skill, its references and the task in the skill prompt', async () => {
    const { result } = await post('prompts/get', { name: 'review', arguments: { task: 'Review the permits page' } }, { name: 'review' });
    const [message] = result?.messages as { content: { text: string } }[];

    expect(message.content.text).toContain('# Review');
    expect(message.content.text).not.toContain('description: Review Forge UI.');
    expect(message.content.text).toContain('- Tokens, not custom styles.');
    expect(message.content.text).toContain('Review the permits page');
  });
});

describe('createHttpServer Server Card', () => {
  const send = useServer({ allowedOrigins: [], trustProxy: true });
  const sendWithPublicUrl = useServer({ publicUrl: 'https://mcp.tylerforge.example/mcp' });

  it('should serve the card to any origin with the card media type and caching headers', async () => {
    const { status, headers, body } = await send('/mcp/server-card', {
      headers: { Origin: 'https://registry.example', Host: 'forge.example', 'X-Forwarded-Proto': 'https' }
    });

    expect(status).toBe(200);
    expect(headers['content-type']).toBe('application/mcp-server-card+json');
    expect(headers['access-control-allow-origin']).toBe('*');
    expect(headers['cache-control']).toBe('public, max-age=3600');
    expect(headers.etag).toBeTruthy();
    expect(JSON.parse(body).remotes[0].url).toBe('https://forge.example/mcp');
  });

  it('should answer 304 when the client already has this version', async () => {
    const { headers } = await send('/mcp/server-card');
    const { status, body } = await send('/mcp/server-card', { headers: { 'If-None-Match': String(headers.etag) } });

    expect(status).toBe(304);
    expect(body).toBe('');
  });

  it('should answer a preflight and refuse other methods', async () => {
    expect((await send('/mcp/server-card', { method: 'OPTIONS', headers: { Origin: 'https://registry.example' } })).status).toBe(204);
    expect((await send('/mcp/server-card', { method: 'POST' })).status).toBe(405);
  });

  it('should advertise the configured public URL', async () => {
    const { body } = await sendWithPublicUrl('/mcp/server-card');

    expect(JSON.parse(body).remotes[0].url).toBe('https://mcp.tylerforge.example/mcp');
  });
});
