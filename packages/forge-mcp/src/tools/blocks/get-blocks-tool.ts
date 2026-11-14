import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { BaseToolHandler, ToolInput } from '../tool-handler.js';
import { BlockInfo, BlocksManifest, extractBlockFragment, getBlocksManifest, getBlockContent } from '../../services/blocks-manifest-service.js';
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
const RELEVANCE_CUTOFF_RATIO = 0.75;

export class GetBlocksTool extends BaseToolHandler<GetBlocksInput> {
  private _templateEngine = getTemplateEngine();

  constructor() {
    super(
      'get_forge_blocks',
      'Get Forge UI code blocks - pre-built patterns and examples that demonstrate correct Forge component usage. Use this FIRST before generating any Forge UI code to ensure accurate patterns. Can list/search blocks or fetch specific block content.'
    );
  }

  public getTool(): Tool {
    return {
      name: this.name,
      description: this.description,
      inputSchema: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description:
              'Describe the UI functionality you need (e.g., "form with validation", "data table with sorting", "user profile card"). Searches block descriptions to find matching functionality. Results are ranked by relevance - top results may be usable directly, while lower-ranked results can serve as starting points.'
          },
          blockId: {
            type: 'string',
            description: 'Specific block ID to fetch the full HTML content for (e.g., "src/blocks/forms/login").'
          },
          category: {
            type: 'string',
            description: 'Filter blocks by category (e.g., "forms", "tables", "application-layout").'
          },
          component: {
            type: 'string',
            description:
              'Filter blocks by Forge component usage. Returns all blocks that use the specified component (e.g., "forge-card", "forge-table", "forge-button"). Use this to see how a component is used across different contexts and patterns.'
          },
          limit: {
            type: 'number',
            description: 'Maximum number of blocks to return when listing (default: 20).'
          },
          format: {
            type: 'string',
            enum: [...BLOCK_FORMATS],
            description:
              'Shape of the code returned for blockId or include_code. "fragment" (default) is only the component markup from <body>; "full" is the complete HTML document including head, scripts and the @block metadata comment.'
          },
          include_code: {
            type: 'boolean',
            description:
              'With query, also return the code of the best-matching block in the same response, saving a second call. Use when you expect the top result to be what you need.'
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
    const html = (await getBlockContent(block.file)).trim();
    const content = format === 'fragment' ? extractBlockFragment(html) : html;
    return await this._templateEngine.render('blocks/block-content.md', { block, content });
  }

  private async _listBlocks(
    manifest: BlocksManifest,
    options: { query?: string; category?: string; component?: string; limit: number; format: BlockFormat; includeCode: boolean }
  ): Promise<import('@modelcontextprotocol/sdk/types.js').CallToolResult> {
    const { query, category, component, limit, format, includeCode } = options;
    let blocks = manifest.blocks;
    const scores = new Map<string, number>();

    if (category) {
      const normalize = (s: string): string => s.toLowerCase().replace(/[\s_-]+/g, '-');
      const wanted = normalize(category);
      blocks = blocks.filter(b => b.category && normalize(b.category) === wanted);
    }

    if (component) {
      const componentLower = component.toLowerCase();
      blocks = blocks.filter(b => b.componentsUsed?.some(c => c.toLowerCase() === componentLower));
    }

    if (query) {
      const searchTerms = query
        .toLowerCase()
        .split(/[\s-_]+/)
        .filter(t => t.length > 1);

      const scored = blocks
        .map(block => ({ block, score: this._calculateRelevanceScore(block, searchTerms) }))
        .filter(({ score }) => score > 0)
        .sort((a, b) => b.score - a.score);

      const cutoff = (scored[0]?.score ?? 0) * RELEVANCE_CUTOFF_RATIO;
      const relevant = scored.filter(({ score }) => score >= cutoff);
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

  /**
   * Calculate a relevance score for a block based on search terms.
   * Heavily weights description matches to surface blocks with matching functionality.
   */
  private _calculateRelevanceScore(block: BlockInfo, searchTerms: string[]): number {
    let score = 0;
    const nameLower = block.name.toLowerCase();
    const descLower = block.description.toLowerCase();
    const tagsLower = block.tags.map(t => t.toLowerCase());

    // Tokenize description for word-level matching
    const descWords = descLower.split(/[\s,.\-_()]+/).filter(w => w.length > 2);

    for (const term of searchTerms) {
      // Name matches (moderate weight - helps with direct lookups)
      if (nameLower.includes(term)) {
        score += 10;
        // Exact word match in name bonus
        if (nameLower.split(/[\s\-_]+/).includes(term)) {
          score += 5;
        }
      }

      // Description matches (HEAVILY weighted - this is where functionality is described)
      if (descLower.includes(term)) {
        score += 25; // High base score for description match

        // Exact word match in description (not just substring)
        if (descWords.includes(term)) {
          score += 15; // Bonus for exact word match
        }

        // Functional keyword bonus - terms that indicate core functionality
        const functionalKeywords = [
          'form',
          'table',
          'list',
          'card',
          'modal',
          'dialog',
          'menu',
          'nav',
          'search',
          'filter',
          'sort',
          'edit',
          'delete',
          'create',
          'add',
          'upload',
          'download',
          'export',
          'import',
          'login',
          'auth',
          'submit',
          'validate',
          'input',
          'select',
          'checkbox',
          'radio',
          'toggle',
          'pagination',
          'grid',
          'layout',
          'header',
          'footer',
          'sidebar',
          'panel',
          'tab',
          'accordion',
          'dropdown',
          'button',
          'icon',
          'notification',
          'alert',
          'toast',
          'badge',
          'avatar',
          'profile',
          'settings',
          'dashboard',
          'chart',
          'graph',
          'data',
          'display',
          'empty',
          'loading',
          'error',
          'success',
          'warning',
          'info'
        ];
        if (functionalKeywords.includes(term)) {
          score += 10; // Extra bonus for core functional terms
        }
      }

      // Tag matches (good weight - tags indicate features/capabilities)
      for (const tag of tagsLower) {
        if (tag.includes(term)) {
          score += 15;
          // Exact tag match bonus
          if (tag === term) {
            score += 10;
          }
        }
      }
    }

    // Multi-term match bonus: reward blocks that match multiple search terms
    const matchedTerms = searchTerms.filter(term => nameLower.includes(term) || descLower.includes(term) || tagsLower.some(t => t.includes(term)));
    if (matchedTerms.length > 1) {
      score += matchedTerms.length * 8; // Bonus per additional matched term
    }

    // Coverage bonus: if most/all search terms match, this is likely a great fit
    const coverageRatio = matchedTerms.length / searchTerms.length;
    if (coverageRatio >= 0.75) {
      score += 20; // Strong coverage bonus
    } else if (coverageRatio >= 0.5) {
      score += 10; // Moderate coverage bonus
    }

    return score;
  }
}
