// Base interfaces and registry
export * from './tool-handler.js';
export * from './tool-registry.js';

// Component tools
export * from './components/get-component-docs-tool.js';
export * from './components/list-components-tool.js';
export * from './components/find-components-tool.js';
export * from './components/validate-component-api-tool.js';

// Usage and framework tools
export * from './usage/get-usage-guide-tool.js';
export * from './framework/setup-framework-tool.js';

// Migration tools
export * from './migrate/index.js';

// Design system tools
export * from './design-system/get-design-tokens-tool.js';
export * from './design-system/setup-typography-tool.js';
export * from './design-system/setup-icons-tool.js';
export * from './design-system/find-icons-tool.js';

// Blocks tools
export * from './blocks/index.js';

// Markup tools
export * from './markup/index.js';

// Plan tools
export * from './plan/index.js';

// Guidance tools
export * from './guidance/index.js';

// Preview tools
export * from './preview/preview-forge-ui-tool.js';

// Registry factory function
import { ToolRegistry } from './tool-registry.js';

// Component tools
import { ComponentDocumentationTool } from './components/get-component-docs-tool.js';
import { ListComponentsTool } from './components/list-components-tool.js';
import { SearchComponentsTool } from './components/find-components-tool.js';
import { ValidateComponentApiTool } from './components/validate-component-api-tool.js';

// Design system tools
import { DesignTokensTool } from './design-system/get-design-tokens-tool.js';
import { TypographySetupTool } from './design-system/setup-typography-tool.js';
import { IconsGuideTool } from './design-system/setup-icons-tool.js';
import { FindIconsTool } from './design-system/find-icons-tool.js';

// Usage and framework tools
import { UsageGuideTool } from './usage/get-usage-guide-tool.js';
import { FrameworkSetupTool } from './framework/setup-framework-tool.js';

// Migration tools
import { VersionMigrationTool } from './migrate/get-version-migration-tool.js';

// Blocks tools
import { GetBlocksTool } from './blocks/get-blocks-tool.js';

// Markup tools
import { ValidateMarkupTool } from './markup/validate-markup-tool.js';

// Plan tools
import { GenerateUIPlanTool } from './plan/generate-ui-plan-tool.js';
import { ValidateUIPlanTool } from './plan/validate-ui-plan-tool.js';
import { PlanForgeUITool } from './plan/plan-forge-ui-tool.js';

// Guidance tools
import { GetGuidanceTool } from './guidance/get-guidance-tool.js';

// Preview tools
import { PreviewForgeUITool } from './preview/preview-forge-ui-tool.js';

/** Tools replaced by plan_forge_ui, validate_markup, find_components, find_icons and get_forge_guidance, kept for plugins that still call them. */
export const LEGACY_TOOL_NAMES = [
  'generate_ui_plan',
  'validate_ui_plan',
  'list_components',
  'validate_component_api',
  'get_usage_guide',
  'setup_framework',
  'setup_icons',
  'setup_typography'
] as const;

/** `FORGE_MCP_LEGACY_TOOLS=false` drops the legacy tools; any other value, or none, keeps them. */
export const isLegacyToolsEnabled = (env: NodeJS.ProcessEnv = process.env): boolean => env.FORGE_MCP_LEGACY_TOOLS?.trim().toLowerCase() !== 'false';

export interface ToolRegistryOptions {
  legacyTools?: boolean;
}

/**
 * Create and configure the default tool registry with all available tools
 */
export function createToolRegistry({ legacyTools = isLegacyToolsEnabled() }: ToolRegistryOptions = {}): ToolRegistry {
  const registry = new ToolRegistry();

  registry.register(new PlanForgeUITool(), { cacheResults: false });
  registry.register(new GetBlocksTool());
  registry.register(new SearchComponentsTool());
  registry.register(new ComponentDocumentationTool());
  registry.register(new FindIconsTool());
  // Keyed on the whole page's markup, so a cached result is almost never reused.
  registry.register(new ValidateMarkupTool(), { cacheResults: false });
  registry.register(new PreviewForgeUITool(), { cacheResults: false });
  // Guidance comes live from the docs site, which has its own cache.
  registry.register(new GetGuidanceTool(), { cacheResults: false });
  registry.register(new DesignTokensTool());
  registry.register(new VersionMigrationTool());

  if (legacyTools) {
    registry.register(new GenerateUIPlanTool(), { cacheResults: false, replacedBy: 'plan_forge_ui' });
    registry.register(new ValidateUIPlanTool(), { replacedBy: 'validate_markup' });
    registry.register(new ListComponentsTool(), { replacedBy: 'find_components' });
    registry.register(new ValidateComponentApiTool(), { replacedBy: 'validate_markup' });
    registry.register(new UsageGuideTool(), { replacedBy: 'get_forge_guidance' });
    registry.register(new FrameworkSetupTool(), { replacedBy: 'get_forge_guidance' });
    registry.register(new IconsGuideTool(), { replacedBy: 'find_icons' });
    registry.register(new TypographySetupTool(), { replacedBy: 'get_forge_guidance' });
  }

  return registry;
}
