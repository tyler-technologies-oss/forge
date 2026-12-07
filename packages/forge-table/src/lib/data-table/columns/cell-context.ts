import type { CellContext } from '@tanstack/lit-table';
import { isGroupRow } from '../features/capabilities.js';
import type { DataTableFeatures } from '../table-features.js';

/**
 * Adds `getRawValue()` to a cell context: the column's value before its `format` or Formatter `cell`, which `getValue()` already includes because sorting and
 * filtering use it. In a group row, which has no value of its own, it is the same as `getValue()` (the aggregate, which is computed over raw values).
 */
export function withRawValue<TContext extends CellContext<DataTableFeatures, any, any>>(context: TContext): TContext & { getRawValue: () => unknown } {
  const { cell, row, getValue } = context;
  const readRawValue = cell.column.columnDef.meta?.getRawValue;
  return { ...context, getRawValue: () => (readRawValue && !isGroupRow(row) ? readRawValue(row.original, row.index) : getValue()) };
}
