import type { Column, Table } from '@tanstack/lit-table';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';
import { getPinnedColumnClasses, getPinnedColumnStyle } from './column-pinning.js';
import { getColumnWidthStyle } from './column-sizing.js';

export interface ColumnLayout {
  style: Record<string, string | null>;
  classes: Record<string, boolean>;
}

export function getColumnLayout<TData extends Row>(column: Column<DataTableFeatures, TData>, resizable: boolean): ColumnLayout {
  return {
    style: { width: getColumnWidthStyle(column, resizable), ...getPinnedColumnStyle(column) },
    classes: getPinnedColumnClasses(column)
  };
}

/**
 * The width, sticky offset and pinned classes of every visible leaf column, computed once so the body cells of each row do not repeat the work.
 */
export function getColumnLayouts<TData extends Row>(table: Table<DataTableFeatures, TData>, resizable: boolean): ReadonlyMap<string, ColumnLayout> {
  return new Map(table.getVisibleLeafColumns().map(column => [column.id, getColumnLayout(column, resizable)]));
}
