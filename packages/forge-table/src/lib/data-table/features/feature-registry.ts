import type { FeatureName } from './feature-set.js';

/**
 * The slots of TanStack's `tableFeatures()` that a feature adds: its feature objects, row models and function registries.
 */
export type FeatureSlots = Record<string, unknown>;

const FEATURE_ENTRY_POINTS: Readonly<Record<FeatureName, string>> = {
  aggregation: 'aggregation',
  cellSelection: 'cell-selection',
  cellSpanning: 'cell-spanning',
  expanding: 'expanding',
  filtering: 'filtering',
  grouping: 'grouping',
  ordering: 'ordering',
  pagination: 'pagination',
  pinning: 'pinning',
  resizing: 'resizing',
  rowPinning: 'row-pinning',
  rowSelection: 'row-selection',
  sizing: 'sizing',
  sorting: 'sorting',
  visibility: 'visibility'
};

const registrations = new Map<FeatureName, () => FeatureSlots>();
const reported = new Set<FeatureName>();

/**
 * The module a consumer imports to register a feature: `@tylertech/forge-table/features/<name>`.
 */
export const getFeatureEntryPoint = (name: FeatureName): string => `@tylertech/forge-table/features/${FEATURE_ENTRY_POINTS[name]}`;

/**
 * Registers a feature, which is what the entry points in `@tylertech/forge-table/features` do when they are imported. The table only asks for a feature
 * once it needs it, so a feature that is never registered is left out of a consumer's bundle.
 */
export function registerDataTableFeature(name: FeatureName, getSlots: () => FeatureSlots): void {
  registrations.set(name, getSlots);
}

export const isDataTableFeatureRegistered = (name: FeatureName): boolean => registrations.has(name);

export const getDataTableFeatureSlots = (name: FeatureName): FeatureSlots => registrations.get(name)?.() ?? {};

/**
 * The features of a set that are registered. A table that needs one that is not still renders, without it, and reports once per feature which import is missing.
 */
export function getRegisteredFeatures(names: ReadonlySet<FeatureName>): Set<FeatureName> {
  const available = new Set<FeatureName>();
  names.forEach(name => {
    if (registrations.has(name)) {
      available.add(name);
    } else if (!reported.has(name)) {
      reported.add(name);
      console.error(
        `forge-data-table: the "${name}" feature is not registered, so the table does without it. Add import '${getFeatureEntryPoint(name)}'` +
          ` (or import '@tylertech/forge-table/features' for every feature).`
      );
    }
  });
  return available;
}

/**
 * Unregisters features until the returned function is called, for tests of a table that is missing them.
 */
export function withoutDataTableFeatures(names: Iterable<FeatureName>): () => void {
  const removed = [...names].filter(name => registrations.has(name)).map(name => [name, registrations.get(name) as () => FeatureSlots] as const);
  removed.forEach(([name]) => {
    registrations.delete(name);
    reported.delete(name);
  });
  return () => removed.forEach(([name, getSlots]) => registrations.set(name, getSlots));
}
