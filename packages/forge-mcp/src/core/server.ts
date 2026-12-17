import { McpServer } from '@modelcontextprotocol/server';
import { ResourcesHandler } from './resources-handler.js';
import { ToolsHandler } from './tools-handler.js';
import { PromptsHandler } from './prompts-handler.js';

/**
 * Registers the Forge resources, tools and prompts on `mcp`. Resources use McpServer's handlers
 * (which the skills extension shares); tools and prompts use low-level handlers on `mcp.server`.
 */
export async function createForgeDocsServer(mcp: McpServer): Promise<void> {
  const resourcesHandler = new ResourcesHandler();
  const toolsHandler = new ToolsHandler();
  const promptsHandler = new PromptsHandler();

  await resourcesHandler.initialize();
  resourcesHandler.registerHandlers(mcp);

  mcp.server.registerCapabilities({ tools: {}, prompts: {} });
  toolsHandler.registerHandlers(mcp.server);
  promptsHandler.registerHandlers(mcp.server);
}
