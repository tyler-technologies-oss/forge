import { describe, it, expect } from 'vitest';
import { MARKUP_VALIDATION_META_KEY } from '../markup/validate-markup-tool.js';
import { PREVIEW_RESOURCE_URI, PreviewForgeUITool } from './preview-forge-ui-tool.js';

describe('PreviewForgeUITool', () => {
  const tool = new PreviewForgeUITool();

  it('should point MCP Apps hosts at the preview view', () => {
    expect(tool.getTool()._meta).toEqual({ ui: { resourceUri: PREVIEW_RESOURCE_URI }, 'ui/resourceUri': PREVIEW_RESOURCE_URI });
  });

  it('should give the model the report and the view the findings, without structured content', async () => {
    const result = await tool.execute({ html: '<forge-card><forge-buton>Save</forge-buton></forge-card>' });

    expect(result.content[0]).toMatchObject({ type: 'text', text: expect.stringContaining('forge-buton') });
    expect(result.structuredContent).toBeUndefined();
    expect(result._meta?.[MARKUP_VALIDATION_META_KEY]).toMatchObject({
      valid: false,
      elementCount: 2,
      errors: 1,
      issues: [expect.objectContaining({ rule: 'unknown-tag', tag: 'forge-buton', suggestions: expect.arrayContaining(['forge-button']) })]
    });
  });

  it('should report valid markup as valid', async () => {
    const result = await tool.execute({ html: '<forge-button variant="raised">Save</forge-button>' });

    expect(result._meta?.[MARKUP_VALIDATION_META_KEY]).toMatchObject({ valid: true, elementCount: 1, errors: 0, warnings: 0, issues: [] });
  });
});
