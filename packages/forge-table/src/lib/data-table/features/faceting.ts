import type { Column, Table } from '@tanstack/lit-table';
import { getColumnDataType } from '../columns/data-type.js';
import type { DataTableFeatures } from '../table-features.js';
import type { ColumnDefMeta, DataType, Row } from '../types.js';
import { getTableMeta, type MetaTable } from './table-meta.js';

export const DEFAULT_FACET_LIMIT = 10;

export interface FacetValue {
  value: unknown;
  label: string;
  count: number;
}

/**
 * The order of a column's facets: by `name` (numbers and dates by their value, everything else by its text), by `count` (most rows first, then by
 * name), or by a comparator function that receives two facet values, like the one of `Array.prototype.sort`.
 */
export type FacetSort = 'name' | 'count' | ((a: FacetValue, b: FacetValue) => number);

/**
 * Configures how the filter menu of a column lists its facets: the values that `ColumnDef.getUniqueValues` returns for its rows (by default
 * the column's value, each item of an array) with the number of rows that have each. Choosing values keeps the rows that have any of them.
 */
export interface ColumnFacet {
  /**
   * The text of a value in the menu. Defaults to the value as text (dates in the user's locale).
   */
  label?: (value: unknown) => string;
  /**
   * The most values the menu lists, not counting the chosen ones, which it always lists. Defaults to `DEFAULT_FACET_LIMIT`.
   */
  limit?: number;
}

export type ColumnFacetOption = boolean | ColumnFacet;

export interface ResolvedColumnFacet {
  label?: ColumnFacet['label'];
  limit: number;
}

/**
 * The facets of a column, or of the global filter: what the other active filters leave of its rows.
 */
export interface ColumnFacets<TData extends Row = Row> {
  /**
   * The rows that pass every filter except the column's chosen facet values (the global facets: every column filter and chosen facet value, but
   * not the global filter). The column's own filter function filter applies, so its facets are narrowed down by it.
   */
  rows: TData[];
  /**
   * The unique values (what `getUniqueValues` returns for each row) and the number of occurrences of each.
   */
  values: FacetValue[];
  /**
   * The lowest and highest value of the column among `rows`, read as numbers (dates as their time), for a range filter. Values that are not numbers are
   * skipped, and it is `undefined` when there are none, or in server mode when `facetSource` supplies no `minMax`. For the global facets it spans every
   * column that takes part in global filtering.
   */
  minMax?: [number, number];
}

/**
 * Supplies facets the table cannot compute itself, such as those of a server. A function returns `undefined` to leave a column to the table.
 * The id of the global facets is `__global__`.
 */
export interface FacetSource {
  uniqueValues?: (columnId: string) => Iterable<readonly [unknown, number]> | undefined;
  /**
   * The lowest and highest value of a column (dates as their time), for `ColumnFacets.minMax`. A function returns `undefined` to leave a column to the table.
   */
  minMax?: (columnId: string) => readonly [number, number] | undefined;
}

type FacetColumn<TData extends Row> = Column<DataTableFeatures, TData>;

/**
 * Returns the values `facetSource` supplies for a column, or `undefined` when it supplies none.
 */
export const getSuppliedFacets = (table: MetaTable, columnId: string): Iterable<readonly [unknown, number]> | undefined =>
  getTableMeta(table)?.facetSource?.uniqueValues?.(columnId);

/**
 * Returns the range `facetSource` supplies for a column, or `undefined` when it supplies none.
 */
export const getSuppliedMinMax = (table: MetaTable, columnId: string): readonly [number, number] | undefined =>
  getTableMeta(table)?.facetSource?.minMax?.(columnId);

const warnedFacetColumns = new WeakMap<object, Set<string>>();

/**
 * Warns once per table and column that facets were asked for in server mode, where the loaded rows are only a page and `facetSource` supplied none.
 */
export function warnMissingFacets(table: MetaTable, columnId: string): void {
  const warned = warnedFacetColumns.get(table) ?? new Set<string>();
  warnedFacetColumns.set(table, warned);
  if (warned.has(columnId)) {
    return;
  }
  warned.add(columnId);
  console.warn(
    `forge-data-table: the facets of "${columnId}" are empty. With server-side filtering or pagination (manual or loadData) the loaded rows are not the whole table, so supply them with facetSource.`
  );
}

const isEmpty = (value: unknown): boolean => value === null || value === undefined || value === '';

const toValues = (value: unknown): unknown[] => (Array.isArray(value) ? value : [value]).filter(item => !isEmpty(item));

const normalize = (value: unknown): unknown => (value instanceof Date ? value.getTime() : value);

/**
 * Resolves `ColumnDef.facet`, or returns `undefined` when the column has no facets.
 */
export function resolveColumnFacet(option?: ColumnFacetOption): ResolvedColumnFacet | undefined {
  if (!option) {
    return undefined;
  }
  const facet = option === true ? {} : option;
  return { label: facet.label, limit: facet.limit ?? DEFAULT_FACET_LIMIT };
}

/**
 * The `getUniqueValues` of a faceted column that sets none: the column's value (`readValue` reads it the way the column's accessor does), each item
 * of an array, without empty ones and with dates as their time, so equal dates are one value.
 */
export const createDefaultUniqueValuesFn =
  <TData extends Row>(readValue: (row: TData, index: number) => unknown) =>
  (row: TData, index: number): unknown[] =>
    toValues(readValue(row, index)).map(normalize);

const compareNames = (a: FacetValue, b: FacetValue): number =>
  typeof a.value === 'number' && typeof b.value === 'number' ? a.value - b.value : a.label.localeCompare(b.label, undefined, { numeric: true });

/**
 * Sorts facet values by a column's `facetSort` (by count when it sets none). The sort is stable, so a comparator that returns 0 keeps the order
 * the values were first seen in.
 */
export function sortFacetValues(values: FacetValue[], sort: FacetSort = 'count'): FacetValue[] {
  if (typeof sort === 'function') {
    return [...values].sort(sort);
  }
  return [...values].sort((a, b) => (sort === 'count' ? b.count - a.count || compareNames(a, b) : compareNames(a, b)));
}

/**
 * The text of a facet value. Numbers of a `date` column are times, because dates are counted by their time.
 */
export function formatFacetValue(value: unknown, dataType?: DataType): string {
  if (dataType === 'date' && typeof value === 'number') {
    return new Date(value).toLocaleDateString();
  }
  return typeof value === 'number' ? value.toLocaleString() : String(value);
}

function toFacetValues(counts: Iterable<readonly [unknown, number]>, meta?: ColumnDefMeta, dataType?: DataType): FacetValue[] {
  const values = [...counts]
    .filter(([value]) => !isEmpty(value))
    .map(([value, count]) => ({ value, label: meta?.facet?.label?.(value) ?? formatFacetValue(value, dataType), count }));
  return sortFacetValues(values, meta?.facetSort);
}

/**
 * Reads the facets of a column from TanStack: the faceted row model and the unique values with counts, in the order of the column's `facetSort`.
 */
export function getColumnFacets<TData extends Row>(column: FacetColumn<TData>): ColumnFacets<TData> {
  const meta = column.columnDef.meta;
  return {
    rows: column.getFacetedRowModel().flatRows.map(row => row.original),
    values: toFacetValues(column.getFacetedUniqueValues(), meta, getColumnDataType(column)),
    minMax: column.getFacetedMinMaxValues()
  };
}

/**
 * Reads the facets across every column that takes part in global filtering, with the column filters applied and the global filter left out.
 */
export function getGlobalFacets<TData extends Row>(table: Table<DataTableFeatures, TData>): ColumnFacets<TData> {
  return {
    rows: table.getGlobalFacetedRowModel().flatRows.map(row => row.original),
    values: toFacetValues(table.getGlobalFacetedUniqueValues()),
    minMax: table.getGlobalFacetedMinMaxValues()
  };
}
