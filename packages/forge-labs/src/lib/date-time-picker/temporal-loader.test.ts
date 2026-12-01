import { afterEach, describe, expect, it, vi } from 'vitest';
import { toPublicValue } from './date-time-picker-utils.js';
import type { TemporalNamespace } from './temporal-loader.js';

type LoaderModule = typeof import('./temporal-loader.js');

let freshLoaderCount = 0;

// Each import gets its own module instance, and so its own cached load, through a distinct query.
async function importFreshLoader(): Promise<LoaderModule> {
  return (await import(/* @vite-ignore */ `./temporal-loader.js?fresh=${++freshLoaderCount}`)) as LoaderModule;
}

const fakeTemporal = (): TemporalNamespace => ({ PlainDateTime: { from: (iso: string) => ({ toString: () => `temporal:${iso}` }) as never } });

describe('temporal loader', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should resolve without loading the polyfill when Temporal already exists', async () => {
    const { ensureTemporal, getTemporal } = await importFreshLoader();
    const load = vi.fn(() => Promise.resolve());
    expect(getTemporal()).toBeDefined();

    await ensureTemporal(load);

    expect(load).not.toHaveBeenCalled();
  });

  it('should load the polyfill once when Temporal is missing, however many callers ask', async () => {
    vi.stubGlobal('Temporal', undefined);
    const { ensureTemporal } = await importFreshLoader();
    const load = vi.fn(async () => {
      vi.stubGlobal('Temporal', fakeTemporal());
    });

    await Promise.all([ensureTemporal(load), ensureTemporal(load)]);
    await ensureTemporal(load);

    expect(load).toHaveBeenCalledTimes(1);
  });

  it('should retry the load on a later call after the polyfill fails to load', async () => {
    vi.stubGlobal('Temporal', undefined);
    const { ensureTemporal, getTemporal } = await importFreshLoader();
    const failing = vi.fn(() => Promise.reject(new Error('network down')));
    const working = vi.fn(async () => {
      vi.stubGlobal('Temporal', fakeTemporal());
    });

    await ensureTemporal(failing);
    expect(getTemporal()).toBeUndefined();

    await ensureTemporal(working);

    expect(failing).toHaveBeenCalledTimes(1);
    expect(working).toHaveBeenCalledTimes(1);
    expect(getTemporal()).toBeDefined();
  });

  it('should load the real polyfill by default when Temporal is missing', async () => {
    vi.stubGlobal('Temporal', undefined);
    const { ensureTemporal, getTemporal } = await importFreshLoader();

    await ensureTemporal();

    expect(getTemporal()).toBeDefined();
  });
});

describe('public value before and after the polyfill loads', () => {
  const NOON = new Date(2025, 5, 12, 12, 30);

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should return the ISO string while Temporal is missing', () => {
    vi.stubGlobal('Temporal', undefined);

    expect(toPublicValue(NOON, 'temporal', false)).toBe('2025-06-12T12:30');
  });

  it('should return a Temporal value once Temporal exists', () => {
    vi.stubGlobal('Temporal', fakeTemporal());

    expect(String(toPublicValue(NOON, 'temporal', false))).toBe('temporal:2025-06-12T12:30:00');
  });
});
