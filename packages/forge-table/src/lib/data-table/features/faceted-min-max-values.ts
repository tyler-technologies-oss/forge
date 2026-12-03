import { createFacetedMinMaxValues } from '@tanstack/lit-table';
import { getSuppliedMinMax } from './faceting.js';
import { hasServerRows } from './table-meta.js';

const facetedMinMaxValues = createFacetedMinMaxValues();

/**
 * TanStack's faceted min and max, unless the table's `facetSource` supplies the column's. With server rows (`manual`) the loaded rows are only a page, so
 * a column that `facetSource` supplies nothing for has no range.
 */
export const dataTableFacetedMinMaxValues = (table: any, columnId: string): (() => [number, number] | undefined) => {
  const computed = facetedMinMaxValues(table, columnId);
  return () => {
    const supplied = getSuppliedMinMax(table, columnId);
    if (supplied) {
      return [supplied[0], supplied[1]];
    }
    return hasServerRows(table) ? undefined : computed();
  };
};
