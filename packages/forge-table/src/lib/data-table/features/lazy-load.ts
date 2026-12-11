const pending = new Set<Promise<unknown>>();

/**
 * Tracks a module that the table loads when it first needs it, so that `updateComplete` waits for it and the table has what it asked for by then.
 */
export function trackLoad<T>(load: Promise<T>): Promise<T> {
  pending.add(load);
  const done = (): void => {
    pending.delete(load);
  };
  load.then(done, done);
  return load;
}

/**
 * Resolves once every tracked load has settled, including the ones that start while it waits.
 */
export async function whenLoaded(): Promise<void> {
  while (pending.size) {
    await Promise.allSettled([...pending]);
  }
}

export const hasPendingLoads = (): boolean => pending.size > 0;
