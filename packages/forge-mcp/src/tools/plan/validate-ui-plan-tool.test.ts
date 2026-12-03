/* eslint-disable camelcase -- plan JSON keys (page_type, spacing_scale, etc.) are the documented on-wire schema. */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ValidateUIPlanTool } from './validate-ui-plan-tool.js';
import { _resetBlocksManifestCacheForTests } from '../../services/blocks-manifest-service.js';

vi.mock('../../services/cem-loader.js', () => ({
  getCEMLoader: vi.fn(() => ({
    isLoaded: vi.fn(() => true),
    loadCEM: vi.fn().mockResolvedValue(undefined),
    getComponentTagNames: vi.fn(() => ['forge-app-bar', 'forge-drawer', 'forge-card', 'forge-toolbar'])
  }))
}));

vi.mock('../../services/icon-search-service.js', () => ({
  getIconSearchService: vi.fn(() => ({
    searchIcons: vi.fn().mockResolvedValue([])
  }))
}));

describe('ValidateUIPlanTool', () => {
  let tool: ValidateUIPlanTool;

  beforeEach(() => {
    tool = new ValidateUIPlanTool();
    vi.restoreAllMocks();
    _resetBlocksManifestCacheForTests();
  });

  it('renders a valid result with no errors block', async () => {
    const result = await tool.execute({
      plan: {
        page_type: 'dashboard',
        regions: {
          header: { component: 'forge-app-bar' }
        },
        typography: {},
        spacing_scale: 'tokens-only',
        icons: []
      }
    });
    const text = result.content[0].type === 'text' ? result.content[0].text : '';

    expect(text).toContain('**Valid:** ✅ true');
    expect(text).not.toContain('## Errors');
    expect(text).toContain('Proceed: call `get_forge_blocks`');
  });

  it('renders errors with hints and a machine-readable JSON block', async () => {
    const result = await tool.execute({
      plan: JSON.stringify({
        page_type: 'not-a-real-type',
        regions: {
          header: { component: 'forge-nonexistent' }
        },
        typography: {},
        spacing_scale: 'tokens-only',
        icons: []
      })
    });
    const text = result.content[0].type === 'text' ? result.content[0].text : '';

    expect(text).toContain('**Valid:** ❌ false');
    expect(text).toContain('## Errors');
    expect(text).toContain('page_type');
    expect(text).toContain('*Hint:*');
    expect(text).toContain('```json');
    expect(text).toContain('"valid": false');
  });
});

describe('ValidateUIPlanTool composition rules', () => {
  const tool = new ValidateUIPlanTool();
  const validate = async (plan: unknown): Promise<string> => {
    const result = await tool.execute({ plan: plan as any });
    return result.content[0].type === 'text' ? result.content[0].text : '';
  };
  const basePlan = {
    page_type: 'single-feature',
    spacing_scale: 'tokens-only',
    icons: [] as string[]
  };

  it('should pass when a heading sits above a card and the card is the main region', async () => {
    const text = await validate({
      ...basePlan,
      regions: { page_header: { component: 'h2' }, main: { component: 'forge-card' } },
      typography: { page_title: 'text-heading4', section_headings: 'text-heading3' }
    });

    expect(text).toContain('**Valid:** ✅ true');
  });

  it('should fail with one clear error when a card child is assigned the page title role', async () => {
    const text = await validate({
      ...basePlan,
      regions: { main: { component: 'forge-card', children: [{ component: 'forge-toolbar', heading: 'text-heading4' }] } },
      typography: { page_title: 'text-heading4' }
    });

    expect(text).toContain('**Valid:** ❌ false');
    expect(text).toContain('regions.main.children[0].heading');
    expect(text).toContain('Plan has 1 issue.');
  });

  it('should allow card children to use the section heading role', async () => {
    const text = await validate({
      ...basePlan,
      regions: { main: { component: 'forge-card', children: [{ component: 'forge-toolbar', heading: 'text-heading3' }] } },
      typography: { page_title: 'text-heading4', section_headings: 'text-heading3' }
    });

    expect(text).toContain('**Valid:** ✅ true');
  });

  it('should report every problem in a single response', async () => {
    const text = await validate({
      page_type: 'nope',
      spacing_scale: 'pixels',
      regions: {
        main: { component: 'forge-card', children: [{ component: 'forge-nonexistent', heading: 'text-heading4' }] },
        sidebar: { component: 'forge-drawer' }
      },
      typography: { page_title: 'text-heading4', body: 'text-body9' },
      icons: []
    });

    for (const path of [
      'page_type',
      'spacing_scale',
      'typography.body',
      'regions.sidebar',
      'regions.main.children[0].component',
      'regions.main.children[0].heading'
    ]) {
      expect(text).toContain(`\`${path}\``);
    }
  });
});
