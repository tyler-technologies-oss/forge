/* eslint-disable camelcase -- TanStack exports its built-in sort functions with underscores */
import { metaHelper, tableFeatures } from '@tanstack/lit-table';
import type {
  cellSelectionFeature,
  cellSpanningFeature,
  columnFacetingFeature,
  columnFilteringFeature,
  columnGroupingFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createExpandedRowModel,
  createGroupedRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  globalFilteringFeature,
  rowAggregationFeature,
  rowExpandingFeature,
  rowPaginationFeature,
  rowPinningFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_datetime,
  sortFn_text
} from '@tanstack/lit-table';
import type { dataTableAggregationFns } from './features/aggregation.js';
import type { dataTableFacetedMinMaxValues } from './features/faceted-min-max-values.js';
import type { dataTableFacetedUniqueValues } from './features/faceted-unique-values.js';
import type { dataTableFacetedRowModel, dataTableFilteredRowModel } from './features/facet-row-models.js';
import type { dataTableFilterFns } from './features/filter-fn.js';
import { getDataTableFeatureSlots, type FeatureSlots } from './features/feature-registry.js';
import { FEATURE_NAMES, getFeatureSetKey, type FeatureName } from './features/feature-set.js';
import type { DataTableMeta } from './features/table-meta.js';
import type { ColumnDefMeta } from './types.js';

/**
 * Every feature the table can register, as a type only: a table has the features its configuration needs (see `createDataTableFeatures`), and the types
 * of the TanStack APIs are those of all of them. It has no value, so the TanStack features are not part of the table's bundle.
 */
export type DataTableFeatures = ReturnType<
  typeof tableFeatures<{
    cellSelectionFeature: typeof cellSelectionFeature;
    cellSpanningFeature: typeof cellSpanningFeature;
    columnFacetingFeature: typeof columnFacetingFeature;
    columnFilteringFeature: typeof columnFilteringFeature;
    columnGroupingFeature: typeof columnGroupingFeature;
    columnOrderingFeature: typeof columnOrderingFeature;
    columnPinningFeature: typeof columnPinningFeature;
    columnSizingFeature: typeof columnSizingFeature;
    columnResizingFeature: typeof columnResizingFeature;
    columnVisibilityFeature: typeof columnVisibilityFeature;
    globalFilteringFeature: typeof globalFilteringFeature;
    rowAggregationFeature: typeof rowAggregationFeature;
    rowExpandingFeature: typeof rowExpandingFeature;
    rowPaginationFeature: typeof rowPaginationFeature;
    rowPinningFeature: typeof rowPinningFeature;
    rowSelectionFeature: typeof rowSelectionFeature;
    rowSortingFeature: typeof rowSortingFeature;
    expandedRowModel: ReturnType<typeof createExpandedRowModel>;
    facetedRowModel: typeof dataTableFacetedRowModel;
    facetedMinMaxValues: typeof dataTableFacetedMinMaxValues;
    facetedUniqueValues: typeof dataTableFacetedUniqueValues;
    filteredRowModel: typeof dataTableFilteredRowModel;
    groupedRowModel: ReturnType<typeof createGroupedRowModel>;
    paginatedRowModel: ReturnType<typeof createPaginatedRowModel>;
    sortedRowModel: ReturnType<typeof createSortedRowModel>;
    aggregationFns: typeof dataTableAggregationFns;
    filterFns: typeof dataTableFilterFns;
    sortFns: {
      alphanumeric: typeof sortFn_alphanumeric;
      datetime: typeof sortFn_datetime;
      text: typeof sortFn_text;
    };
    columnMeta: ReturnType<typeof metaHelper<ColumnDefMeta>>;
    tableMeta: ReturnType<typeof metaHelper<DataTableMeta>>;
  }>
>;

const featureRegistry = new Map<string, DataTableFeatures>();

/**
 * Returns the TanStack feature registry for a set of features, creating it the first time the set is asked for.
 *
 * The slots of a feature come from its registration (`registerDataTableFeature`), which the entry points in `@tylertech/forge-table/features` make. The same
 * set always gives the same object, because TanStack needs the `features` option to be stable. The result is typed as the full `DataTableFeatures` although it
 * only has the APIs of the features in the set, so code that can run without a feature goes through `capabilities.ts`.
 */
export function createDataTableFeatures(names: ReadonlySet<FeatureName>): DataTableFeatures {
  const key = getFeatureSetKey(names);
  const cached = featureRegistry.get(key);
  if (cached) {
    return cached;
  }

  const slots: FeatureSlots = { columnMeta: metaHelper<ColumnDefMeta>(), tableMeta: metaHelper<DataTableMeta>() };
  FEATURE_NAMES.filter(name => names.has(name)).forEach(name => Object.assign(slots, getDataTableFeatureSlots(name)));
  const features = tableFeatures(slots as never) as unknown as DataTableFeatures;
  featureRegistry.set(key, features);
  return features;
}
