import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { GetBlocksTool } from './get-blocks-tool.js';
import { _resetBlocksManifestCacheForTests } from '../../services/blocks-manifest-service.js';

const textOf = (result: CallToolResult): string => (result.content[0].type === 'text' ? result.content[0].text : '');

// Mock manifest data matching the real manifest structure
const mockManifest = {
  blocks: [
    {
      id: 'forms/login/login',
      name: 'Login Form',
      description: 'A login form with email and password fields',
      tags: ['form', 'login', 'authentication'],
      file: 'forms/login/login.html',
      category: 'Forms',
      componentsUsed: ['forge-text-field', 'forge-button']
    },
    {
      id: 'forms/add-user/add-user',
      name: 'Add User Form',
      description: 'Form for adding a new user with validation',
      tags: ['form', 'user', 'validation'],
      file: 'forms/add-user/add-user.html',
      category: 'Forms',
      componentsUsed: ['forge-text-field', 'forge-button', 'forge-select']
    },
    {
      id: 'tables/data-table/data-table',
      name: 'Data Table',
      description: 'A sortable data table with pagination',
      tags: ['table', 'data', 'sorting', 'pagination'],
      file: 'tables/data-table/data-table.html',
      category: 'Tables',
      componentsUsed: ['forge-table', 'forge-pagination']
    },
    {
      id: 'application-layout/dashboard/dashboard',
      name: 'Dashboard Layout',
      description: 'Application dashboard with cards and navigation',
      tags: ['layout', 'dashboard', 'navigation'],
      file: 'application-layout/dashboard/dashboard.html',
      category: 'Application Layout',
      componentsUsed: ['forge-card', 'forge-app-bar', 'forge-drawer']
    },
    {
      id: 'cards/profile-card/profile-card',
      name: 'Profile Card',
      description: 'User profile card with avatar and details',
      tags: ['card', 'profile', 'user'],
      file: 'cards/profile-card/profile-card.html',
      category: 'Cards',
      componentsUsed: ['forge-card', 'forge-avatar']
    }
  ],
  categories: [{ name: 'Forms' }, { name: 'Tables' }, { name: 'Application Layout' }, { name: 'Cards' }],
  generatedAt: '2026-07-23T00:00:00Z'
};

describe('GetBlocksTool', () => {
  let tool: GetBlocksTool;

  beforeEach(() => {
    tool = new GetBlocksTool();
    vi.restoreAllMocks();
    _resetBlocksManifestCacheForTests();
  });

  describe('getTool', () => {
    it('should return valid tool definition', () => {
      const toolDef = tool.getTool();

      expect(toolDef.name).toBe('get_forge_blocks');
      expect(toolDef.description).toContain('plan_forge_ui');
      expect(toolDef.inputSchema.properties).toHaveProperty('query');
      expect(toolDef.inputSchema.properties).toHaveProperty('blockId');
      expect(toolDef.inputSchema.properties).toHaveProperty('category');
      expect(toolDef.inputSchema.properties).toHaveProperty('component');
      expect(toolDef.inputSchema.properties).toHaveProperty('limit');
      expect(toolDef.inputSchema.properties).toHaveProperty('format');
      expect(toolDef.inputSchema.properties).toHaveProperty('include_code');
    });
  });

  describe('category filtering', () => {
    beforeEach(() => {
      vi.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockManifest),
        text: () => Promise.resolve('<div>block content</div>')
      } as Response);
    });

    it('should filter blocks by exact category match (lowercase)', async () => {
      const result = await tool.execute({ category: 'forms' });
      const text = result.content[0].type === 'text' ? result.content[0].text : '';

      expect(text).toContain('Login Form');
      expect(text).toContain('Add User Form');
      expect(text).not.toContain('Data Table');
      expect(text).not.toContain('Dashboard Layout');
    });

    it('should filter blocks by category with title case', async () => {
      const result = await tool.execute({ category: 'Forms' });
      const text = result.content[0].type === 'text' ? result.content[0].text : '';

      expect(text).toContain('Login Form');
      expect(text).toContain('Add User Form');
    });

    it('should filter blocks by category with spaces (normalized to dashes)', async () => {
      const result = await tool.execute({ category: 'application layout' });
      const text = result.content[0].type === 'text' ? result.content[0].text : '';

      expect(text).toContain('Dashboard Layout');
      expect(text).not.toContain('Login Form');
    });

    it('should filter blocks by category with dashes', async () => {
      const result = await tool.execute({ category: 'application-layout' });
      const text = result.content[0].type === 'text' ? result.content[0].text : '';

      expect(text).toContain('Dashboard Layout');
    });

    it('should return empty results for non-existent category', async () => {
      const result = await tool.execute({ category: 'non-existent' });
      const text = result.content[0].type === 'text' ? result.content[0].text : '';

      expect(text).toContain('**Found:** 0 block(s)');
    });
  });

  describe('categories list rendering', () => {
    beforeEach(() => {
      vi.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockManifest)
      } as Response);
    });

    it('should render category names correctly (not [object Object])', async () => {
      const result = await tool.execute({});
      const text = result.content[0].type === 'text' ? result.content[0].text : '';

      expect(text).toContain('- Forms');
      expect(text).toContain('- Tables');
      expect(text).toContain('- Application Layout');
      expect(text).toContain('- Cards');
      expect(text).not.toContain('[object Object]');
    });
  });

  describe('component filtering', () => {
    beforeEach(() => {
      vi.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockManifest)
      } as Response);
    });

    it('should filter blocks by component usage', async () => {
      const result = await tool.execute({ component: 'forge-table' });
      const text = result.content[0].type === 'text' ? result.content[0].text : '';

      expect(text).toContain('Data Table');
      expect(text).not.toContain('Login Form');
    });

    it('should filter by component case-insensitively', async () => {
      const result = await tool.execute({ component: 'FORGE-BUTTON' });
      const text = result.content[0].type === 'text' ? result.content[0].text : '';

      expect(text).toContain('Login Form');
      expect(text).toContain('Add User Form');
    });
  });

  describe('search query', () => {
    beforeEach(() => {
      vi.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockManifest)
      } as Response);
    });

    it('should search by description keywords', async () => {
      const result = await tool.execute({ query: 'login' });
      const text = result.content[0].type === 'text' ? result.content[0].text : '';

      expect(text).toContain('Login Form');
    });

    it('should search by tags', async () => {
      const result = await tool.execute({ query: 'pagination' });
      const text = result.content[0].type === 'text' ? result.content[0].text : '';

      expect(text).toContain('Data Table');
    });

    it('should rank results by relevance', async () => {
      const result = await tool.execute({ query: 'form validation' });
      const text = result.content[0].type === 'text' ? result.content[0].text : '';

      // Add User Form has both 'form' and 'validation' in description/tags
      expect(text).toContain('Add User Form');
    });
  });

  describe('description escaping', () => {
    it('should escape backslashes and pipes in block descriptions when rendering the table', async () => {
      const manifest = {
        ...mockManifest,
        blocks: [{ ...mockManifest.blocks[0], description: 'Path C:\\temp | pipe \\| already escaped' }]
      };
      vi.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(manifest)
      } as Response);

      const result = await tool.execute({});
      const text = result.content[0].type === 'text' ? result.content[0].text : '';

      expect(text).toContain('Path C:\\\\temp \\| pipe \\\\\\| already escaped');
    });
  });

  describe('limit parameter', () => {
    beforeEach(() => {
      vi.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockManifest)
      } as Response);
    });

    it('should respect limit parameter', async () => {
      const result = await tool.execute({ limit: 2 });
      const text = result.content[0].type === 'text' ? result.content[0].text : '';

      expect(text).toContain('Showing 2 of 5 blocks');
    });

    it('should show all blocks when limit exceeds total', async () => {
      const result = await tool.execute({ limit: 100 });
      const text = result.content[0].type === 'text' ? result.content[0].text : '';

      expect(text).not.toContain('Showing');
      expect(text).toContain('**Found:** 5 block(s)');
    });
  });

  describe('block content retrieval', () => {
    const mockBlockContent = '<forge-text-field label="Email"></forge-text-field>';

    beforeEach(() => {
      vi.spyOn(global, 'fetch').mockImplementation(url => {
        if (String(url).includes('manifest.json')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve(mockManifest)
          } as Response);
        }
        return Promise.resolve({
          ok: true,
          text: () => Promise.resolve(mockBlockContent)
        } as Response);
      });
    });

    it('should fetch block content by ID', async () => {
      const result = await tool.execute({ blockId: 'forms/login/login' });
      const text = result.content[0].type === 'text' ? result.content[0].text : '';

      expect(text).toContain('# Login Form');
      expect(text).toContain('forge-text-field');
      expect(text).toContain('```html');
    });

    it('should throw error for non-existent block', async () => {
      await expect(tool.execute({ blockId: 'non-existent' })).rejects.toThrow('Block not found');
    });
  });

  describe('block code format', () => {
    const fullDocument = `<!--
  @block Profile Card
  @description User profile card
-->
<!doctype html>
<html lang="en">
  <head>
    <base href="/" />
    <link rel="stylesheet" href="/styles.css" />
    <script type="module" src="/forge-register.js"></script>
  </head>
  <body class="overflow-y-auto">
    <forge-card>
      <forge-avatar></forge-avatar>
    </forge-card>
  </body>
</html>`;

    beforeEach(() => {
      vi.spyOn(global, 'fetch').mockImplementation(
        async (input: RequestInfo | URL) =>
          ({
            ok: true,
            json: () => Promise.resolve(mockManifest),
            text: () => Promise.resolve(String(input).endsWith('.html') ? fullDocument : '')
          }) as Response
      );
    });

    it('should return only the body markup by default when fetching a block', async () => {
      const text = textOf(await tool.execute({ blockId: 'cards/profile-card/profile-card' }));

      expect(text).toContain('<forge-card>');
      expect(text).toContain('  <forge-avatar></forge-avatar>');
      expect(text).not.toContain('<head>');
      expect(text).not.toContain('forge-register.js');
      expect(text).not.toContain('@block');
      expect(text).not.toContain('<body');
    });

    it('should return the complete document when format is full', async () => {
      const text = textOf(await tool.execute({ blockId: 'cards/profile-card/profile-card', format: 'full' }));

      expect(text).toContain('<head>');
      expect(text).toContain('forge-register.js');
      expect(text).toContain('@block');
    });

    it('should include the best match code in a search when include_code is set', async () => {
      const text = textOf(await tool.execute({ query: 'user profile card', include_code: true }));

      expect(text).toContain('Profile Card');
      expect(text).toContain('<forge-card>');
      expect(text).not.toContain('forge-register.js');
    });

    it('should not include code in a search by default', async () => {
      const text = textOf(await tool.execute({ query: 'user profile card' }));

      expect(text).not.toContain('<forge-avatar>');
    });
  });

  describe('block scripts', () => {
    const scriptedManifest = {
      ...mockManifest,
      blocks: [...mockManifest.blocks, { ...mockManifest.blocks[2], id: 'tables/scripted/scripted', file: 'tables/scripted/scripted.html', hasScript: true }]
    };
    const scriptedDocument = `<!doctype html>
<html>
  <head><script type="module" src="/forge-register.js"></script></head>
  <body>
    <forge-table id="orders"></forge-table>
    <script type="module" src="/blocks/v1/tables/scripted/scripted.js"></script>
  </body>
</html>`;
    const source = "import { CellAlign } from '@tylertech/forge';\ndocument.getElementById('orders').columnConfigurations = [];";

    beforeEach(() => {
      vi.spyOn(global, 'fetch').mockImplementation(async (input: RequestInfo | URL) => {
        const url = String(input);
        return {
          ok: true,
          json: () => Promise.resolve(scriptedManifest),
          text: () => Promise.resolve(url.endsWith('.source.js') ? source : scriptedDocument)
        } as Response;
      });
    });

    it('should inline the readable script in place of its script tag when a block is configured in JS', async () => {
      const text = textOf(await tool.execute({ blockId: 'tables/scripted/scripted' }));

      expect(text).toContain('<forge-table id="orders"></forge-table>\n```');
      expect(text).not.toContain('scripted.js');
      expect(text).toContain(`\`\`\`js\n${source}\n\`\`\``);
    });

    it('should not fetch a script for a block without one', async () => {
      const text = textOf(await tool.execute({ blockId: 'tables/data-table/data-table' }));

      expect(text).not.toContain('```js');
      expect(vi.mocked(fetch).mock.calls.map(([url]) => String(url))).not.toContainEqual(expect.stringContaining('.source.js'));
    });
  });

  describe('relevance cutoff', () => {
    beforeEach(() => {
      vi.spyOn(global, 'fetch').mockResolvedValue({ ok: true, json: () => Promise.resolve(mockManifest), text: () => Promise.resolve('') } as Response);
    });

    it('should drop weak matches and show a relevance score for searches', async () => {
      const text = (await tool.execute({ query: 'user profile card' })).content[0];
      const body = text.type === 'text' ? text.text : '';

      expect(body).toContain('Profile Card');
      expect(body).toContain('Score');
      expect(body).not.toContain('Data Table');
      expect(body).not.toContain('Showing');
    });
  });

  describe('error handling', () => {
    it('should throw error when manifest fetch fails', async () => {
      vi.spyOn(global, 'fetch').mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error'
      } as Response);

      await expect(tool.execute({})).rejects.toThrow('Failed to fetch blocks manifest');
    });
  });

  describe('manifest freshness', () => {
    const renamed = { ...mockManifest, blocks: mockManifest.blocks.map(block => ({ ...block, name: `${block.name} v2` })) };

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should serve the cached manifest and refresh it in the background when it is stale', async () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(mockManifest) } as Response);
      fetchSpy.mockResolvedValue({ ok: true, json: () => Promise.resolve(renamed) } as Response);

      await tool.execute({});
      vi.setSystemTime(Date.now() + 6 * 60 * 1000);
      const stale = await tool.execute({});
      await vi.waitFor(async () => expect(textOf(await tool.execute({}))).toContain('v2'));

      expect(textOf(stale)).not.toContain('v2');
    });

    it('should keep serving the cached manifest when a refresh fails', async () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(mockManifest) } as Response);
      fetchSpy.mockResolvedValue({ ok: false, status: 503, statusText: 'Service Unavailable' } as Response);

      await tool.execute({});
      vi.setSystemTime(Date.now() + 6 * 60 * 1000);
      await tool.execute({});
      await vi.waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(2));

      expect(textOf(await tool.execute({}))).toContain('Login Form');
    });

    it('should share one manifest request between concurrent calls on a cold cache', async () => {
      const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue({ ok: true, json: () => Promise.resolve(mockManifest) } as Response);

      const results = await Promise.all([tool.execute({}), tool.execute({ query: 'login' })]);

      expect(fetchSpy).toHaveBeenCalledTimes(1);
      expect(results.map(textOf).every(text => text.includes('Login Form'))).toBe(true);
    });

    it('should time out the manifest and block fetches', async () => {
      const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockManifest),
        text: () => Promise.resolve('<forge-card></forge-card>')
      } as Response);

      await tool.execute({ blockId: 'forms/login/login' });

      expect(fetchSpy).toHaveBeenCalledTimes(2);
      for (const [, init] of fetchSpy.mock.calls) {
        expect(init?.signal).toBeInstanceOf(AbortSignal);
      }
    });
  });
});
