import type { Column } from '@tanstack/lit-table';
import { canSortColumn } from '../data-table/features/capabilities.js';
import { isColumnGroupable, isColumnHideable, isColumnPinnable, isColumnRenamable, isColumnResizable } from '../data-table/features/column-opt-in.js';
import type { DataTableFeatures } from '../data-table/table-features.js';
import type { Row } from '../data-table/types.js';

export type ColumnMenuItem = 'sort' | 'move' | 'pin' | 'group' | 'hide' | 'fit-content' | 'rename';

export interface ColumnMenuOptions {
  /**
   * Whether the table allows its columns to be reordered.
   */
  reorderable: boolean;
}

/**
 * The items a column's menu offers, in the order the menu lists them.
 *
 * It is the one place that decides what a menu contains: the menu renders from it, the header only renders a menu for a column that has items, and a table
 * registers the features its menus need. Each item is checked against its opt-in before the TanStack API behind it, so it is safe on a table without that feature.
 */
export function getColumnMenuItems<TData extends Row>(column: Column<DataTableFeatures, TData>, { reorderable }: ColumnMenuOptions): ColumnMenuItem[] {
  const items: [ColumnMenuItem, boolean][] = [
    ['sort', canSortColumn(column)],
    ['move', reorderable],
    ['pin', isColumnPinnable(column)],
    ['group', isColumnGroupable(column)],
    ['hide', isColumnHideable(column)],
    ['fit-content', isColumnResizable(column)],
    ['rename', isColumnRenamable(column)]
  ];
  return items.filter(([, offered]) => offered).map(([item]) => item);
}
