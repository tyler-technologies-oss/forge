import type { Cell, Column, Row as TanstackRow, Table } from '@tanstack/lit-table';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';

/**
 * Reads of TanStack APIs that exist only while their feature is registered (see `createDataTableFeatures`).
 *
 * `DataTableFeatures` is typed with every feature, but a table only has the APIs of the features it needs, and calling the API of one it does not have throws.
 * Code that can run on a table without the feature, such as the cell and row templates, reads through these helpers, which answer as a table without the feature would.
 */
type TableRow<TData extends Row> = TanstackRow<DataTableFeatures, TData>;
type TableColumn<TData extends Row> = Column<DataTableFeatures, TData>;
type TableCell<TData extends Row> = Cell<DataTableFeatures, TData>;

export const isGroupRow = <TData extends Row>(row: TableRow<TData>): boolean => typeof row.getIsGrouped === 'function' && row.getIsGrouped();

export const canGroupColumn = <TData extends Row>(column: TableColumn<TData>): boolean => typeof column.getCanGroup === 'function' && column.getCanGroup();

export const isColumnGrouped = <TData extends Row>(column: TableColumn<TData>): boolean => typeof column.getIsGrouped === 'function' && column.getIsGrouped();

export const canSelectRow = <TData extends Row>(row: TableRow<TData>): boolean => typeof row.getCanSelect === 'function' && row.getCanSelect();

export const isRowSelected = <TData extends Row>(row: TableRow<TData>): boolean => typeof row.getIsSelected === 'function' && row.getIsSelected();

export const canSelectCell = <TData extends Row>(cell: TableCell<TData>): boolean => typeof cell.getCanSelect === 'function' && cell.getCanSelect();

export const canExpandRowModel = <TData extends Row>(row: TableRow<TData>): boolean => typeof row.getCanExpand === 'function' && row.getCanExpand();

export const isRowExpanded = <TData extends Row>(row: TableRow<TData>): boolean => typeof row.getIsExpanded === 'function' && row.getIsExpanded();

export const canResizeColumn = <TData extends Row>(column: TableColumn<TData>): boolean => typeof column.getCanResize === 'function' && column.getCanResize();

export const hasPinnedColumns = <TData extends Row>(table: Table<DataTableFeatures, TData>): boolean =>
  typeof table.getIsSomeColumnsPinned === 'function' && table.getIsSomeColumnsPinned();

export const canFilterColumn = <TData extends Row>(column: TableColumn<TData>): boolean => typeof column.getCanFilter === 'function' && column.getCanFilter();

/**
 * The number of rows across every page, or the rows of the row model while the table has no pagination.
 */
export const getTableRowCount = <TData extends Row>(table: Table<DataTableFeatures, TData>): number =>
  typeof table.getRowCount === 'function' ? table.getRowCount() : table.getRowModel().rows.length;

export const getFocusedCell = <TData extends Row>(table: Table<DataTableFeatures, TData>): TableCell<TData> | undefined =>
  typeof table.getFocusedCell === 'function' ? table.getFocusedCell() : undefined;

export const canSortColumn = <TData extends Row>(column: TableColumn<TData>): boolean => typeof column.getCanSort === 'function' && column.getCanSort();

/**
 * The direction a column is sorted in, or `false` when it is not sorted or the table has no sorting.
 */
export const getColumnSortDirection = <TData extends Row>(column: TableColumn<TData>): false | 'asc' | 'desc' =>
  typeof column.getIsSorted === 'function' ? column.getIsSorted() : false;

export const getColumnPin = <TData extends Row>(column: TableColumn<TData>): false | 'start' | 'end' =>
  typeof column.getIsPinned === 'function' ? column.getIsPinned() : false;

export const isColumnVisible = <TData extends Row>(column: TableColumn<TData>): boolean =>
  typeof column.getIsVisible === 'function' ? column.getIsVisible() : true;

/**
 * The visible columns pinned to one side, which are none while the table has no pinning.
 */
export const getPinnedLeafColumns = <TData extends Row>(
  table: Table<DataTableFeatures, TData>,
  position: 'start' | 'end'
): Column<DataTableFeatures, TData>[] => {
  if (typeof table.getStartVisibleLeafColumns !== 'function') {
    return [];
  }
  return position === 'start' ? table.getStartVisibleLeafColumns() : table.getEndVisibleLeafColumns();
};

const hasColumnPinning = <TData extends Row>(table: Table<DataTableFeatures, TData>): boolean => typeof table.getStartVisibleLeafColumns === 'function';

const getPinnedOrderColumns = <TData extends Row>(table: Table<DataTableFeatures, TData>): Column<DataTableFeatures, TData>[] => [
  ...table.getStartVisibleLeafColumns(),
  ...table.getCenterVisibleLeafColumns(),
  ...table.getEndVisibleLeafColumns()
];

/**
 * The visible leaf columns. Without column visibility every leaf column is visible, and pinning still orders them (pinned to the start, the others, pinned to the end).
 */
export const getVisibleLeafColumns = <TData extends Row>(table: Table<DataTableFeatures, TData>): Column<DataTableFeatures, TData>[] => {
  if (typeof table.getVisibleLeafColumns === 'function') {
    return table.getVisibleLeafColumns();
  }
  return hasColumnPinning(table) ? getPinnedOrderColumns(table) : table.getAllLeafColumns();
};

/**
 * The visible leaf columns in the order they are displayed: the ones pinned to the start, the others, then the ones pinned to the end.
 */
export const getDisplayedLeafColumns = <TData extends Row>(table: Table<DataTableFeatures, TData>): Column<DataTableFeatures, TData>[] =>
  hasColumnPinning(table) ? getPinnedOrderColumns(table) : getVisibleLeafColumns(table);

/**
 * The visible cells of a row in the order they are displayed. Without column visibility every cell is visible, and pinning still orders them.
 */
export const getVisibleCells = <TData extends Row>(row: TableRow<TData>): Cell<DataTableFeatures, TData>[] => {
  if (typeof row.getVisibleCells === 'function') {
    return row.getVisibleCells();
  }
  return typeof row.getStartVisibleCells === 'function'
    ? [...row.getStartVisibleCells(), ...row.getCenterVisibleCells(), ...row.getEndVisibleCells()]
    : row.getAllCells();
};

/**
 * The rows pinned to the top or bottom, which are none while the table has no row pinning.
 */
export const getPinnedRows = <TData extends Row>(table: Table<DataTableFeatures, TData>, position: 'top' | 'bottom'): TableRow<TData>[] => {
  if (typeof table.getTopRows !== 'function') {
    return [];
  }
  return position === 'top' ? table.getTopRows() : table.getBottomRows();
};

/**
 * The rows of the current page that are not pinned to the top or bottom: every row of the row model while nothing is pinned.
 */
export const getCenterRows = <TData extends Row>(table: Table<DataTableFeatures, TData>): TableRow<TData>[] =>
  typeof table.getCenterRows === 'function' && table.getIsSomeRowsPinned() ? table.getCenterRows() : table.getRowModel().rows;

export const isRowPinned = <TData extends Row>(row: TableRow<TData>): boolean => typeof row.getIsPinned === 'function' && row.getIsPinned() !== false;
