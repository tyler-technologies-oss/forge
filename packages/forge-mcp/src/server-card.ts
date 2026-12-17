import { SUPPORTED_PROTOCOL_VERSIONS } from '@modelcontextprotocol/server';
import { MODERN_PROTOCOL_VERSION } from './server.js';
import { SERVER_VERSION } from './version.js';

/** The server's name in the MCP Registry, `mcpName` in package.json and `name` in server.json. */
export const REGISTRY_NAME = 'io.github.tyler-technologies-oss/forge-mcp';

/** The description shared by the Server Card and server.json (100 characters at most). */
export const SERVER_DESCRIPTION = 'Build Tyler Forge UI from blocks, with component APIs, icons, design rules and markup validation.';

export const SERVER_CARD_SCHEMA = 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json';
export const SERVER_CARD_MEDIA_TYPE = 'application/mcp-server-card+json';
export const SERVER_CARD_PATH_SUFFIX = '/server-card';

/** Static metadata about a remote MCP server, for clients and registries to read before connecting (SEP-2127). */
export interface ServerCard {
  $schema: string;
  name: string;
  version: string;
  title: string;
  description: string;
  websiteUrl: string;
  repository: { url: string; source: string; subfolder: string };
  remotes: { type: 'streamable-http'; url: string; supportedProtocolVersions: string[] }[];
}

/**
 * The Server Card for the hosted server at `mcpUrl`. It lists the protocol versions the endpoint serves, and
 * deliberately no tools, resources or capabilities: clients get those from the live connection.
 */
export const buildServerCard = (mcpUrl: string): ServerCard => ({
  $schema: SERVER_CARD_SCHEMA,
  name: REGISTRY_NAME,
  version: SERVER_VERSION,
  title: 'Tyler Forge',
  description: SERVER_DESCRIPTION,
  websiteUrl: 'https://tylerforge.design/developing/mcp-server/',
  repository: { url: 'https://github.com/tyler-technologies-oss/forge', source: 'github', subfolder: 'packages/forge-mcp' },
  remotes: [{ type: 'streamable-http', url: mcpUrl, supportedProtocolVersions: [MODERN_PROTOCOL_VERSION, ...SUPPORTED_PROTOCOL_VERSIONS] }]
});
