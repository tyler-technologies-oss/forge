import { describe, it, expect } from 'vitest';
import { createToolRegistry, isLegacyToolsEnabled, LEGACY_TOOL_NAMES } from './index.js';

const LEAN_TOOL_NAMES = [
  'plan_forge_ui',
  'get_forge_blocks',
  'find_components',
  'get_component_docs',
  'find_icons',
  'validate_markup',
  'get_forge_guidance',
  'get_design_tokens',
  'get_version_migration_guide'
];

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
});
