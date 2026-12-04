import { describe, it, expect, vi, afterEach } from 'vitest';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { ToolCallCache } from './tool-call-cache.js';

const result = (text: string): CallToolResult => ({ content: [{ type: 'text', text }] });

describe('ToolCallCache', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should give the same key when argument keys are in a different order', () => {
    const cache = new ToolCallCache();

    expect(cache.generateKey('tool', { a: 1, b: { c: 2, d: 3 } })).toBe(cache.generateKey('tool', { b: { d: 3, c: 2 }, a: 1 }));
  });

  it('should evict the least recently used entry when it is full', () => {
    const cache = new ToolCallCache({ maxEntries: 2 });
    cache.set('a', result('a'));
    cache.set('b', result('b'));
    cache.get('a');
    cache.set('c', result('c'));

    expect(cache.get('a')).toEqual(result('a'));
    expect(cache.get('b')).toBeUndefined();
    expect(cache.get('c')).toEqual(result('c'));
  });

  it('should drop an entry when it is older than the TTL', () => {
    vi.useFakeTimers();
    const cache = new ToolCallCache({ ttlMs: 1000 });
    cache.set('a', result('a'));

    vi.advanceTimersByTime(999);
    expect(cache.get('a')).toEqual(result('a'));

    vi.advanceTimersByTime(2);
    expect(cache.get('a')).toBeUndefined();
    expect(cache.getStats().size).toBe(0);
  });
});
