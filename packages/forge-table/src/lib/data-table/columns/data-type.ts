import type { Column } from '@tanstack/lit-table';
import { hasServerRows } from '../features/table-meta.js';
import type { DataTableFeatures } from '../table-features.js';
import type { ColumnDefMeta, DataType, Row } from '../types.js';

const isDefined = (value: unknown): boolean => value !== null && value !== undefined && value !== '';

function inferValueType(value: unknown): DataType | undefined {
  if (typeof value === 'number' || typeof value === 'bigint') {
    return 'number';
  }
  if (typeof value === 'boolean') {
    return 'boolean';
  }
  if (typeof value === 'string') {
    return 'string';
  }
  if (value instanceof Date) {
    return 'date';
  }
  if (Array.isArray(value)) {
    return 'array';
  }
  return undefined;
}

/**
 * The raw values of a column in its unfiltered rows. Empty for columns without an `accessor`.
 */
export function getColumnValues<TData extends Row>(column: Column<DataTableFeatures, TData>): unknown[] {
  const { meta } = column.columnDef as { meta?: ColumnDefMeta };
  const getRawValue = meta?.getRawValue;
  if (!getRawValue) {
    return [];
  }
  return column.table.getCoreRowModel().rows.map(row => getRawValue(row.original, row.index));
}

const inferredDataTypes = new WeakMap<object, Map<string, DataType>>();

function inferDataType<TData extends Row>(column: Column<DataTableFeatures, TData>): DataType | undefined {
  if (!hasServerRows(column.table)) {
    return inferValueType(getColumnValues(column).find(isDefined));
  }

  const inferred = inferredDataTypes.get(column.table) ?? new Map<string, DataType>();
  inferredDataTypes.set(column.table, inferred);
  const dataType = inferred.get(column.id) ?? inferValueType(getColumnValues(column).find(isDefined));
  if (dataType) {
    inferred.set(column.id, dataType);
  }
  return dataType;
}

/**
 * Resolves the data type of a column: the one set on its definition, else the type of the first value in the column's
 * unfiltered rows. Returns `undefined` when the column has no accessor or no values to infer from.
 *
 * When the app supplies the rows (`manual`) the inferred type is kept for the table, because a response with no rows
 * must not change the filter field and make it lose focus.
 */
export function getColumnDataType<TData extends Row>(column: Column<DataTableFeatures, TData>): DataType | undefined {
  const { meta } = column.columnDef as { meta?: { dataType?: DataType } };
  return meta?.dataType ?? inferDataType(column);
}
