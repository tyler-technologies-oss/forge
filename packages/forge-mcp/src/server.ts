import { McpServer, SUPPORTED_PROTOCOL_VERSIONS } from '@modelcontextprotocol/server';
import type { CacheHint } from '@modelcontextprotocol/server';
import { createForgeDocsServer } from './core/index.js';
import { REMOTE_CACHE_TTL_MS } from './services/remote-data-settings.js';
import { getServerInstructions } from './services/server-instructions.js';
import { getForgeSkills, getSkillCatalog } from './services/skills-service.js';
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
  // Skill prompts come from the docs site.
  'prompts/list': guidanceScoped,
  'resources/list': deployScoped,
  'resources/templates/list': deployScoped,
  'resources/read': guidanceScoped
} as const satisfies Record<string, CacheHint>;

/**
 * A Forge MCP server for one request or connection, serving both the 2026-07-28 and 2025-era
 * protocols, with the Forge skills attached when the docs site (or the bundled copy) has them.
 */
export async function createForgeServer(): Promise<McpServer> {
  const [skills, catalog] = await Promise.all([getForgeSkills(), getSkillCatalog()]);
  const mcp = new McpServer(
    {
      name: '@tylertech/forge-mcp',
      version: SERVER_VERSION
    },
    {
      // Tools and prompts are declared by createForgeDocsServer, which registers their low-level handlers.
      capabilities: { resources: {} },
      instructions: await getServerInstructions(catalog ? skills.map(({ name }) => name) : []),
      supportedProtocolVersions: [MODERN_PROTOCOL_VERSION, ...SUPPORTED_PROTOCOL_VERSIONS],
      cacheHints: CACHE_HINTS
    }
  );
  await createForgeDocsServer(mcp);
  catalog?.attach(mcp);
  return mcp;
}
