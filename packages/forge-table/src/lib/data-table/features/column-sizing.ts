import type { Column, columnResizingState, Table } from '@tanstack/lit-table';
import type { DataTableFeatures } from '../table-features.js';
import { DEFAULT_COLUMN_WIDTH } from '../constants.js';
import { hasPinnedColumns } from './capabilities.js';
import { isColumnResizable } from './column-opt-in.js';
import { getTableMeta } from './table-meta.js';
import type { Row } from '../types.js';

export const createColumnResizingState = (): columnResizingState => ({
  startOffset: null,
  startSize: null,
  deltaOffset: null,
  deltaPercentage: null,
  isResizingColumn: false,
  columnSizingStart: []
});

export function getColumnSizeVarName(columnId: string): string {
  const sanitizedId = columnId.replace(/[^a-zA-Z0-9_-]/g, '-');
  const hasValidChar = /[a-zA-Z0-9]/.test(sanitizedId);
  return `--forge-data-table-column-${hasValidChar ? sanitizedId : 'column'}-size`;
}

export function getColumnSizeStyles<TData extends Row>(table: Table<DataTableFeatures, TData>): Record<string, string> {
  const colStyles: Record<string, string> = {};
  table.getFlatHeaders().forEach(header => {
    if (!isColumnResizable(header.column)) {
      return;
    }
    colStyles[getColumnSizeVarName(header.column.id)] = `${header.getSize()}px`;
  });

  return colStyles;
}

const getColumnPixelSize = <TData extends Row>(column: Column<DataTableFeatures, TData>): number =>
  typeof column.getSize === 'function' ? column.getSize() : (column.columnDef.size ?? DEFAULT_COLUMN_WIDTH);

export function getColumnWidthStyle<TData extends Row>(column: Column<DataTableFeatures, TData>): string | null {
  if (isColumnResizable(column)) {
    return `var(${getColumnSizeVarName(column.id)})`;
  }

  const meta = getTableMeta(column.table);
  return hasPinnedColumns(column.table) || meta?.virtualized || meta?.virtualizedColumns ? `${getColumnPixelSize(column)}px` : null;
}

const MEASURED_CELL_SELECTOR = 'thead th[data-column-id], [data-column-key]';
const MEASURED_CONTENT_SELECTOR = '.cell-content';

const getCellOwnWidth = (cell: HTMLElement): number => {
  const { paddingLeft, paddingRight, borderLeftWidth, borderRightWidth } = getComputedStyle(cell);
  return [paddingLeft, paddingRight, borderLeftWidth, borderRightWidth].reduce((total, value) => total + (parseFloat(value) || 0), 0);
};

const getCellContentRoot = (cell: HTMLElement): HTMLElement | null => {
  let root = cell.querySelector<HTMLElement>(MEASURED_CONTENT_SELECTOR);
  while (root && root.parentElement !== cell) {
    root = root.parentElement;
  }
  return root;
};

/**
 * Measures the width a column needs to show its widest rendered cell without truncation: the header, the body cells and the footer.
 * Group rows are ignored, and a virtualized table only has its rendered rows to measure.
 */
export function measureColumnContentWidth(root: ParentNode, columnId: string): number {
  const measured: { target: HTMLElement; ownWidth: number }[] = [];
  root.querySelectorAll<HTMLElement>(MEASURED_CELL_SELECTOR).forEach(cell => {
    const id = cell.dataset.columnKey ?? cell.dataset.columnId;
    const target = id === columnId && !cell.closest('tr.group-row') ? getCellContentRoot(cell) : null;
    if (target) {
      measured.push({ target, ownWidth: getCellOwnWidth(cell) });
    }
  });

  const previousWidths = measured.map(({ target }) => target.style.width);
  measured.forEach(({ target }) => {
    target.style.width = 'max-content';
  });
  const widths = measured.map(({ target, ownWidth }) => target.getBoundingClientRect().width + ownWidth);
  measured.forEach(({ target }, index) => {
    target.style.width = previousWidths[index];
    if (!target.getAttribute('style')) {
      target.removeAttribute('style');
    }
  });

  return Math.ceil(Math.max(0, ...widths));
}

/**
 * Resizes a column to fit its widest rendered cell, within the column's `minSize` and `maxSize`.
 */
export function fitColumnToContent<TData extends Row>(
  root: ParentNode,
  table: Table<DataTableFeatures, TData>,
  column: Column<DataTableFeatures, TData>
): void {
  if (!isColumnResizable(column)) {
    return;
  }

  const width = measureColumnContentWidth(root, column.id);
  if (!width) {
    return;
  }

  const { minSize = 0, maxSize = Number.POSITIVE_INFINITY } = column.columnDef;
  table.setColumnSizing(sizing => ({ ...sizing, [column.id]: Math.min(maxSize, Math.max(minSize, width)) }));
}
