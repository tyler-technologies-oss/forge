/* eslint-disable camelcase -- TanStack exports its built-in filter functions with underscores */
import { columnFacetingFeature, columnFilteringFeature, filterFn_includesString, globalFilteringFeature } from '@tanstack/lit-table';
import { dataTableFacetedMinMaxValues } from '../../data-table/features/faceted-min-max-values.js';
import { dataTableFacetedUniqueValues } from '../../data-table/features/faceted-unique-values.js';
import { dataTableFacetedRowModel, dataTableFilteredRowModel } from '../../data-table/features/facet-row-models.js';
import { dataTableFilterFns, registerFilterFns } from '../../data-table/features/filter-fn.js';
import { registerDataTableFeature } from '../../data-table/features/feature-registry.js';

registerFilterFns({ includesString: filterFn_includesString });

registerDataTableFeature('filtering', () => ({
  columnFacetingFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  facetedRowModel: dataTableFacetedRowModel,
  facetedMinMaxValues: dataTableFacetedMinMaxValues,
  facetedUniqueValues: dataTableFacetedUniqueValues,
  filteredRowModel: dataTableFilteredRowModel,
  filterFns: dataTableFilterFns
}));
