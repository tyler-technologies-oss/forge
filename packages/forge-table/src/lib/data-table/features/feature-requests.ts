import type { FeatureName } from './feature-set.js';

interface FeatureRequestTarget {
  requestUpdate(): void;
}

const requestsByTable = new WeakMap<object, Map<object, ReadonlySet<FeatureName>>>();

/**
 * Asks a table to register features for an element that works with it, such as the toolbar, the tool panel or the search field, so the table has what they
 * offer before anyone uses it. Asking again with another list replaces the earlier one.
 *
 * It is how an element outside the table opts into features. The table registers a feature once and keeps it, so `releaseTableFeatures` only forgets
 * the request.
 */
export function requestTableFeatures(table: FeatureRequestTarget, owner: object, features: Iterable<FeatureName>): void {
  const owners = requestsByTable.get(table) ?? new Map<object, ReadonlySet<FeatureName>>();
  const next = new Set(features);
  const current = owners.get(owner);
  if (current && current.size === next.size && [...next].every(name => current.has(name))) {
    return;
  }

  owners.set(owner, next);
  requestsByTable.set(table, owners);
  table.requestUpdate();
}

/**
 * Forgets the features an element asked a table for.
 */
export function releaseTableFeatures(table: object, owner: object): void {
  requestsByTable.get(table)?.delete(owner);
}

/**
 * The features that elements asked the table for, all of them together.
 */
export function getRequestedFeatures(table: object): ReadonlySet<FeatureName> {
  const owners = requestsByTable.get(table);
  return new Set(owners ? [...owners.values()].flatMap(features => [...features]) : []);
}
