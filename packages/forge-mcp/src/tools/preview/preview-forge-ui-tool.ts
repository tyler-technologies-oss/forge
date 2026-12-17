import { Tool, CallToolResult } from '@modelcontextprotocol/server';
import { BaseToolHandler, ToolInput } from '../tool-handler.js';
import { ValidateMarkupTool } from '../markup/validate-markup-tool.js';

/** The MCP Apps view that renders the preview (see templates/apps/forge-preview.html). */
export const PREVIEW_RESOURCE_URI = 'ui://forge/preview.html';

export interface PreviewForgeUIInput extends ToolInput {
  html: string;
  version?: string;
}

/**
 * Renders Forge markup in the chat through MCP Apps (`io.modelcontextprotocol/ui`). The host loads
 * {@link PREVIEW_RESOURCE_URI} and passes it this tool's arguments. The result is the same report
 * `validate_markup` gives, so clients without MCP Apps still get something useful.
 */
export class PreviewForgeUITool extends BaseToolHandler<PreviewForgeUIInput> {
  private readonly _validator = new ValidateMarkupTool();

  constructor() {
    super(
      'preview_forge_ui',
      'Show Forge markup rendered live in the chat, with light and dark themes and desktop, tablet and phone widths, in clients that display MCP Apps (such as claude.ai and Claude Desktop). Pass plain HTML: a page or fragment, not a framework template. It also validates the markup like validate_markup, so clients without MCP Apps get the report.'
    );
  }

  public getTool(): Tool {
    return {
      name: this.name,
      title: 'Preview Forge UI',
      description: this.description,
      inputSchema: {
        type: 'object',
        properties: {
          html: {
            type: 'string',
            description:
              'The page or fragment as plain HTML. Inline scripts run; scripts that load files and the page’s own Forge and font links are replaced by the preview’s.'
          },
          version: {
            type: 'string',
            description: 'Exact @tylertech/forge version to validate against (e.g. "3.24.0"). The preview itself renders with the latest blocks runtime.'
          }
        },
        required: ['html']
      },
      outputSchema: {
        type: 'object',
        properties: {
          validation: {
            type: 'object',
            properties: {
              valid: { type: 'boolean' },
              elementCount: { type: 'number' },
              errors: { type: 'number' },
              warnings: { type: 'number' }
            },
            required: ['valid', 'elementCount', 'errors', 'warnings']
          }
        },
        required: ['validation']
      },
      _meta: {
        ui: { resourceUri: PREVIEW_RESOURCE_URI },
        // The key MCP Apps hosts read before `ui.resourceUri`.
        'ui/resourceUri': PREVIEW_RESOURCE_URI
      }
    };
  }

  public async execute({ html, version }: PreviewForgeUIInput): Promise<CallToolResult> {
    const { text, ...validation } = await this._validator.validate({ html, version });
    return {
      content: [{ type: 'text', text: `Showing the preview in clients that display MCP Apps.\n\n${text}` }],
      structuredContent: { validation }
    };
  }
}
