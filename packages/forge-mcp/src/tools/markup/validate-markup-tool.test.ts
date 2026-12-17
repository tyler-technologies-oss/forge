import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MARKUP_VALIDATION_META_KEY, ValidateMarkupTool } from './validate-markup-tool.js';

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

  it('should return the findings as data in _meta, leaving the report as the only content', async () => {
    const result = await tool.execute({ html: '<div style="padding: 4px"></div>' });

    expect(result.structuredContent).toBeUndefined();
    expect(result.content).toHaveLength(1);
    expect(result._meta?.[MARKUP_VALIDATION_META_KEY]).toMatchObject({
      valid: false,
      errors: 1,
      issues: [expect.objectContaining({ rule: 'no-inline-style', severity: 'error', line: 1, fix: expect.any(String), topic: expect.any(String) })]
    });
  });

  it('should return empty findings when the markup has no Forge elements', async () => {
    const result = await tool.execute({ html: '<p>Hello</p>' });

    expect(result._meta?.[MARKUP_VALIDATION_META_KEY]).toEqual({ valid: true, elementCount: 0, errors: 0, warnings: 0, tags: [], issues: [] });
  });
});
