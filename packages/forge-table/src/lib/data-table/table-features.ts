/* eslint-disable camelcase -- TanStack exports its built-in sort functions with underscores */
import {
  cellSelectionFeature,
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
  metaHelper,
  rowAggregationFeature,
  rowExpandingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_datetime,
  sortFn_text,
  tableFeatures
} from '@tanstack/lit-table';
import { dataTableAggregationFns } from './features/aggregation.js';
import { dataTableFacetedRowModel, dataTableFilteredRowModel } from './features/facet-filter.js';
import { dataTableFacetedUniqueValues } from './features/faceting.js';
import type { DataTableMeta } from './features/table-meta.js';
import { dataTableFilterFns } from './features/filter-fn.js';
import type { ColumnDefMeta } from './types.js';
import { getFeatureSetKey, type FeatureName } from './features/feature-set.js';

export const dataTableFeatures = tableFeatures({
  cellSelectionFeature,
  columnFacetingFeature,
  columnFilteringFeature,
  columnGroupingFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnSizingFeature,
  columnResizingFeature,
  columnVisibilityFeature,
  globalFilteringFeature,
  rowAggregationFeature,
  rowExpandingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  expandedRowModel: createExpandedRowModel(),
  facetedRowModel: dataTableFacetedRowModel,
  facetedUniqueValues: dataTableFacetedUniqueValues,
  filteredRowModel: dataTableFilteredRowModel,
  groupedRowModel: createGroupedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  aggregationFns: dataTableAggregationFns,
  filterFns: dataTableFilterFns,
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    datetime: sortFn_datetime,
    text: sortFn_text
  },
  columnMeta: metaHelper<ColumnDefMeta>(),
  tableMeta: metaHelper<DataTableMeta>()
});

export type DataTableFeatures = typeof dataTableFeatures;

type FeatureSlots = Record<string, unknown>;

/**
 * Registration order of the features. A feature comes after the ones it builds on, and the filtering group registers its row models and function registry with it.
 */
const FEATURE_ORDER: ReadonlyArray<FeatureName> = [
  'cellSelection',
  'filtering',
  'grouping',
  'ordering',
  'pinning',
  'sizing',
  'resizing',
  'visibility',
  'aggregation',
  'expanding',
  'pagination',
  'rowSelection',
  'sorting'
];

const FEATURE_SLOTS: Record<FeatureName, () => FeatureSlots> = {
  aggregation: () => ({ rowAggregationFeature, aggregationFns: dataTableAggregationFns }),
  cellSelection: () => ({ cellSelectionFeature }),
  expanding: () => ({ rowExpandingFeature, expandedRowModel: createExpandedRowModel() }),
  filtering: () => ({
    columnFacetingFeature,
    columnFilteringFeature,
    globalFilteringFeature,
    facetedRowModel: dataTableFacetedRowModel,
    facetedUniqueValues: dataTableFacetedUniqueValues,
    filteredRowModel: dataTableFilteredRowModel,
    filterFns: dataTableFilterFns
  }),
  grouping: () => ({ columnGroupingFeature, groupedRowModel: createGroupedRowModel() }),
  ordering: () => ({ columnOrderingFeature }),
  pagination: () => ({ rowPaginationFeature, paginatedRowModel: createPaginatedRowModel() }),
  pinning: () => ({ columnPinningFeature }),
  resizing: () => ({ columnResizingFeature }),
  rowSelection: () => ({ rowSelectionFeature }),
  sizing: () => ({ columnSizingFeature }),
  sorting: () => ({
    rowSortingFeature,
    sortedRowModel: createSortedRowModel(),
    sortFns: { alphanumeric: sortFn_alphanumeric, datetime: sortFn_datetime, text: sortFn_text }
  }),
  visibility: () => ({ columnVisibilityFeature })
};

const featureRegistry = new Map<string, DataTableFeatures>();

/**
 * Returns the TanStack feature registry for a set of features, creating it the first time the set is asked for.
 *
 * The same set always gives the same object, because TanStack needs the `features` option to be stable. The result is typed as the full
 * `DataTableFeatures` although it only has the APIs of the features in the set, so code that can run without a feature goes through `capabilities.ts`.
 */
export function createDataTableFeatures(names: ReadonlySet<FeatureName>): DataTableFeatures {
  const key = getFeatureSetKey(names);
  const cached = featureRegistry.get(key);
  if (cached) {
    return cached;
  }

  const slots: FeatureSlots = { columnMeta: metaHelper<ColumnDefMeta>(), tableMeta: metaHelper<DataTableMeta>() };
  FEATURE_ORDER.filter(name => names.has(name)).forEach(name => Object.assign(slots, FEATURE_SLOTS[name]()));
  const features = tableFeatures(slots as never) as unknown as DataTableFeatures;
  featureRegistry.set(key, features);
  return features;
}
