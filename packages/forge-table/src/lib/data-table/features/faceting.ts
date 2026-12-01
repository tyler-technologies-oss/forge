import type { Column, Table } from '@tanstack/lit-table';
import { createFacetedMinMaxValues, createFacetedUniqueValues } from '@tanstack/lit-table';
import { getColumnDataType } from '../columns/data-type.js';
import type { DataTableFeatures } from '../table-features.js';
import type { ColumnFilterFn, DataType, ResolvedColumnFilter, Row } from '../types.js';
import type { ResolvedFilterField } from './filter-field.js';

export const DEFAULT_FACET_LIMIT = 10;
export const GLOBAL_FACET_COLUMN_ID = '__global__';
export const BUCKET_FILTER_LABEL = 'Buckets';

export type FacetSort = 'count' | 'value' | 'none';

/**
 * A group of values that a facet counts together, and that can be filtered on as one. A bucket holds the values from `min` (inclusive) up to
 * `max` (exclusive), either of which can be left out, and/or the values `match` accepts. Numbers and dates (compared by time) take part in the range.
 * A value belongs to the first bucket that holds it.
 */
export interface FacetBucket {
  key: string;
  label: string;
  min?: number | Date;
  max?: number | Date;
  match?: (value: unknown) => boolean;
}

/**
 * Configures the facets of a column: the values, counts, range and buckets that the column's filter menu shows.
 */
export interface ColumnFacet<TData extends Row = Row> {
  /**
   * Whether the menu lists the column's values (or buckets) with the number of rows that have each. Defaults to `true`.
   */
  values?: boolean;
  /**
   * Whether the menu shows the smallest and largest value of a numeric or date column. Defaults to `true`.
   */
  range?: boolean;
  /**
   * Groups the values into buckets, which are listed instead of the values, in this order, and filtered on with a filter function added to the
   * column's `filter` list (the only one, when the column has none).
   */
  buckets?: FacetBucket[];
  /**
   * Returns the values a row counts for, like TanStack's `getUniqueValues` column option. By default it is the column's value (each item of an
   * array), without empty ones. Counts are occurrences, so return each value at most once per row.
   */
  getUniqueValues?: (row: TData, index: number) => ReadonlyArray<unknown>;
  /**
   * The text of a value in the menu. Defaults to the value as text (dates in the user's locale).
   */
  label?: (value: unknown) => string;
  /**
   * The order of the values: by `count` (most first, the default), by `value` or as `none` (the order the values were first seen in).
   */
  sort?: FacetSort;
  /**
   * The most values the menu lists. Defaults to `DEFAULT_FACET_LIMIT`.
   */
  limit?: number;
}

export type ColumnFacetOption<TData extends Row = Row> = boolean | ColumnFacet<TData>;

export interface ResolvedColumnFacet<TData extends Row = Row> {
  values: boolean;
  range: boolean;
  buckets: FacetBucket[];
  getUniqueValues?: ColumnFacet<TData>['getUniqueValues'];
  label?: ColumnFacet<TData>['label'];
  sort: FacetSort;
  limit: number;
}

export interface FacetValue {
  value: unknown;
  label: string;
  count: number;
}

/**
 * The facets of a column, or of the global filter: what the other active filters leave of its rows.
 */
export interface ColumnFacets<TData extends Row = Row> {
  /**
   * The rows that pass every filter except the column's own (the global facets: every column filter, but not the global filter).
   */
  rows: TData[];
  /**
   * The unique values (or the buckets) and the number of occurrences of each.
   */
  values: FacetValue[];
  /**
   * The smallest and largest numeric (or date, as a time) value, or `undefined` when there is none.
   */
  range: [number, number] | undefined;
}

/**
 * Supplies facets the table cannot compute itself, such as those of a server. A function returns `undefined` to leave a column to the table.
 * The id of the global facets is `__global__`.
 */
export interface FacetSource {
  uniqueValues?: (columnId: string) => Iterable<readonly [unknown, number]> | undefined;
  minMaxValues?: (columnId: string) => [number, number] | undefined;
}

export interface DataTableMeta {
  facetSource?: FacetSource;
}

type FacetColumn<TData extends Row> = Column<DataTableFeatures, TData>;

const bucketFilters = new WeakSet<object>();

const isEmpty = (value: unknown): boolean => value === null || value === undefined || value === '';

const toTime = (value: unknown): number | undefined => {
  if (value instanceof Date) {
    return value.getTime();
  }
  return typeof value === 'number' || typeof value === 'bigint' ? Number(value) : undefined;
};

const toValues = (value: unknown): unknown[] => (Array.isArray(value) ? value : [value]).filter(item => !isEmpty(item));

const normalize = (value: unknown): unknown => (value instanceof Date ? value.getTime() : value);

/**
 * Resolves `ColumnDef.facet`, or returns `undefined` when the column has no facets.
 */
export function resolveColumnFacet<TData extends Row>(option?: ColumnFacetOption<TData>): ResolvedColumnFacet<TData> | undefined {
  if (!option) {
    return undefined;
  }
  const facet = option === true ? {} : option;
  return {
    values: facet.values ?? true,
    range: facet.range ?? true,
    buckets: facet.buckets ?? [],
    getUniqueValues: facet.getUniqueValues,
    label: facet.label,
    sort: facet.sort ?? 'count',
    limit: facet.limit ?? DEFAULT_FACET_LIMIT
  };
}

/**
 * The key of the bucket that holds a value, or `undefined` when no bucket does.
 */
function findBucketKey(buckets: readonly FacetBucket[], value: unknown): string | undefined {
  const time = toTime(value);
  return buckets.find(({ min, max, match }) => {
    const lower = toTime(min);
    const upper = toTime(max);
    const isBounded = lower !== undefined || upper !== undefined;
    const inRange = time !== undefined && (lower === undefined || time >= lower) && (upper === undefined || time < upper);
    return (isBounded && inRange) || !!match?.(value);
  })?.key;
}

const getBucketKeys = (buckets: readonly FacetBucket[], value: unknown): string[] => {
  const keys = toValues(value).flatMap(item => findBucketKey(buckets, item) ?? []);
  return [...new Set(keys)];
};

/**
 * The `getUniqueValues` TanStack column option of a faceted column: what the facet counts for a row. `readValue` reads the column's value.
 */
export function createUniqueValuesFn<TData extends Row>(
  facet: ResolvedColumnFacet<TData>,
  readValue: (row: TData, index: number) => unknown
): (row: TData, index: number) => unknown[] {
  if (facet.getUniqueValues) {
    const { getUniqueValues } = facet;
    return (row, index) => [...getUniqueValues(row, index)];
  }
  if (facet.buckets.length) {
    return (row, index) => getBucketKeys(facet.buckets, readValue(row, index));
  }
  return (row, index) => toValues(readValue(row, index)).map(normalize);
}

/**
 * The filter function that keeps the rows whose value is in one of the chosen buckets (its filter value is a list of bucket keys), as in
 * TanStack's bucketed faceting guide. It is the same bucketing the facet counts with.
 */
function createBucketFilterFn<TData extends Row>(buckets: FacetBucket[], readValue: (row: TData, index: number) => unknown): ColumnFilterFn<TData> {
  const filterFn = (row: { original: TData; index: number }, _columnId: string, selected: unknown): boolean =>
    Array.isArray(selected) && getBucketKeys(buckets, readValue(row.original, row.index)).some(key => selected.includes(key));
  const bucketFilter = Object.assign(filterFn, {
    autoRemove: (selected: unknown) => !Array.isArray(selected) || selected.length === 0
  }) as unknown as ColumnFilterFn<TData>;
  bucketFilters.add(bucketFilter);
  return bucketFilter;
}

/**
 * Adds the bucket filter of a faceted column to its resolved filters, after the ones it has (it is the only one, and so the default, when the
 * column has none). Its field is a multiple select of the buckets.
 */
export function withBucketFilter<TData extends Row>(
  filters: ResolvedColumnFilter<TData>[],
  facet: ResolvedColumnFacet<TData> | undefined,
  readValue: (row: TData, index: number) => unknown
): ResolvedColumnFilter<TData>[] {
  if (!facet?.buckets.length) {
    return filters;
  }
  const bucketFilter: ResolvedColumnFilter<TData> = {
    filterFn: createBucketFilterFn(facet.buckets, readValue),
    label: BUCKET_FILTER_LABEL,
    field: { type: 'select', multiple: true, options: facet.buckets.map(({ key, label }) => ({ value: key, label })) }
  };
  return [...filters, bucketFilter];
}

export const isBucketFilter = (filter: ResolvedColumnFilter<any> | undefined): boolean => !!filter && bucketFilters.has(filter.filterFn);

const compareValues = (a: unknown, b: unknown): number =>
  typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), undefined, { numeric: true });

const sortFacetValues = (values: FacetValue[], sort: FacetSort): FacetValue[] => {
  if (sort === 'none') {
    return values;
  }
  return [...values].sort((a, b) => (sort === 'count' ? b.count - a.count || compareValues(a.value, b.value) : compareValues(a.value, b.value)));
};

/**
 * The text of a facet value. Numbers of a `date` column are times, because dates are counted by their time.
 */
export function formatFacetValue(value: unknown, dataType?: DataType): string {
  if (dataType === 'date' && typeof value === 'number') {
    return new Date(value).toLocaleDateString();
  }
  return typeof value === 'number' ? value.toLocaleString() : String(value);
}

function toFacetValues(counts: Iterable<readonly [unknown, number]>, facet: ResolvedColumnFacet | undefined, dataType?: DataType): FacetValue[] {
  const entries = [...counts];
  if (facet?.buckets.length) {
    const countByKey = new Map(entries);
    return facet.buckets.map(({ key, label }) => ({ value: key, label, count: countByKey.get(key) ?? 0 }));
  }
  const values = entries
    .filter(([value]) => !isEmpty(value))
    .map(([value, count]) => ({ value, label: facet?.label?.(value) ?? formatFacetValue(value, dataType), count }));
  return sortFacetValues(values, facet?.sort ?? 'count');
}

/**
 * Reads the facets of a column from TanStack: the faceted row model, unique values with counts and min/max, and buckets for a column that has them.
 * The column must be able to filter, and have a `facet` for the values to be bucketed or customised.
 */
export function getColumnFacets<TData extends Row>(column: FacetColumn<TData>): ColumnFacets<TData> {
  const facet = column.columnDef.meta?.facet;
  return {
    rows: column.getFacetedRowModel().flatRows.map(row => row.original),
    values: toFacetValues(column.getFacetedUniqueValues(), facet, getColumnDataType(column)),
    range: column.getFacetedMinMaxValues()
  };
}

/**
 * Reads the facets across every column that takes part in global filtering, with the column filters applied and the global filter left out.
 */
export function getGlobalFacets<TData extends Row>(table: Table<DataTableFeatures, TData>): ColumnFacets<TData> {
  return {
    rows: table.getGlobalFacetedRowModel().flatRows.map(row => row.original),
    values: toFacetValues(table.getGlobalFacetedUniqueValues(), undefined),
    range: table.getGlobalFacetedMinMaxValues()
  };
}

const facetedUniqueValues = createFacetedUniqueValues();
const facetedMinMaxValues = createFacetedMinMaxValues();

const getFacetSource = (table: { options: { meta?: unknown } }): FacetSource | undefined => (table.options.meta as DataTableMeta | undefined)?.facetSource;

/**
 * TanStack's faceted unique values, unless the table's `facetSource` supplies the column's (custom, such as server-side, faceting).
 */
export const dataTableFacetedUniqueValues = (table: any, columnId: string): (() => Map<any, number>) => {
  const computed = facetedUniqueValues(table, columnId);
  return () => {
    const supplied = getFacetSource(table)?.uniqueValues?.(columnId);
    return supplied ? new Map(supplied) : computed();
  };
};

/**
 * TanStack's faceted min and max, unless the table's `facetSource` supplies the column's.
 */
export const dataTableFacetedMinMaxValues = (table: any, columnId: string): (() => [number, number] | undefined) => {
  const computed = facetedMinMaxValues(table, columnId);
  return () => getFacetSource(table)?.minMaxValues?.(columnId) ?? computed();
};

/**
 * The filter value that selects a facet value: dates are counted by their time, so a date column filters with a `Date` again.
 */
export function toFacetFilterValue(value: unknown, dataType?: DataType): unknown {
  return dataType === 'date' && typeof value === 'number' ? new Date(value) : value;
}

const comparable = (value: unknown): unknown => (value instanceof Date ? value.getTime() : value);

const isSameValue = (a: unknown, b: unknown): boolean => comparable(a) === comparable(b);

/**
 * Whether a facet value is part of a filter value, as the field that produces it reads it.
 */
export function isFacetValueSelected(field: ResolvedFilterField, filterValue: unknown, facetValue: unknown, dataType?: DataType): boolean {
  const value = toFacetFilterValue(facetValue, dataType);
  if (field.type === 'range') {
    return Array.isArray(filterValue) && isSameValue(filterValue[0], value) && isSameValue(filterValue[1], value);
  }
  if (field.multiple) {
    return Array.isArray(filterValue) && filterValue.some(item => isSameValue(item, value));
  }
  return field.type === 'text' && !isEmpty(filterValue) ? String(comparable(filterValue)) === String(comparable(value)) : isSameValue(filterValue, value);
}

/**
 * Whether a field can be filtered with a facet value: a `range` field only takes the numbers and dates that bound it.
 */
export function canFilterByFacetValue(field: ResolvedFilterField, facetValue: unknown): boolean {
  return field.type !== 'range' || typeof facetValue === 'number';
}

/**
 * Filters the column by a facet value, or clears it when it is the filter already. A `multiple` select toggles the value, a `range` is
 * set to the value alone and a `text` field to its text.
 */
export function toggleFacetValue<TData extends Row>(column: FacetColumn<TData>, field: ResolvedFilterField, facetValue: unknown, dataType?: DataType): void {
  const filterValue = column.getFilterValue();
  const value = toFacetFilterValue(facetValue, dataType);
  const selected = isFacetValueSelected(field, filterValue, facetValue, dataType);
  if (field.multiple) {
    const current = Array.isArray(filterValue) ? filterValue : [];
    const next = selected ? current.filter(item => !isSameValue(item, value)) : [...current, value];
    column.setFilterValue(next.length ? next : undefined);
    return;
  }
  if (selected) {
    column.setFilterValue(undefined);
    return;
  }
  if (field.type === 'range') {
    column.setFilterValue([value, value]);
    return;
  }
  column.setFilterValue(field.type === 'text' && !(value instanceof Date) ? String(value) : value);
}

/**
 * Filters the column by the buckets that are chosen after a facet bucket is toggled. `current` is the chosen bucket keys.
 */
export function toggleBucket<TData extends Row>(column: FacetColumn<TData>, current: readonly unknown[], key: string): void {
  const next = current.includes(key) ? current.filter(item => item !== key) : [...current, key];
  column.setFilterValue(next.length ? next : undefined);
}

/**
 * Filters the column by the whole range of its facet.
 */
export function filterByFacetRange<TData extends Row>(column: FacetColumn<TData>, range: [number, number], dataType?: DataType): void {
  const [min, max] = range;
  column.setFilterValue(dataType === 'date' ? [new Date(min), new Date(max)] : [min, max]);
}
