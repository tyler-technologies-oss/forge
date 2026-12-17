import { describe, it, expect, vi, afterEach } from 'vitest';
import { CallToolResult } from '@modelcontextprotocol/server';
import { createToolRegistry, isLegacyToolsEnabled, LEGACY_TOOL_NAMES } from './index.js';

const LEAN_TOOL_NAMES = [
  'plan_forge_ui',
  'get_forge_blocks',
  'find_components',
  'get_component_docs',
  'find_icons',
  'validate_markup',
  'preview_forge_ui',
  'get_forge_guidance',
  'get_design_tokens',
  'get_version_migration_guide'
];

const textOf = (result: CallToolResult): string => (result.content[0].type === 'text' ? result.content[0].text : '');

const toolNames = (legacyTools: boolean): string[] =>
  createToolRegistry({ legacyTools })
    .getTools()
    .map(tool => tool.name)
    .sort();

describe('createToolRegistry', () => {
  it('should register only the lean tool set when legacy tools are off', () => {
    expect(toolNames(false)).toEqual([...LEAN_TOOL_NAMES].sort());
  });

  it('should also register the legacy tools when they are on', () => {
    expect(toolNames(true)).toEqual([...LEAN_TOOL_NAMES, ...LEGACY_TOOL_NAMES].sort());
  });

  it('should give every tool a title and read-only annotations', () => {
    for (const tool of createToolRegistry({ legacyTools: true }).getTools()) {
      expect(tool.title, tool.name).toBeTruthy();
      expect(tool.annotations, tool.name).toMatchObject({ title: tool.title, readOnlyHint: true, idempotentHint: true, openWorldHint: false });
    }
  });

  it('should mark only the legacy tools deprecated, naming a lean replacement', () => {
    const tools = createToolRegistry({ legacyTools: true }).getTools();

    for (const tool of tools) {
      const replacement = /^Deprecated: use (\w+)\./.exec(tool.description ?? '')?.[1];
      if ((LEGACY_TOOL_NAMES as readonly string[]).includes(tool.name)) {
        expect(LEAN_TOOL_NAMES, tool.name).toContain(replacement);
      } else {
        expect(replacement, tool.name).toBeUndefined();
      }
    }
  });

  it('should keep legacy tools unless FORGE_MCP_LEGACY_TOOLS is false', () => {
    expect(isLegacyToolsEnabled({})).toBe(true);
    expect(isLegacyToolsEnabled({ FORGE_MCP_LEGACY_TOOLS: 'true' })).toBe(true);
    expect(isLegacyToolsEnabled({ FORGE_MCP_LEGACY_TOOLS: 'FALSE ' })).toBe(false);
  });

  describe('argument validation and caching', () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('should reject a get_forge_blocks limit below 1', async () => {
      const result = await createToolRegistry({ legacyTools: false }).execute('get_forge_blocks', { limit: 0 });

      expect(result.isError).toBe(true);
      expect(textOf(result)).toContain('limit');
    });

    it('should reject validate_markup without html, showing the call shape', async () => {
      const result = await createToolRegistry({ legacyTools: false }).execute('validate_markup', { markup: '<forge-button></forge-button>' });

      expect(result.isError).toBe(true);
      expect(textOf(result)).toContain('Call validate_markup(html: string');
    });

    it('should not cache validate_markup results', async () => {
      vi.spyOn(global, 'fetch').mockRejectedValue(new Error('offline'));
      const registry = createToolRegistry({ legacyTools: false });
      registry.clearCache();

      const result = await registry.execute('validate_markup', { html: '<div style="padding: 4px"></div>' });

      expect(result.isError).toBeFalsy();
      expect(registry.getCacheStats().size).toBe(0);
    });
  });
});
