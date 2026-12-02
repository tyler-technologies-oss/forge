import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ValidateMarkupTool } from './validate-markup-tool.js';

const textOf = (result: Awaited<ReturnType<ValidateMarkupTool['execute']>>): string => (result.content[0].type === 'text' ? result.content[0].text : '');

describe('ValidateMarkupTool', () => {
  const tool = new ValidateMarkupTool();

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(global, 'fetch').mockRejectedValue(new Error('offline'));
  });

  it('should accept markup as an alias for html', async () => {
    const text = textOf(await tool.execute({ markup: '<div style="padding: 4px"></div>' } as never));

    expect(text).toContain('no-inline-style (1)');
  });

  it('should explain how to pass the markup when it is missing', async () => {
    await expect(tool.execute({ file: 'index.html' } as never)).rejects.toThrow('validate_markup(html: "<the whole page>")');
  });
});
