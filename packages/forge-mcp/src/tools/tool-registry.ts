import { Tool, CallToolResult, ProtocolError, ProtocolErrorCode, ToolAnnotations } from '@modelcontextprotocol/server';
import { AjvJsonSchemaValidator } from '@modelcontextprotocol/server/validators/ajv';
import type { JsonSchemaType, JsonSchemaValidator } from '@modelcontextprotocol/server';
import { ToolHandler, ToolInput } from './tool-handler.js';
import { getToolCallCache, ToolCallCache } from '../services/tool-call-cache.js';

export interface ToolRegistrationOptions {
  /** Cache results across calls (default true). Disable for tools whose content changes while the server runs, or whose arguments rarely repeat. */
  cacheResults?: boolean;
  /** Marks the tool deprecated in its description, pointing callers at this replacement. */
  replacedBy?: string;
}

/**
 * Every Forge tool only reads Forge's own docs, blocks, icons, tokens and package manifests, so the same
 * hints apply to all of them. Some fetch from the docs site, the icon CDN or npm, but those are fixed
 * first-party sources, not an open world of entities like web search, so `openWorldHint` is false.
 */
const DEFAULT_ANNOTATIONS: ToolAnnotations = {
  readOnlyHint: true,
  idempotentHint: true,
  openWorldHint: false
};

const schemaValidator = new AjvJsonSchemaValidator();
// Compiled once per schema for the process; the HTTP server builds a registry per request.
const argValidators = new Map<string, JsonSchemaValidator<ToolInput>>();

const getArgValidator = ({ inputSchema }: Tool): JsonSchemaValidator<ToolInput> => {
  const key = JSON.stringify(inputSchema);
  let validator = argValidators.get(key);
  if (!validator) {
    validator = schemaValidator.getValidator<ToolInput>(inputSchema as JsonSchemaType);
    argValidators.set(key, validator);
  }
  return validator;
};

interface PropertySchema {
  type?: string;
  enum?: unknown[];
  items?: PropertySchema;
}

const describeType = (schema: PropertySchema = {}): string => {
  if (schema.enum) {
    return schema.enum.map(value => JSON.stringify(value)).join(' | ');
  }
  return schema.type === 'array' ? `[${describeType(schema.items)}]` : (schema.type ?? 'any');
};

/** How to call a tool, from its schema, e.g. `find_icons(query?: string, limit?: number)`. */
const describeCall = ({ name, inputSchema }: Tool): string => {
  const required = new Set(inputSchema.required ?? []);
  const params = Object.entries((inputSchema.properties ?? {}) as Record<string, PropertySchema>)
    .sort(([a], [b]) => Number(required.has(b)) - Number(required.has(a)))
    .map(([param, schema]) => `${param}${required.has(param) ? '' : '?'}: ${describeType(schema)}`);
  return `${name}(${params.join(', ')})`;
};

const errorResult = (message: string): CallToolResult => ({
  content: [{ type: 'text', text: message }],
  isError: true
});

/**
 * Registers the Forge tools and runs them for the MCP protocol.
 *
 * Failures inside a tool, including arguments that don't match its `inputSchema`, come back as
 * `isError` results the model can read and correct. Only an unknown tool name is a protocol error.
 */
export class ToolRegistry {
  private readonly _handlers = new Map<string, ToolHandler>();
  private readonly _tools = new Map<string, Tool>();
  private readonly _uncachedTools = new Set<string>();
  private readonly _cache: ToolCallCache = getToolCallCache();

  public register<TInput extends ToolInput>(handler: ToolHandler<TInput>, { cacheResults = true, replacedBy }: ToolRegistrationOptions = {}): void {
    const tool = handler.getTool();
    const description = replacedBy ? `Deprecated: use ${replacedBy}. ${tool.description ?? ''}`.trim() : tool.description;
    this._handlers.set(tool.name, handler as ToolHandler);
    this._tools.set(tool.name, {
      ...tool,
      description,
      annotations: { title: tool.title, ...DEFAULT_ANNOTATIONS, ...tool.annotations }
    });
    if (!cacheResults) {
      this._uncachedTools.add(tool.name);
    }
  }

  public getTools(): Tool[] {
    return [...this._tools.values()];
  }

  /**
   * Run a tool by name. Results from cacheable tools are reused for repeat calls; error results never are.
   * @throws ProtocolError (InvalidParams) when no tool has this name
   */
  public async execute(name: string, args: ToolInput | undefined): Promise<CallToolResult> {
    const handler = this._handlers.get(name);
    const tool = this._tools.get(name);
    if (!handler || !tool) {
      throw new ProtocolError(ProtocolErrorCode.InvalidParams, `Unknown tool: ${name}. Available tools: ${[...this._tools.keys()].join(', ')}`);
    }

    const normalizedArgs = args ?? {};
    const validation = getArgValidator(tool)(normalizedArgs);
    if (!validation.valid) {
      return errorResult(`Invalid arguments for ${name}: ${validation.errorMessage}. Call ${describeCall(tool)}.`);
    }

    if (this._uncachedTools.has(name)) {
      return this._run(handler, normalizedArgs);
    }

    const cacheKey = this._cache.generateKey(name, normalizedArgs);
    const cached = this._cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    const result = await this._run(handler, normalizedArgs);
    if (!result.isError) {
      this._cache.set(cacheKey, result);
    }
    return result;
  }

  public clearCache(): void {
    this._cache.clear();
  }

  public getCacheStats(): { size: number; hits: number; misses: number } {
    return this._cache.getStats();
  }

  private async _run(handler: ToolHandler, args: ToolInput): Promise<CallToolResult> {
    try {
      return await handler.execute(args);
    } catch (error) {
      return errorResult(error instanceof Error ? error.message : String(error));
    }
  }
}
