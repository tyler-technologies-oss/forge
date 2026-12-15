import type { Column, ColumnFiltersState } from '@tanstack/lit-table';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';

export const GLOBAL_FACET_COLUMN_ID = '__global__';
export const FACET_FILTER_ID_PREFIX = '__facet__:';

type FacetColumn<TData extends Row> = Column<DataTableFeatures, TData>;

/**
 * The id of the `columnFilters` entry that holds the facet values chosen for a column. TanStack ignores filters of ids without a column, so
 * the entry never reaches the column's filter function: the table's filtered and faceted row models apply it.
 */
export const getFacetFilterId = (columnId: string): string => `${FACET_FILTER_ID_PREFIX}${columnId}`;

export const isFacetFilterId = (id: string): boolean => id.startsWith(FACET_FILTER_ID_PREFIX);

const findFacetValues = (filters: ColumnFiltersState | undefined, columnId: string): unknown[] => {
  const value = filters?.find(({ id }) => id === getFacetFilterId(columnId))?.value;
  return Array.isArray(value) ? value : [];
};

/**
 * The facet values chosen for a column, in the order they were chosen.
 */
export const getFacetSelection = <TData extends Row>(column: FacetColumn<TData>): unknown[] =>
  findFacetValues(column.table.atoms.columnFilters.get(), column.id);

/**
 * Whether a column is filtered, by its filter function or by chosen facet values.
 */
export const isColumnFiltered = <TData extends Row>(column: FacetColumn<TData>): boolean => column.getIsFiltered() || getFacetSelection(column).length > 0;

/**
 * Chooses a facet value of a column, or unchooses it when it is chosen already. The column keeps the rows with any of its chosen values.
 */
export function toggleFacetValue<TData extends Row>(column: FacetColumn<TData>, value: unknown): void {
  const id = getFacetFilterId(column.id);
  column.table.setColumnFilters(previous => {
    const current = findFacetValues(previous, column.id);
    const next = current.includes(value) ? current.filter(item => item !== value) : [...current, value];
    const rest = previous.filter(filter => filter.id !== id);
    return next.length ? [...rest, { id, value: next }] : rest;
  });
}

/**
 * Removes both the filter function filter and the chosen facet values of a column.
 */
export function clearColumnFilters<TData extends Row>(column: FacetColumn<TData>): void {
  const id = getFacetFilterId(column.id);
  column.table.setColumnFilters(previous => previous.filter(filter => filter.id !== column.id && filter.id !== id));
}
