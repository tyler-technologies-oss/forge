import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { createToolRegistry } from '../tools/index.js';

export class ToolsHandler {
  private readonly _toolRegistry = createToolRegistry();

  public registerHandlers(server: Server): void {
    server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: this._toolRegistry.getTools() }));

    // Tool failures come back as isError results; only an unknown tool throws, as InvalidParams.
    server.setRequestHandler(CallToolRequestSchema, async ({ params: { name, arguments: args } }) => this._toolRegistry.execute(name, args));
  }
}
