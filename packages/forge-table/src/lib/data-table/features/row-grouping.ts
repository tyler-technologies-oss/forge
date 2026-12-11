import { flexRender, type Cell, type Row as TanstackRow, type Table } from '@tanstack/lit-table';
import { IconRegistry } from '@tylertech/forge';
import { tylIconChevronDown, tylIconChevronRight } from '@tylertech/tyler-icons';
import { html, nothing, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { EXPANDER_COLUMN_ID, GROUP_INDENT_WIDTH, GROUPS_COLUMN_ID, SELECT_COLUMN_ID } from '../constants.js';
import type { DataTableFeatures } from '../table-features.js';
import { renderExpandToggle } from '../templates/expand-toggle.js';
import type { Row } from '../types.js';
import { formatAggregationValue } from './aggregation.js';
import { getVisibleCells, isGroupRow } from './capabilities.js';
import { getDisplayedPinnedRows } from './row-pinning.js';
import { getCellLabelledBy } from './row-meta.js';

import '@tylertech/forge/checkbox';
import '@tylertech/forge/tooltip';

IconRegistry.define([tylIconChevronDown, tylIconChevronRight]);

const EMPTY_GROUP_LABEL = '(Empty)';

type GroupingRow<TData extends Row> = TanstackRow<DataTableFeatures, TData>;

/**
 * The text shown for a group: its grouping value, formatted like a cell in the grouped column.
 */
export function getGroupLabel(value: unknown): string {
  return formatAggregationValue(value) || EMPTY_GROUP_LABEL;
}

/**
 * The data rows in a group, including the rows of any nested groups.
 */
export function getGroupDataRows<TData extends Row>(row: GroupingRow<TData>): GroupingRow<TData>[] {
  return row.subRows.flatMap(subRow => (subRow.getIsGrouped() ? getGroupDataRows(subRow) : [subRow]));
}

/**
 * The value a group row is grouped by, read from its first data row: the column's value, or the first value of its `getUniqueValues`.
 *
 * TanStack's `row.groupingValue` is the group's key, the value as text, and `row.getValue()` of a group row is the column's value of the first
 * row, which is not the group's value when the column has its own `getUniqueValues`.
 */
export function getGroupValue<TData extends Row>(row: GroupingRow<TData>): unknown {
  return getGroupDataRows(row)[0]?.getGroupingValue(row.groupingColumnId ?? '');
}

/**
 * Counts the data rows in a group, including the rows of any nested groups.
 */
export function countGroupDataRows<TData extends Row>(row: GroupingRow<TData>): number {
  return getGroupDataRows(row).length;
}

export interface GroupSelectionState {
  checked: boolean;
  indeterminate: boolean;
  disabled: boolean;
}

/**
 * The selection state of a group, from the data rows in it that can be selected: checked when all are selected, indeterminate when only some are.
 */
export function getGroupSelectionState<TData extends Row>(row: GroupingRow<TData>): GroupSelectionState {
  const rows = getGroupDataRows(row).filter(dataRow => dataRow.getCanSelect());
  const selectedCount = rows.filter(dataRow => dataRow.getIsSelected()).length;
  return {
    checked: rows.length > 0 && selectedCount === rows.length,
    indeterminate: selectedCount > 0 && selectedCount < rows.length,
    disabled: rows.length === 0
  };
}

/**
 * Selects or deselects every selectable data row in a group in one update.
 *
 * The group row itself is never added to the row selection, only the data rows in it, so the selection state holds the same ids with or without grouping.
 */
export function setGroupSelected<TData extends Row>(table: Table<DataTableFeatures, TData>, row: GroupingRow<TData>, selected: boolean): void {
  const rows = getGroupDataRows(row).filter(dataRow => dataRow.getCanSelect());
  table.setRowSelection(previous => {
    const next = { ...previous };
    rows.forEach(({ id }) => {
      if (selected) {
        next[id] = true;
      } else {
        delete next[id];
      }
    });
    return next;
  });
}

/**
 * The accessible name of a group row, `{column header}: {group label}`.
 */
export function getGroupRowName<TData extends Row>(table: Table<DataTableFeatures, TData>, row: GroupingRow<TData>): string {
  const columnId = row.groupingColumnId ?? '';
  const header = table.getColumn(columnId)?.columnDef.header;
  const label = getGroupLabel(getGroupValue(row));
  return `${typeof header === 'string' && header.length > 0 ? header : columnId}: ${label}`;
}

/**
 * The data rows of the table in display order (sorted and filtered), without group rows and regardless of which groups are expanded.
 * Pinned rows come first (pinned to the top) and last (pinned to the bottom), as the table shows them.
 *
 * Without grouping or pinned rows these are the same rows as `table.getRowModel().rows`.
 */
export function getDataRows<TData extends Row>(table: Table<DataTableFeatures, TData>): GroupingRow<TData>[] {
  const collect = (rows: GroupingRow<TData>[]): GroupingRow<TData>[] => rows.flatMap(row => (isGroupRow(row) ? collect(row.subRows) : [row]));
  const top = getDisplayedPinnedRows(table, 'top');
  const bottom = getDisplayedPinnedRows(table, 'bottom');
  if (!top.length && !bottom.length) {
    return collect(table.getSortedRowModel().rows);
  }
  const pinnedIds = new Set([...top, ...bottom].map(row => row.id));
  return [...top, ...collect(table.getSortedRowModel().rows).filter(row => !pinnedIds.has(row.id)), ...bottom];
}

/**
 * The column order that moves the grouped columns to the start of the table, in grouping order, right after the row selection and expander columns.
 *
 * TanStack's own `groupedColumnMode: 'reorder'` would put them ahead of the row selection column, so the table orders them through
 * `columnOrder` instead. Columns not listed keep their relative order after the grouped ones.
 *
 * With `singleGroupColumn` the groups column takes the place of the grouped columns (TanStack removes those from the table), and it keeps that place while nothing is grouped.
 */
export function getGroupedColumnOrder(
  columnOrder: string[],
  grouping: string[],
  hasSelectColumn: boolean,
  singleGroupColumn = false,
  hasExpanderColumn = false
): string[] {
  if (!grouping.length && !singleGroupColumn && !hasExpanderColumn) {
    return columnOrder;
  }

  const leading = [
    ...(hasSelectColumn ? [SELECT_COLUMN_ID] : []),
    ...(hasExpanderColumn ? [EXPANDER_COLUMN_ID] : []),
    ...(singleGroupColumn ? [GROUPS_COLUMN_ID] : grouping)
  ];
  return [...leading, ...columnOrder.filter(id => !leading.includes(id))];
}

/**
 * Finds the cell of a group row that shows the group: the cell of the column the row is grouped by.
 *
 * When that column is hidden, the first visible cell after the row selection column shows it instead, so a group is never unlabeled.
 */
export function getGroupLabelCell<TData extends Row>(row: GroupingRow<TData>): Cell<DataTableFeatures, TData> | undefined {
  const cells = getVisibleCells(row);
  return cells.find(cell => cell.getIsGrouped()) ?? cells.find(cell => cell.column.id !== SELECT_COLUMN_ID && cell.column.id !== EXPANDER_COLUMN_ID);
}

/**
 * Renders the content of a cell in a group row, other than the row selection cell.
 *
 * The group cell (see `getGroupLabelCell`) shows the expand toggle, the group label and the number of data rows. Cells of columns with
 * `ColumnDef.aggregate` show the aggregate of the group's rows (through the column's `aggregatedCell` when it has one), as do cells of columns with an `aggregatedCell`.
 * Every other cell is empty, because its column's `cell` expects the values of a data row.
 */
export function renderGroupRowCell<TData extends Row>(cell: Cell<DataTableFeatures, TData>): unknown {
  if (getGroupLabelCell(cell.row)?.id === cell.id) {
    return renderGroupCell(cell.row, cell.column.id === GROUPS_COLUMN_ID);
  }

  const { aggregatedCell } = cell.column.columnDef;
  if (aggregatedCell !== undefined && !cell.column.getIsGrouped()) {
    return flexRender(aggregatedCell, cell.getContext());
  }

  const { aggregate, aggregateFormatter } = cell.column.columnDef.meta ?? {};
  if (aggregate && !cell.column.getIsGrouped()) {
    return formatAggregationValue(cell.getValue(), aggregate, aggregateFormatter);
  }

  return nothing;
}

/**
 * Renders the checkbox of a group row that selects the data rows in the group.
 *
 * `cell` is the row's cell in the row selection column, which names the checkbox the same way as the checkboxes of data rows.
 */
export function renderGroupCheckbox<TData extends Row>(table: Table<DataTableFeatures, TData>, cell: Cell<DataTableFeatures, TData>): TemplateResult {
  const { row } = cell;
  const { checked, indeterminate, disabled } = getGroupSelectionState(row);
  const onChange = (evt: Event): void => setGroupSelected(table, row, (evt.target as HTMLInputElement).checked);

  return html`
    <forge-checkbox
      aria-labelledby=${ifDefined(getCellLabelledBy(cell))}
      .checked=${checked}
      .indeterminate=${indeterminate}
      ?disabled=${disabled}
      @change=${onChange}></forge-checkbox>
    <forge-tooltip>Select group</forge-tooltip>
  `;
}

function renderGroupCell<TData extends Row>(row: GroupingRow<TData>, indented: boolean): TemplateResult {
  const expanded = row.getIsExpanded();
  const label = getGroupLabel(getGroupValue(row));

  return html`
    <div
      class="group-cell"
      part="group-cell"
      style=${ifDefined(indented && row.depth > 0 ? `padding-inline-start: ${row.depth * GROUP_INDENT_WIDTH}px` : undefined)}>
      ${renderExpandToggle({ expanded, label: `${expanded ? 'Collapse' : 'Expand'} ${label}`, onToggle: () => row.toggleExpanded() })}
      <span class="group-label" part="group-label">${label}</span>
      <span class="group-count" part="group-count">(${countGroupDataRows(row)})</span>
    </div>
  `;
}
