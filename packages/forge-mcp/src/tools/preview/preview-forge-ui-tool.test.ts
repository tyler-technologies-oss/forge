import { describe, it, expect } from 'vitest';
import { PREVIEW_RESOURCE_URI, PreviewForgeUITool } from './preview-forge-ui-tool.js';

describe('PreviewForgeUITool', () => {
  const tool = new PreviewForgeUITool();

  it('should point MCP Apps hosts at the preview view', () => {
    expect(tool.getTool()._meta).toEqual({ ui: { resourceUri: PREVIEW_RESOURCE_URI }, 'ui/resourceUri': PREVIEW_RESOURCE_URI });
  });

  it('should return the validation counts for the view and the report for the model', async () => {
    const result = await tool.execute({ html: '<forge-card><forge-buton>Save</forge-buton></forge-card>' });

    expect(result.structuredContent).toEqual({ validation: { valid: false, elementCount: 2, errors: 1, warnings: 0 } });
    expect(result.content[0]).toMatchObject({ type: 'text', text: expect.stringContaining('forge-buton') });
  });

  it('should report valid markup as valid', async () => {
    const result = await tool.execute({ html: '<forge-button variant="raised">Save</forge-button>' });

    expect(result.structuredContent).toEqual({ validation: { valid: true, elementCount: 1, errors: 0, warnings: 0 } });
  });
});
