import { createFacetedUniqueValues } from '@tanstack/lit-table';
import { getSuppliedFacets, warnMissingFacets } from './faceting.js';
import { hasServerRows } from './table-meta.js';

const facetedUniqueValues = createFacetedUniqueValues();

/**
 * TanStack's faceted unique values, unless the table's `facetSource` supplies the column's (custom, such as server-side, faceting).
 */
export const dataTableFacetedUniqueValues = (table: any, columnId: string): (() => Map<any, number>) => {
  const computed = facetedUniqueValues(table, columnId);
  return () => {
    const supplied = getSuppliedFacets(table, columnId);
    if (supplied) {
      return new Map(supplied);
    }
    if (hasServerRows(table)) {
      warnMissingFacets(table, columnId);
      return new Map();
    }
    return computed();
  };
};
