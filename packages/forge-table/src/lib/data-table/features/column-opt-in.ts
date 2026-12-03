import type { Column } from '@tanstack/lit-table';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';
import { EXPANDER_COLUMN_ID, GROUPS_COLUMN_ID, SELECT_COLUMN_ID } from '../constants.js';
import { canGroupColumn, canResizeColumn } from './capabilities.js';
import { getTableMeta } from './table-meta.js';

/**
 * Whether the column menu offers to hide a column, which a column or the table opts into (`hideable`, `false` unless set). The column's own value wins.
 */
export const isColumnHideable = <TData extends Row>(column: Column<DataTableFeatures, TData>): boolean =>
  (column.columnDef.meta?.hideable ?? getTableMeta(column.table)?.hideable ?? false) && typeof column.getCanHide === 'function' && column.getCanHide();

/**
 * Whether the column menu offers to pin a column, which a column or the table opts into (`pinnable`, `false` unless set). The column's own value wins.
 */
export const isColumnPinnable = <TData extends Row>(column: Column<DataTableFeatures, TData>): boolean =>
  (column.columnDef.meta?.pinnable ?? getTableMeta(column.table)?.pinnable ?? false) && typeof column.getCanPin === 'function' && column.getCanPin();

/**
 * Whether a column can be resized, which a column or the table opts into (`resizable`, `false` unless set). The column's own value wins.
 */
export const isColumnResizable = <TData extends Row>(column: Column<DataTableFeatures, TData>): boolean =>
  (column.columnDef.meta?.resizable ?? getTableMeta(column.table)?.resizable ?? false) && canResizeColumn(column);

/**
 * Whether the column menu offers to group by a column, which a column or the table opts into (`groupable`, `false` unless set). The column's own value wins.
 */
export const isColumnGroupable = <TData extends Row>(column: Column<DataTableFeatures, TData>): boolean =>
  (column.columnDef.meta?.groupable ?? getTableMeta(column.table)?.groupable ?? false) && canGroupColumn(column);

const LEADING_COLUMN_IDS: ReadonlySet<string> = new Set([SELECT_COLUMN_ID, EXPANDER_COLUMN_ID, GROUPS_COLUMN_ID]);

/**
 * Whether the header of a column can be renamed, which a column or the table opts into (`renamable`, `false` unless set) and which needs a string header.
 * The column's own value wins. The columns the table adds (row selection, expander, groups) cannot be renamed.
 */
export const isColumnRenamable = <TData extends Row>(column: Column<DataTableFeatures, TData>): boolean =>
  (column.columnDef.meta?.renamable ?? getTableMeta(column.table)?.renamable ?? false) &&
  typeof column.columnDef.header === 'string' &&
  !LEADING_COLUMN_IDS.has(column.id);
