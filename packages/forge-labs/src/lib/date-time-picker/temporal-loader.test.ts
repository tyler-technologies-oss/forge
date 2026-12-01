import { afterEach, describe, expect, it, vi } from 'vitest';
import { toPublicValue } from './date-time-picker-utils.js';
import type { TemporalNamespace } from './temporal-loader.js';

const warmed = vi.hoisted(() => ({ calls: 0 }));

// Counts how often the components ask for the polyfill. A fresh-query import below keeps the real loader.
vi.mock('./temporal-loader.js', async importOriginal => {
  const original = await importOriginal<typeof import('./temporal-loader.js')>();
  return {
    ...original,
    ensureTemporal: (...args: Parameters<typeof original.ensureTemporal>) => {
      warmed.calls++;
      return original.ensureTemporal(...args);
    }
  };
});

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
    vi.stubGlobal('Temporal', fakeTemporal());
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

  it('should warn that values stay ISO strings when the polyfill fails to load', async () => {
    vi.stubGlobal('Temporal', undefined);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { ensureTemporal } = await importFreshLoader();

    await ensureTemporal(() => Promise.reject(new Error('network down')));

    expect(warn).toHaveBeenCalledOnce();
    expect(String(warn.mock.calls[0][0])).toContain('ISO');
    warn.mockRestore();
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

describe('components that warm the polyfill', () => {
  type Tag = 'forge-date-time-picker' | 'forge-date-time-field';

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  async function updatesAfterConnecting(tag: Tag, valueMode: 'temporal' | 'iso'): Promise<number> {
    await import('./index.js');
    await import('../date-time-field/index.js');
    const element = document.createElement(tag);
    element.setAttribute('value-mode', valueMode);
    const performUpdate = vi.spyOn(element as unknown as { performUpdate: () => void }, 'performUpdate');
    document.body.append(element);
    await (element as unknown as { updateComplete: Promise<boolean> }).updateComplete;
    await new Promise(resolve => setTimeout(resolve, 50));
    element.remove();
    return performUpdate.mock.calls.length;
  }

  it.each(['forge-date-time-picker', 'forge-date-time-field'] as const)(
    'should not update %s again for the polyfill when Temporal already exists',
    async tag => {
      const withoutTemporal = await updatesAfterConnecting(tag, 'iso');

      expect(await updatesAfterConnecting(tag, 'temporal')).toBe(withoutTemporal);
    }
  );

  it.each(['forge-date-time-picker', 'forge-date-time-field'] as const)('should not update %s again after a missing polyfill has loaded', async tag => {
    const withoutTemporal = await updatesAfterConnecting(tag, 'iso');
    vi.stubGlobal('Temporal', undefined);

    expect(await updatesAfterConnecting(tag, 'temporal')).toBe(withoutTemporal);
  });

  it.each(['forge-date-time-picker', 'forge-date-time-field'] as const)(
    'should load the polyfill when a connected %s switches to value-mode temporal',
    async tag => {
      await import('./index.js');
      await import('../date-time-field/index.js');
      const element = document.createElement(tag);
      element.setAttribute('value-mode', 'iso');
      document.body.append(element);
      await (element as unknown as { updateComplete: Promise<boolean> }).updateComplete;
      warmed.calls = 0;

      element.setAttribute('value-mode', 'temporal');
      await (element as unknown as { updateComplete: Promise<boolean> }).updateComplete;
      element.remove();

      expect(warmed.calls).toBeGreaterThan(0);
    }
  );

  it.each(['forge-date-time-picker', 'forge-date-time-field'] as const)(
    'should not load the polyfill for a %s that stays out of value-mode temporal',
    async tag => {
      await import('./index.js');
      await import('../date-time-field/index.js');
      warmed.calls = 0;
      const element = document.createElement(tag);
      element.setAttribute('value-mode', 'iso');
      document.body.append(element);
      await (element as unknown as { updateComplete: Promise<boolean> }).updateComplete;
      element.remove();

      expect(warmed.calls).toBe(0);
    }
  );
});
