import type { Formatter } from '@tylertech/forge-core';
import type { AggregationFnDef, Row as TanstackRow } from '@tanstack/lit-table';
import type { DataTableFeatures } from '../table-features.js';
import type { ColumnAggregation, Row } from '../types.js';

const RANGE_SEPARATOR = ' – ';
const LIST_SEPARATOR = ', ';
const UNIT_PRESERVING_AGGREGATIONS = new Set<string>(['sum', 'mean', 'median', 'min', 'max', 'extent', 'first', 'last', 'unique']);

/**
 * The names `ColumnDef.aggregate` accepts for TanStack's built-in aggregation functions.
 */
export type BuiltInColumnAggregation = 'count' | 'extent' | 'first' | 'last' | 'max' | 'mean' | 'median' | 'min' | 'sum' | 'unique' | 'uniqueCount';

/**
 * The aggregation functions the table can look up by the names `ColumnDef.aggregate` accepts. The aggregation feature
 * (`@tylertech/forge-table/features/aggregation`) registers the built-in ones.
 */
export const dataTableAggregationFns: Record<string, AggregationFnDef<any, any>> = {};

/**
 * Resolves a `ColumnDef.aggregate` option to a TanStack aggregation definition, or `undefined` when it is the name of a function that is not registered.
 *
 * When `getValue` is provided, the aggregation reads each row's value through it instead of the column's accessor. This
 * keeps columns with a `Formatter` aggregating the raw property rather than its formatted string.
 */
export function createAggregationFn<TData extends Row>(
  aggregate: ColumnAggregation<TData>,
  getValue?: (row: TData, index: number) => unknown
): AggregationFnDef<DataTableFeatures, TData> | undefined {
  const definition: AggregationFnDef<DataTableFeatures, TData> | undefined = typeof aggregate === 'string' ? dataTableAggregationFns[aggregate] : aggregate;
  if (!definition || !getValue) {
    return definition;
  }

  const readValue = (row: TanstackRow<DataTableFeatures, TData>): unknown => getValue(row.original, row.index);
  return { aggregate: context => definition.aggregate({ ...context, getValue: readValue }) } as AggregationFnDef<DataTableFeatures, TData>;
}

/**
 * Formats an aggregation result for display. The `extent` result is a `[min, max]` range, joined with an en dash; other lists
 * (`unique`) are joined with commas.
 *
 * The `formatter` is applied to each value, but only for aggregations whose result is still in the column's units. `count` and
 * `uniqueCount` are plain numbers, and a custom aggregation function's result is unknown.
 */
export function formatAggregationValue(value: unknown, aggregate?: unknown, formatter?: Formatter<unknown, unknown>): string {
  const itemFormatter = typeof aggregate === 'string' && UNIT_PRESERVING_AGGREGATIONS.has(aggregate) ? formatter : undefined;
  return formatValue(value, aggregate, itemFormatter);
}

function formatValue(value: unknown, aggregate: unknown, formatter?: Formatter<unknown, unknown>): string {
  if (value === null || value === undefined) {
    return '';
  }

  if (Array.isArray(value)) {
    return value
      .map(item => formatValue(item, aggregate, formatter))
      .filter(item => item.length > 0)
      .join(aggregate === 'extent' ? RANGE_SEPARATOR : LIST_SEPARATOR);
  }

  if ((typeof value === 'number' && Number.isNaN(value)) || (value instanceof Date && Number.isNaN(value.getTime()))) {
    return '';
  }

  if (formatter) {
    return String(formatter.format(value));
  }

  if (typeof value === 'number') {
    return value.toLocaleString();
  }

  return value instanceof Date ? value.toLocaleDateString() : String(value);
}
