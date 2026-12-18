import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { BaseToolHandler, ToolInput } from '../tool-handler.js';
import {
  BlockInfo,
  BlocksManifest,
  extractBlockFragment,
  filterBlocksByCategory,
  getBlocksManifest,
  getBlockContent,
  getBlockScript,
  searchBlocks
} from '../../services/blocks-manifest-service.js';
import { getTemplateEngine } from '../../services/handlebars-template-engine.js';

export interface GetBlocksInput extends ToolInput {
  query?: string;
  blockId?: string;
  category?: string;
  component?: string;
  limit?: number;
  format?: BlockFormat;
  include_code?: boolean;
}

type BlockFormat = 'fragment' | 'full';

const BLOCK_FORMATS: readonly BlockFormat[] = ['fragment', 'full'];

export class GetBlocksTool extends BaseToolHandler<GetBlocksInput> {
  private _templateEngine = getTemplateEngine();

  constructor() {
    super(
      'get_forge_blocks',
      'Search or fetch Forge blocks, the pre-built markup that Forge UI starts from. For a page or feature, call plan_forge_ui instead. Use this to fetch one block by blockId (such as an alternative plan_forge_ui listed) or to find blocks for one component.'
    );
  }

  public getTool(): Tool {
    return {
      name: this.name,
      title: 'Get Forge blocks',
      description: this.description,
      inputSchema: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'What the UI does, e.g. "data table with sorting". Results are ranked, and weak matches are dropped.'
          },
          blockId: {
            type: 'string',
            description: 'Block id to fetch, e.g. "forms/login/login".'
          },
          category: {
            type: 'string',
            description: 'Only blocks in this category, e.g. "forms" or "application-layout".'
          },
          component: {
            type: 'string',
            description: 'Only blocks that use this tag, e.g. "forge-card".'
          },
          limit: {
            type: 'number',
            description: 'Maximum blocks listed (default 20).',
            minimum: 1
          },
          format: {
            type: 'string',
            enum: [...BLOCK_FORMATS],
            description: '"fragment" (default): the markup inside <body>. "full": the whole HTML document.'
          },
          include_code: {
            type: 'boolean',
            description: "With query, also return the top match's code."
          }
        },
        required: []
      }
    };
  }

  public async execute(args: GetBlocksInput): Promise<import('@modelcontextprotocol/sdk/types.js').CallToolResult> {
    const { query, blockId, category, component, limit = 20, format = 'fragment', include_code: includeCode = false } = args;

    if (!BLOCK_FORMATS.includes(format)) {
      throw new Error(`Unsupported format "${format}". Use one of: ${BLOCK_FORMATS.join(', ')}.`);
    }

    try {
      const manifest = await getBlocksManifest();

      // If a specific block ID is requested, return its content
      if (blockId) {
        return await this._getBlockContent(blockId, manifest, format);
      }

      // Otherwise, list/search blocks
      return await this._listBlocks(manifest, { query, category, component, limit, format, includeCode });
    } catch (error) {
      throw new Error(`Failed to fetch blocks: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async _getBlockContent(
    blockId: string,
    manifest: BlocksManifest,
    format: BlockFormat
  ): Promise<import('@modelcontextprotocol/sdk/types.js').CallToolResult> {
    // Find the block in the manifest
    const block = manifest.blocks.find(b => b.id === blockId || b.file === blockId || b.file === `${blockId}.html`);

    if (!block) {
      const availableIds = manifest.blocks.map(b => b.id).join('\n- ');
      throw new Error(`Block not found: "${blockId}". Available blocks:\n- ${availableIds}`);
    }

    return this._createTextResponse(await this._renderBlock(block, format));
  }

  private async _renderBlock(block: BlockInfo, format: BlockFormat): Promise<string> {
    const [html, script] = await Promise.all([getBlockContent(block.file), block.hasScript ? getBlockScript(block.file) : undefined]);
    const content = format === 'fragment' ? extractBlockFragment(html) : html.trim();
    return await this._templateEngine.render('blocks/block-content.md', { block, content, script });
  }

  private async _listBlocks(
    manifest: BlocksManifest,
    options: { query?: string; category?: string; component?: string; limit: number; format: BlockFormat; includeCode: boolean }
  ): Promise<import('@modelcontextprotocol/sdk/types.js').CallToolResult> {
    const { query, category, component, limit, format, includeCode } = options;
    let blocks = manifest.blocks;
    const scores = new Map<string, number>();

    if (category) {
      blocks = filterBlocksByCategory(blocks, category);
    }

    if (component) {
      const componentLower = component.toLowerCase();
      blocks = blocks.filter(b => b.componentsUsed?.some(c => c.toLowerCase() === componentLower));
    }

    if (query) {
      const relevant = searchBlocks(blocks, query);
      relevant.forEach(({ block, score }) => scores.set(block.id, score));
      blocks = relevant.map(({ block }) => block);
    }

    const limitedBlocks = blocks.slice(0, limit);
    const hasMore = !query && blocks.length > limit;

    const rendered = await this._templateEngine.render('blocks/blocks-list.md', {
      query,
      category,
      component,
      foundCount: blocks.length,
      categories: query ? undefined : manifest.categories,
      blocks: limitedBlocks.map(block => ({
        name: block.name,
        description: block.description.replace(/[\\|]/g, '\\$&'),
        componentsPreview: block.componentsUsed?.slice(0, 4).join(', ') || '-',
        id: block.id,
        score: scores.get(block.id)
      })),
      showScore: !!query,
      hasMore,
      shownCount: limitedBlocks.length,
      totalCount: blocks.length,
      topBlockCode: includeCode && limitedBlocks[0] ? await this._renderBlock(limitedBlocks[0], format) : undefined
    });

    return this._createTextResponse(rendered);
  }
}
