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
