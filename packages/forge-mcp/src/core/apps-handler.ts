import { readFile } from 'fs/promises';
import { McpServer } from '@modelcontextprotocol/server';
import { PREVIEW_RESOURCE_URI } from '../tools/preview/preview-forge-ui-tool.js';
import { getTemplatePath } from '../utils/path-utils.js';

/** The MCP Apps extension, and the MIME type of its views. */
export const MCP_APPS_EXTENSION_ID = 'io.modelcontextprotocol/ui';
export const MCP_APP_MIME_TYPE = 'text/html;profile=mcp-app';

const PREVIEW_TEMPLATE = 'apps/forge-preview.html';

/**
 * The preview loads the blocks' own runtime (components, icons, theme and utility styles), so it renders
 * markup exactly as the blocks do, and fetches unregistered icons from the Forge CDN.
 */
const PREVIEW_UI_META = {
  ui: {
    csp: {
      resourceDomains: ['https://cdn.forge.tylertech.com', 'https://forge.tylerdev.io'],
      connectDomains: ['https://cdn.forge.tylertech.com', 'https://forge.tylerdev.io']
    },
    prefersBorder: true
  }
};

/** Serves the MCP Apps views, which hosts render in a sandboxed iframe for tools that point at them. */
export class AppsHandler {
  public registerHandlers(mcp: McpServer): void {
    mcp.server.registerCapabilities({ extensions: { [MCP_APPS_EXTENSION_ID]: {} } });
    mcp.registerResource(
      'forge-preview',
      PREVIEW_RESOURCE_URI,
      {
        title: 'Forge preview',
        description: 'The live preview preview_forge_ui shows in clients that display MCP Apps.',
        mimeType: MCP_APP_MIME_TYPE,
        _meta: PREVIEW_UI_META
      },
      async () => ({
        contents: [
          { uri: PREVIEW_RESOURCE_URI, mimeType: MCP_APP_MIME_TYPE, text: await readFile(getTemplatePath(PREVIEW_TEMPLATE), 'utf-8'), _meta: PREVIEW_UI_META }
        ]
      })
    );
  }
}
