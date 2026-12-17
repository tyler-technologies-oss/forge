import { McpServer, ResourceNotFoundError, ResourceTemplate } from '@modelcontextprotocol/server';
import { getResourceManager } from '../resources/index.js';

export class ResourcesHandler {
  private _resourceManager = getResourceManager();

  public async initialize(): Promise<void> {
    await this._resourceManager.initialize();
  }

  /** Serves every `forge://` resource through one template, so `resources/list` and the skills share McpServer's handlers. */
  public registerHandlers(mcp: McpServer): void {
    const template = new ResourceTemplate('forge://{+path}', {
      list: async () => {
        try {
          return { resources: await this._resourceManager.listResources() };
        } catch (error) {
          throw new Error(`Failed to list resources: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
    });

    // An unknown URI is InvalidParams (-32602), as the 2026-07-28 spec requires.
    mcp.registerResource('forge', template, { description: 'Forge component docs, framework guides, icons and design tokens.' }, async ({ href: uri }) => {
      if (!(await this._resourceManager.isValidResourceUri(uri))) {
        throw new ResourceNotFoundError(uri);
      }

      try {
        const content = await this._resourceManager.readResource(uri);
        return { contents: [{ uri, mimeType: 'text/markdown', text: content }] };
      } catch (error) {
        throw new Error(`Failed to read resource: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    });
  }
}
