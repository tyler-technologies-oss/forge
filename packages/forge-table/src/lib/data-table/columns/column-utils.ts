import type { CellContext, Column, ColumnDef as TanstackColumnDef, Table } from '@tanstack/lit-table';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  DEFAULT_COLUMN_WIDTH,
  EXPANDER_COLUMN_ID,
  GROUPS_COLUMN_HEADER,
  GROUPS_COLUMN_ID,
  GROUPS_COLUMN_WIDTH,
  SELECT_COLUMN_ID,
  SELECT_COLUMN_WIDTH
} from '../constants.js';
import type { ColumnAccessorFn, ColumnCellFn, ColumnDef, Row, RowSelectionType } from '../types.js';
import { withRawValue } from './cell-context.js';
import { Formatter } from '@tylertech/forge-core';
import { getFormatterAttribute } from './formatter-attributes.js';
import type { DataTableFeatures } from '../table-features.js';
import { createAggregationFn, formatAggregationValue } from '../features/aggregation.js';
import { createDefaultUniqueValuesFn, resolveColumnFacet } from '../features/faceting.js';
import { canSelectRow, getVisibleLeafColumns } from '../features/capabilities.js';
import { getTableMeta } from '../features/table-meta.js';
import { resolveColumnFilters } from '../features/filter-fn.js';
import { getCellLabelledBy } from '../features/row-meta.js';
import { createCellEditablePredicate, inputCell } from '../templates/input-cell.js';

export interface LeafColumn<TData extends Row> {
  column: ColumnDef<TData>;
  indexPath: number[];
}

export function resolveColumnId<TData extends Row>(column: ColumnDef<TData>, indexPath: number | number[]): string {
  if (column.id) {
    return column.id;
  }

  if (typeof column.accessor === 'string') {
    return column.accessor.replaceAll('.', '_');
  }

  if (typeof column.header === 'string' && column.header.length > 0) {
    return column.header.toLowerCase().replace(/\s+/g, '-');
  }

  const pathStr = Array.isArray(indexPath) ? indexPath.join('-') : indexPath;
  return `column-${pathStr}`;
}

export function hasChildColumns<TData extends Row>(column: ColumnDef<TData> | undefined): boolean {
  return Array.isArray(column?.columns) && column.columns.length > 0;
}

function readPath(row: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((value, key) => (value as Record<string, unknown> | null | undefined)?.[key], row);
}

function getRawValueReader<TData extends Row>({ accessor }: ColumnDef<TData>): ColumnAccessorFn<TData> | undefined {
  return typeof accessor === 'string' ? row => readPath(row, accessor) : accessor;
}

function getCellFormatter<TData extends Row>({ cell }: ColumnDef<TData>): Formatter<unknown, unknown> | undefined {
  return cell instanceof Formatter ? cell : undefined;
}

/**
 * The formatter that turns the column's raw value into the value used for sorting, filtering, faceting and grouping: its `format`, else a `Formatter` `cell`.
 */
function getValueFormatter<TData extends Row>(column: ColumnDef<TData>): Formatter<unknown, unknown> | undefined {
  return column.format ?? getCellFormatter(column);
}

function getFormattedValueReader<TData extends Row>(column: ColumnDef<TData>): ColumnAccessorFn<TData> | undefined {
  return getValueFormatter(column) ? getRawValueReader(column) : undefined;
}

function getSuppliedAggregate<TData extends Row>({
  column,
  rows
}: {
  column: Column<DataTableFeatures, TData>;
  rows?: unknown;
}): { value: unknown } | undefined {
  const aggregates = getTableMeta(column.table)?.aggregates;
  return !rows && aggregates && column.id in aggregates ? { value: aggregates[column.id] } : undefined;
}

function mapFooter<TData extends Row>(column: ColumnDef<TData>): TanstackColumnDef<DataTableFeatures, TData>['footer'] {
  const { footer, aggregate } = column;
  if (typeof footer === 'string' || typeof footer === 'function') {
    return footer;
  }
  if (!aggregate) {
    return undefined;
  }

  const formatter = footer ?? getValueFormatter(column);
  return ({ column: tableColumn }) => formatAggregationValue(tableColumn.getAggregationValue(), aggregate, formatter);
}

function getAccessorFn<TData extends Row>(column: ColumnDef<TData>): ColumnAccessorFn<TData> | undefined {
  const formatter = getValueFormatter(column);
  if (formatter) {
    const readValue = getRawValueReader(column);
    return (row, index) => formatter.format(readValue?.(row, index));
  }
  return typeof column.accessor === 'function' ? column.accessor : undefined;
}

type CellTemplate<TData extends Row> = (context: CellContext<DataTableFeatures, TData, unknown>) => unknown;

function withRawValueContext<TData extends Row>(template: ColumnCellFn<TData>): CellTemplate<TData> {
  return context => template(withRawValue(context));
}

/**
 * The function that renders what a column's `cell` shows, or `undefined` when the cell shows the column's value. A `Formatter` `cell` only has one when the
 * column also has a `format`, because it then formats the raw value instead of the value the `format` made. Without a `format` the `cell` formatter is what makes
 * the value, which the cell then shows as it is.
 */
function getCellFn<TData extends Row>(column: ColumnDef<TData>): CellTemplate<TData> | undefined {
  const { cell, format } = column;
  if (typeof cell === 'string') {
    return () => cell;
  }
  if (typeof cell === 'function') {
    return withRawValueContext(cell);
  }
  return cell && format ? context => cell.format(withRawValue(context).getRawValue()) : undefined;
}

function getTemplateCell<TData extends Row>(column: ColumnDef<TData>): Pick<TanstackColumnDef<DataTableFeatures, TData>, 'cell'> | undefined {
  const cell = getCellFn(column);
  if (column.editable) {
    return { cell: inputCell(cell) };
  }
  return cell ? { cell: cell as TanstackColumnDef<DataTableFeatures, TData>['cell'] } : undefined;
}

function mapAggregatedCell<TData extends Row>({ aggregatedCell }: ColumnDef<TData>): TanstackColumnDef<DataTableFeatures, TData>['aggregatedCell'] {
  if (aggregatedCell === undefined || aggregatedCell instanceof Formatter) {
    return undefined;
  }
  return (typeof aggregatedCell === 'string' ? aggregatedCell : withRawValueContext(aggregatedCell)) as TanstackColumnDef<
    DataTableFeatures,
    TData
  >['aggregatedCell'];
}

function getValueReader<TData extends Row>(column: ColumnDef<TData>): ColumnAccessorFn<TData> {
  return getAccessorFn(column) ?? getRawValueReader(column) ?? (() => undefined);
}

function getStaticCellSelection<TData extends Row>({ enableCellSelection, stopRowClickPropagation, editable }: ColumnDef<TData>): false | undefined {
  if (enableCellSelection === undefined) {
    return stopRowClickPropagation || editable ? false : undefined;
  }
  return enableCellSelection === false ? false : undefined;
}

export function mapColumns<TData extends Row>(columns: ColumnDef<TData>[], parentIndices: number[] = []): TanstackColumnDef<DataTableFeatures, TData>[] {
  return columns.map((column, index) => {
    const indexPath = [...parentIndices, index];
    const columnId = resolveColumnId(column, indexPath);
    const isParent = hasChildColumns(column);
    const facet = isParent ? undefined : resolveColumnFacet(column.facet);
    const filters = resolveColumnFilters(typeof column.filter === 'boolean' ? undefined : column.filter);
    const getUniqueValues = column.getUniqueValues ?? (facet ? createDefaultUniqueValuesFn(getValueReader(column)) : undefined);

    const baseColumn = {
      id: columnId,
      header: column.header,
      footer: mapFooter(column),
      aggregatedCell: mapAggregatedCell(column),
      enableHiding: column.hideable ?? true,
      enableGlobalFilter: column.canGlobalFilter,
      enableCellSelection: getStaticCellSelection(column),
      size: column.width ?? DEFAULT_COLUMN_WIDTH,
      meta: {
        cellSlot: column.useTemplateSlot,
        dataType: column.dataType,
        filters: filters.length ? filters : undefined,
        facet,
        facetSort: column.facetSort,
        stopRowClickPropagation: column.stopRowClickPropagation,
        reorderable: column.reorderable,
        renamable: column.renamable,
        groupable: column.groupable,
        hideable: column.hideable,
        pinnable: column.pinnable,
        resizable: column.resizable,
        headerColumn: column.headerColumn,
        align: column.align,
        formatAttribute: getFormatterAttribute(column.format ?? column.cell),
        aggregated: !!column.aggregate && typeof column.footer !== 'string',
        aggregate: column.aggregate,
        aggregateFormatter: column.aggregatedCell instanceof Formatter ? column.aggregatedCell : getValueFormatter(column),
        getRawValue: getRawValueReader(column),
        canEdit: createCellEditablePredicate(column),
        enableCellSelection: column.enableCellSelection,
        onCellRender: column.onCellRender
      }
    };

    if (isParent && column.columns) {
      const hasHeader = typeof column.header === 'string' && column.header.length > 0;
      return {
        ...baseColumn,
        columns: mapColumns(column.columns, indexPath),
        enableResizing: hasHeader ? (column.resizable ?? true) : false,
        enableSorting: false,
        enableColumnFilter: false
      } satisfies TanstackColumnDef<DataTableFeatures, TData>;
    } else {
      const aggregationFn = column.aggregate ? createAggregationFn(column.aggregate, getFormattedValueReader(column)) : undefined;
      const leafColumn = {
        ...baseColumn,
        accessorKey: typeof column.accessor === 'string' ? column.accessor : undefined,
        accessorFn: getAccessorFn(column),
        ...(getUniqueValues && { getUniqueValues }),
        ...(column.getUniqueValues && { getGroupingValue: (row: TData, rowIndex: number) => column.getUniqueValues?.(row, rowIndex)[0] }),
        enableResizing: column.resizable ?? true,
        ...(filters.length > 0 && { filterFn: filters[0].filterFn }),
        ...(column.filter === false && { enableColumnFilter: false }),
        ...(column.sortFn && { sortFn: column.sortFn }),
        ...(column.invertSorting !== undefined && { invertSorting: column.invertSorting }),
        ...(column.sortUndefined !== undefined && { sortUndefined: column.sortUndefined }),
        ...(column.sortDescFirst !== undefined && { sortDescFirst: column.sortDescFirst }),
        ...(column.spanRows !== undefined && { spanRows: column.spanRows }),
        ...(column.spanColumns !== undefined && { spanColumns: column.spanColumns }),
        ...(column.enableCellSpanning !== undefined && { enableCellSpanning: column.enableCellSpanning }),
        ...(aggregationFn && { aggregationFn, getAggregationValue: getSuppliedAggregate }),
        ...getTemplateCell(column)
      };

      return leafColumn as TanstackColumnDef<DataTableFeatures, TData>;
    }
  });
}

export function getAllLeafColumns<TData extends Row>(columns: ColumnDef<TData>[], parentIndices: number[] = []): LeafColumn<TData>[] {
  return columns.flatMap((column, index) => {
    const indexPath = [...parentIndices, index];
    if (hasChildColumns(column) && column.columns) {
      return getAllLeafColumns(column.columns, indexPath);
    }
    return [{ column, indexPath }];
  });
}

export function getAllColumnIds<TData extends Row>(columns: ColumnDef<TData>[], parentIndices: number[] = []): string[] {
  return columns.flatMap((column, index) => {
    const indexPath = [...parentIndices, index];
    const columnId = resolveColumnId(column, indexPath);
    const isParent = hasChildColumns(column);

    if (isParent && column.columns) {
      const hasHeader = typeof column.header === 'string' && column.header.length > 0;
      if (hasHeader) {
        return [columnId, ...getAllColumnIds(column.columns, indexPath)];
      } else {
        return getAllColumnIds(column.columns, indexPath);
      }
    }
    return [columnId];
  });
}

export function applyColumnHeaders<TData extends Row>(
  columns: TanstackColumnDef<DataTableFeatures, TData>[],
  headers: Readonly<Record<string, string>>
): TanstackColumnDef<DataTableFeatures, TData>[] {
  if (!Object.keys(headers).length) {
    return [...columns];
  }

  return columns.map(column => {
    const header = column.id ? headers[column.id] : undefined;
    const withHeader = header === undefined ? column : { ...column, header };
    const children = 'columns' in withHeader ? withHeader.columns : undefined;
    return children ? { ...withHeader, columns: applyColumnHeaders([...children], headers) } : withHeader;
  });
}

export function prependSelectColumn<TData extends Row>(
  columns: TanstackColumnDef<DataTableFeatures, TData>[],
  rowSelection: RowSelectionType
): TanstackColumnDef<DataTableFeatures, TData>[] {
  if (columns.some(column => column.id === SELECT_COLUMN_ID)) {
    return [...columns];
  }

  const selectColumn: TanstackColumnDef<DataTableFeatures, TData> = {
    id: SELECT_COLUMN_ID,
    size: SELECT_COLUMN_WIDTH,
    enableResizing: false,
    enableColumnFilter: false,
    enableSorting: false,
    enableHiding: false,
    enableCellSelection: false,
    header:
      rowSelection === 'multiple'
        ? ({ table }) =>
            typeof table.getToggleAllRowsSelectedHandler !== 'function'
              ? nothing
              : html`<forge-checkbox
                    @change="${table.getToggleAllRowsSelectedHandler()}"
                    .checked="${table.getIsAllRowsSelected()}"
                    .indeterminate="${table.getIsSomeRowsSelected()}"></forge-checkbox>
                  <forge-tooltip>Toggle all rows</forge-tooltip>`
        : undefined,
    cell: ({ row, cell }) =>
      typeof row.getToggleSelectedHandler !== 'function'
        ? nothing
        : html`
            <forge-checkbox
              aria-labelledby="${ifDefined(getCellLabelledBy(cell))}"
              @change="${row.getToggleSelectedHandler()}"
              .checked="${row.getIsSelected()}"
              ?disabled="${!canSelectRow(row)}"
              .indeterminate="${row.getIsSomeSelected()}"></forge-checkbox>
            <forge-tooltip>Select row</forge-tooltip>
          `
  };

  return [selectColumn, ...columns];
}

/**
 * Prepends the column that shows the groups when `singleGroupColumn` is set. Its cells are empty in data rows, because a group row shows its label there.
 */
export function prependGroupsColumn<TData extends Row>(columns: TanstackColumnDef<DataTableFeatures, TData>[]): TanstackColumnDef<DataTableFeatures, TData>[] {
  if (columns.some(column => column.id === GROUPS_COLUMN_ID)) {
    return [...columns];
  }

  const groupsColumn: TanstackColumnDef<DataTableFeatures, TData> = {
    id: GROUPS_COLUMN_ID,
    header: GROUPS_COLUMN_HEADER,
    size: GROUPS_COLUMN_WIDTH,
    enableColumnFilter: false,
    enableSorting: false,
    enableHiding: false,
    enableGrouping: false,
    enableCellSelection: false,
    cell: () => nothing
  };

  return [groupsColumn, ...columns];
}

export function canColumnBeReordered<TData extends Row>(column: Column<DataTableFeatures, TData>): boolean {
  if (column.columnDef.id === SELECT_COLUMN_ID || column.columnDef.id === EXPANDER_COLUMN_ID || column.columnDef.id === GROUPS_COLUMN_ID) {
    return false;
  }
  return column.columnDef.meta?.reorderable ?? true;
}

export function getGroupStartColumnIds<TData extends Row>(table: Table<DataTableFeatures, TData>): ReadonlySet<string> {
  const groupStartColumnIds = new Set<string>();
  getVisibleLeafColumns(table).forEach((column, index, columns) => {
    if (index > 0 && column.parent?.id !== columns[index - 1].parent?.id) {
      groupStartColumnIds.add(column.id);
    }
  });
  return groupStartColumnIds;
}
