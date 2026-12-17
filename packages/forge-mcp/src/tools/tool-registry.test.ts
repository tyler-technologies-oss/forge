import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CallToolResult, ProtocolError, ProtocolErrorCode, Tool } from '@modelcontextprotocol/server';
import { ToolRegistry } from './tool-registry.js';
import { ToolHandler, ToolInput } from './tool-handler.js';

const echoTool: Tool = {
  name: 'echo',
  title: 'Echo',
  description: 'Echoes its input.',
  inputSchema: {
    type: 'object',
    properties: {
      text: { type: 'string' },
      limit: { type: 'number', minimum: 1 }
    },
    required: ['text']
  }
};

const textOf = (result: CallToolResult): string => (result.content[0]?.type === 'text' ? result.content[0].text : '');

const createHandler = (tool: Tool, execute: (args: ToolInput) => Promise<CallToolResult>): ToolHandler & { execute: ReturnType<typeof vi.fn> } => ({
  getTool: () => tool,
  execute: vi.fn(execute)
});

describe('ToolRegistry', () => {
  let registry: ToolRegistry;

  beforeEach(() => {
    registry = new ToolRegistry();
    registry.clearCache();
  });

  it('should throw an InvalidParams protocol error when the tool is unknown', async () => {
    const error = await registry.execute('missing_tool', {}).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ProtocolError);
    expect((error as ProtocolError).code).toBe(ProtocolErrorCode.InvalidParams);
  });

  it('should return an isError result when the tool throws', async () => {
    registry.register(
      createHandler(echoTool, async () => {
        throw new Error('Block not found: "x"');
      })
    );

    const result = await registry.execute('echo', { text: 'hi' });

    expect(result.isError).toBe(true);
    expect(textOf(result)).toBe('Block not found: "x"');
  });

  it('should return an isError result without running the tool when arguments do not match the schema', async () => {
    const handler = createHandler(echoTool, async ({ text }) => ({ content: [{ type: 'text', text }] }));
    registry.register(handler);

    const wrongType = await registry.execute('echo', { text: 'hi', limit: 'abc' });
    const missing = await registry.execute('echo', {});

    expect(wrongType.isError).toBe(true);
    expect(textOf(wrongType)).toContain('limit');
    expect(missing.isError).toBe(true);
    expect(textOf(missing)).toContain('text');
    expect(handler.execute).not.toHaveBeenCalled();
  });

  it('should show how to call the tool when arguments do not match the schema', async () => {
    registry.register(createHandler(echoTool, async () => ({ content: [] })));

    const result = await registry.execute('echo', { tag: 'hi' });

    expect(textOf(result)).toContain('Call echo(text: string, limit?: number).');
  });

  it('should reuse a successful result for a repeat call when the tool is cacheable', async () => {
    const handler = createHandler(echoTool, async ({ text }) => ({ content: [{ type: 'text', text }] }));
    registry.register(handler);

    await registry.execute('echo', { text: 'hi' });
    const repeat = await registry.execute('echo', { text: 'hi' });

    expect(textOf(repeat)).toBe('hi');
    expect(handler.execute).toHaveBeenCalledTimes(1);
  });

  it('should run the tool again when the previous call failed', async () => {
    const handler = createHandler(echoTool, async () => {
      throw new Error('Failed to fetch');
    });
    registry.register(handler);

    await registry.execute('echo', { text: 'hi' });
    await registry.execute('echo', { text: 'hi' });

    expect(handler.execute).toHaveBeenCalledTimes(2);
  });

  it('should run the tool every time when caching is off', async () => {
    const handler = createHandler(echoTool, async ({ text }) => ({ content: [{ type: 'text', text }] }));
    registry.register(handler, { cacheResults: false });

    await registry.execute('echo', { text: 'hi' });
    await registry.execute('echo', { text: 'hi' });

    expect(handler.execute).toHaveBeenCalledTimes(2);
  });

  it('should list tools with read-only annotations and their title', () => {
    registry.register(createHandler(echoTool, async () => ({ content: [] })));

    expect(registry.getTools()[0].annotations).toEqual({ title: 'Echo', readOnlyHint: true, idempotentHint: true, openWorldHint: false });
  });

  it('should mark the description deprecated when the tool has a replacement', () => {
    registry.register(
      createHandler(echoTool, async () => ({ content: [] })),
      { replacedBy: 'shout' }
    );

    expect(registry.getTools()[0].description).toBe('Deprecated: use shout. Echoes its input.');
  });
});
