import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { REMOTE_CACHE_TTL_MS } from './remote-data-settings.js';

const DEFAULT_MAX_ENTRIES = 500;

export interface ToolCallCacheOptions {
  maxEntries?: number;
  ttlMs?: number;
}

interface CacheEntry {
  result: CallToolResult;
  storedAt: number;
}

/**
 * Process-wide cache of tool results, so repeated calls with the same arguments skip the work.
 *
 * It's bounded: the least recently used entry is evicted past `maxEntries`, and entries expire
 * after `ttlMs` so remote content (blocks, icons) can change while the server runs.
 */
export class ToolCallCache {
  private readonly _cache = new Map<string, CacheEntry>();
  private readonly _maxEntries: number;
  private readonly _ttlMs: number;
  private _hits = 0;
  private _misses = 0;

  constructor({ maxEntries = DEFAULT_MAX_ENTRIES, ttlMs = REMOTE_CACHE_TTL_MS }: ToolCallCacheOptions = {}) {
    this._maxEntries = maxEntries;
    this._ttlMs = ttlMs;
  }

  /** A key from the tool name and its arguments, stable across argument key order. */
  public generateKey(toolName: string, args: Record<string, unknown>): string {
    return `${toolName}:${JSON.stringify(this._sortObject(args))}`;
  }

  /** The cached result for a key, or undefined when it's missing or expired. */
  public get(key: string): CallToolResult | undefined {
    const entry = this._cache.get(key);
    if (!entry || Date.now() - entry.storedAt > this._ttlMs) {
      this._cache.delete(key);
      this._misses++;
      return undefined;
    }
    // Re-inserting moves the key to the end, so Map order tracks recency.
    this._cache.delete(key);
    this._cache.set(key, entry);
    this._hits++;
    return entry.result;
  }

  public set(key: string, result: CallToolResult): void {
    this._cache.delete(key);
    this._cache.set(key, { result, storedAt: Date.now() });
    while (this._cache.size > this._maxEntries) {
      const oldest = this._cache.keys().next().value as string;
      this._cache.delete(oldest);
    }
  }

  public clear(): void {
    this._cache.clear();
    this._hits = 0;
    this._misses = 0;
  }

  public getStats(): { size: number; hits: number; misses: number } {
    return {
      size: this._cache.size,
      hits: this._hits,
      misses: this._misses
    };
  }

  private _sortObject(obj: unknown): unknown {
    if (obj === null || typeof obj !== 'object') {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map(item => this._sortObject(item));
    }

    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(obj as Record<string, unknown>).sort()) {
      sorted[key] = this._sortObject((obj as Record<string, unknown>)[key]);
    }
    return sorted;
  }
}

let toolCallCacheInstance: ToolCallCache | null = null;

/** The process-wide tool call cache, shared by every registry (the HTTP server builds one per request). */
export function getToolCallCache(): ToolCallCache {
  if (!toolCallCacheInstance) {
    toolCallCacheInstance = new ToolCallCache();
  }
  return toolCallCacheInstance;
}
