import { ResourceNotFoundError, Server } from '@modelcontextprotocol/server';
import { getResourceManager } from '../resources/index.js';

export class ResourcesHandler {
  private _resourceManager = getResourceManager();

  public async initialize(): Promise<void> {
    await this._resourceManager.initialize();
  }

  public registerHandlers(server: Server): void {
    server.setRequestHandler('resources/list', async () => {
      try {
        const resources = await this._resourceManager.listResources();
        return { resources };
      } catch (error) {
        throw new Error(`Failed to list resources: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    });

    // The resources capability must answer every resources list, even with an empty one.
    server.setRequestHandler('resources/templates/list', async () => ({ resourceTemplates: [] }));

    // An unknown URI is InvalidParams (-32602), as the 2026-07-28 spec requires.
    server.setRequestHandler('resources/read', async ({ params: { uri } }) => {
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
