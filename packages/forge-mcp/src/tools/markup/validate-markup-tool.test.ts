import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ValidateMarkupTool } from './validate-markup-tool.js';

const textOf = (result: Awaited<ReturnType<ValidateMarkupTool['execute']>>): string => (result.content[0].type === 'text' ? result.content[0].text : '');

describe('ValidateMarkupTool', () => {
  const tool = new ValidateMarkupTool();

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(global, 'fetch').mockRejectedValue(new Error('offline'));
  });

  it('should group design rule problems by rule when the markup breaks one', async () => {
    const text = textOf(await tool.execute({ html: '<div style="padding: 4px"></div>' }));

    expect(text).toContain('no-inline-style (1)');
  });
});
