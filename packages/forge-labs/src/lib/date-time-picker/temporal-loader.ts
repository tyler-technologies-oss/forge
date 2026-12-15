import type { Temporal } from 'temporal-polyfill';

/** Minimal runtime shape of the global `Temporal` namespace this component relies on. */
export interface TemporalNamespace {
  PlainDateTime: {
    from(item: string): Temporal.PlainDateTime;
  };
}

let temporalLoad: Promise<void> | null = null;

/** Returns the global `Temporal` namespace if present (native or already polyfilled), else `undefined`. */
export function getTemporal(): TemporalNamespace | undefined {
  return (globalThis as { Temporal?: TemporalNamespace }).Temporal;
}

/**
 * Lazily loads `temporal-polyfill` (installing the global `Temporal`) exactly once, caching the
 * import promise. Resolves immediately when `Temporal` already exists. A failed load is not cached
 * so a later call can retry. `load` stands in for the polyfill import so the caching can be tested.
 */
export function ensureTemporal(load: () => Promise<unknown> = () => import('temporal-polyfill/global')): Promise<void> {
  if (getTemporal()) {
    return Promise.resolve();
  }
  if (!temporalLoad) {
    temporalLoad = load()
      .then(() => undefined)
      .catch((error: unknown) => {
        temporalLoad = null;
        console.warn('forge-date-time: the Temporal polyfill failed to load, so values stay ISO strings until it loads.', error);
      });
  }
  return temporalLoad;
}
