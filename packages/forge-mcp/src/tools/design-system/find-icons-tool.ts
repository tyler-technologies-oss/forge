import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { BaseToolHandler, ToolInput } from '../tool-handler.js';
import { getIconSearchService, IconSearchResult } from '../../services/icon-search-service.js';
import { getTemplateEngine } from '../../services/handlebars-template-engine.js';

export interface FindIconsInput extends ToolInput {
  query?: string;
  queries?: string[];
  verify?: string[];
  limit?: number;
  include_usage?: boolean;
}

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

export class FindIconsTool extends BaseToolHandler<FindIconsInput> {
  private _iconSearchService = getIconSearchService();
  private _templateEngine = getTemplateEngine();

  constructor() {
    super(
      'find_icons',
      'Search Tyler Icons by keyword and verify exact names, all in one call: `queries` for searches, `verify` for names. plan_forge_ui already verifies the icons you pass it.'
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
            description: 'One search, e.g. "arrow left".'
          },
          queries: {
            type: 'array',
            items: { type: 'string' },
            description: 'Several searches, e.g. ["location", "favorite"]. Results are grouped per query.'
          },
          verify: {
            type: 'array',
            items: { type: 'string' },
            description: 'Exact names to check, e.g. ["person", "location_on"]. Missing names get close matches.'
          },
          limit: {
            type: 'number',
            description: 'Maximum results per query (default 10).',
            minimum: 1,
            maximum: MAX_LIMIT
          },
          include_usage: {
            type: 'boolean',
            description: 'Also return the import and registration code (default false).'
          }
        },
        required: []
      }
    };
  }

  public async execute(args: FindIconsInput): Promise<import('@modelcontextprotocol/sdk/types.js').CallToolResult> {
    const { query, queries = [], verify = [], limit = DEFAULT_LIMIT, include_usage: includeUsage = false } = args;
    const searches = [...new Set([...(query ? [query] : []), ...queries].map(q => q.trim()).filter(Boolean))];
    const names = verify.map(name => name.trim()).filter(Boolean);

    if (searches.length === 0 && names.length === 0) {
      return this._createTextResponse('Error: Provide `query`, `queries`, or `verify`.');
    }
    if (limit < 1 || limit > MAX_LIMIT) {
      return this._createTextResponse(`Error: Limit must be between 1 and ${MAX_LIMIT}.`);
    }

    try {
      const groups = await Promise.all(searches.map(async search => ({ query: search, results: await this._iconSearchService.searchIcons(search, limit) })));
      const verification = names.length ? await this._iconSearchService.verifyIcons(names) : undefined;
      const allResults: IconSearchResult[] = groups.flatMap(group => group.results);

      const content = await this._templateEngine.render('icons/find-icons-response.md', {
        groups: groups.map(group => ({ ...group, hasResults: group.results.length > 0 })),
        showGroupHeadings: groups.length > 1,
        verification,
        usage: includeUsage && allResults.length > 0 ? { results: allResults } : undefined
      });

      return this._createTextResponse(content.trimEnd());
    } catch (error) {
      return this._createTextResponse(`Error searching icons: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
