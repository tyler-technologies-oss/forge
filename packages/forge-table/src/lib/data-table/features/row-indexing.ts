import type { Table } from '@tanstack/lit-table';
import type { DataTableElement } from '../data-table.js';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';
import { getCenterRows, getTableRowCount } from './capabilities.js';
import { getDisplayedPinnedRows, type RowPinPosition } from './row-pinning.js';
import { DEFAULT_PAGINATION } from './pagination.js';

/**
 * Describes where the rendered rows sit in the whole table, for the `aria-rowindex` of each row and the `aria-rowcount` of the host.
 */
export interface RowIndexing {
  headerRowCount: number;
  bodyRowCount: number;
  footerRowCount: number;
  bodyOffset: number;
  pinnedTopRowCount: number;
  pinnedBottomRowCount: number;
}

export function hasTableFooter<TData extends Row>(table: Table<DataTableFeatures, TData>): boolean {
  return table
    .getFooterGroups()
    .flatMap(footerGroup => footerGroup.headers.flatMap(header => header.column.columnDef.footer))
    .some(footer => footer !== undefined);
}

/**
 * Returns the row indexing, or `undefined` when every row is in the DOM (the table is neither `virtualized` nor paginated) or there are no
 * body rows, in which case assistive technology derives the positions from the DOM. Detail rows are not counted.
 */
export function getRowIndexing<TData extends Row>(host: DataTableElement<TData>, table: Table<DataTableFeatures, TData>): RowIndexing | undefined {
  if (!host.virtualized && !host.paginate) {
    return undefined;
  }

  const renderedRowCount = getCenterRows(table).length;
  const pinnedTopRowCount = getDisplayedPinnedRows(table, 'top').length;
  const pinnedBottomRowCount = getDisplayedPinnedRows(table, 'bottom').length;
  if (!renderedRowCount && !pinnedTopRowCount && !pinnedBottomRowCount) {
    return undefined;
  }

  const { pageIndex, pageSize } = table.options.state?.pagination ?? DEFAULT_PAGINATION;
  return {
    headerRowCount: table.getHeaderGroups().length,
    bodyRowCount: host.paginate ? getTableRowCount(table) : renderedRowCount,
    footerRowCount: hasTableFooter(table) ? table.getFooterGroups().length : 0,
    bodyOffset: host.paginate ? pageIndex * pageSize : 0,
    pinnedTopRowCount,
    pinnedBottomRowCount
  };
}

export const getAriaRowCount = ({ headerRowCount, bodyRowCount, footerRowCount, pinnedTopRowCount, pinnedBottomRowCount }: RowIndexing): number =>
  headerRowCount + pinnedTopRowCount + bodyRowCount + pinnedBottomRowCount + footerRowCount;

export const getHeaderRowIndex = (indexing: RowIndexing | undefined, headerRowPosition: number): number | undefined =>
  indexing ? headerRowPosition + 1 : undefined;

export const getBodyRowIndex = (indexing: RowIndexing | undefined, bodyRowPosition: number): number | undefined =>
  indexing ? indexing.headerRowCount + indexing.pinnedTopRowCount + indexing.bodyOffset + bodyRowPosition + 1 : undefined;

export const getFooterRowIndex = (indexing: RowIndexing | undefined, footerRowPosition: number): number | undefined =>
  indexing ? indexing.headerRowCount + indexing.pinnedTopRowCount + indexing.bodyRowCount + indexing.pinnedBottomRowCount + footerRowPosition + 1 : undefined;

/**
 * The `aria-rowindex` of a pinned row. The rows pinned to the top come right after the header, and the ones pinned to the bottom after the rows of the table.
 */
export const getPinnedRowIndex = (indexing: RowIndexing | undefined, position: RowPinPosition, pinnedRowPosition: number): number | undefined => {
  if (!indexing) {
    return undefined;
  }
  const start = position === 'top' ? indexing.headerRowCount : indexing.headerRowCount + indexing.pinnedTopRowCount + indexing.bodyRowCount;
  return start + pinnedRowPosition + 1;
};
