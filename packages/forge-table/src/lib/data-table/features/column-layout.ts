import type { Column, Table } from '@tanstack/lit-table';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';
import { getVisibleLeafColumns } from './capabilities.js';
import { getPinnedColumnClasses, getPinnedColumnStyle } from './column-pinning.js';
import { getColumnWidthStyle } from './column-sizing.js';

export interface ColumnLayout {
  style: Record<string, string | null>;
  classes: Record<string, boolean>;
}

export function getColumnLayout<TData extends Row>(column: Column<DataTableFeatures, TData>): ColumnLayout {
  return {
    style: { width: getColumnWidthStyle(column), ...getPinnedColumnStyle(column) },
    classes: getPinnedColumnClasses(column)
  };
}

/**
 * The width, sticky offset and pinned classes of every visible leaf column, computed once so the body cells of each row do not repeat the work.
 */
export function getColumnLayouts<TData extends Row>(table: Table<DataTableFeatures, TData>): ReadonlyMap<string, ColumnLayout> {
  return new Map(getVisibleLeafColumns(table).map(column => [column.id, getColumnLayout(column)]));
}

/**
 * A string that is the same for two renders whose columns are laid out the same: which columns are visible and in what order, their widths, sticky offsets and
 * pinned classes. A row that was rendered with one key can be kept while the key stays the same.
 */
export function getColumnLayoutsKey(layouts: ReadonlyMap<string, ColumnLayout>, groupStartColumnIds: ReadonlySet<string>): string {
  const columns = [...layouts].map(([id, { style, classes }]) => {
    const pinned = Object.keys(classes).filter(name => classes[name]);
    return `${id}:${JSON.stringify(style)}:${pinned.join(' ')}`;
  });
  return `${columns.join(';')}|${[...groupStartColumnIds].join(',')}`;
}
