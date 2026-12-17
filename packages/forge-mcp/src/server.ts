import { Server, SUPPORTED_PROTOCOL_VERSIONS } from '@modelcontextprotocol/server';
import type { CacheHint } from '@modelcontextprotocol/server';
import { createForgeDocsServer as createServer } from './core/index.js';
import { REMOTE_CACHE_TTL_MS } from './services/remote-data-settings.js';
import { getServerInstructions } from './services/server-instructions.js';
import { SERVER_VERSION } from './version.js';

/** The stateless revision served through `server/discover`, ahead of the 2025-era `initialize` versions. */
export const MODERN_PROTOCOL_VERSION = '2026-07-28';

const DEPLOY_CACHE_TTL_MS = 60 * 60 * 1000;

// Lists only change when the server is deployed. Discover and resource reads carry live docs-site guidance, so they share its cache TTL.
const deployScoped: CacheHint = { ttlMs: DEPLOY_CACHE_TTL_MS, cacheScope: 'public' };
const guidanceScoped: CacheHint = { ttlMs: REMOTE_CACHE_TTL_MS, cacheScope: 'public' };

export const CACHE_HINTS = {
  'server/discover': guidanceScoped,
  'tools/list': deployScoped,
  'prompts/list': deployScoped,
  'resources/list': deployScoped,
  'resources/templates/list': deployScoped,
  'resources/read': guidanceScoped
} as const satisfies Record<string, CacheHint>;

export async function createForgeDocsServer(server: Server): Promise<void> {
  await createServer(server);
}

/** A Forge MCP server for one request or connection, serving both the 2026-07-28 and 2025-era protocols. */
export async function createForgeServer(): Promise<Server> {
  const server = new Server(
    {
      name: '@tylertech/forge-mcp',
      version: SERVER_VERSION
    },
    {
      capabilities: {
        tools: {},
        resources: {},
        prompts: {}
      },
      instructions: await getServerInstructions(),
      supportedProtocolVersions: [MODERN_PROTOCOL_VERSION, ...SUPPORTED_PROTOCOL_VERSIONS],
      cacheHints: CACHE_HINTS
    }
  );
  await createServer(server);
  return server;
}
