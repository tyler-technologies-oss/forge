import { FlexRender, type Cell, type Column, type Row as TanstackRow, type Table } from '@tanstack/lit-table';
import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { guard } from 'lit/directives/guard.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import { EXPANDER_COLUMN_ID, SELECT_COLUMN_ID } from '../constants.js';
import type { DataTableElement } from '../data-table.js';
import { queueCellRender } from '../directives/cell-render.js';
import { canSelectCell, getColumnPin, getVisibleCells, isGroupRow } from '../features/capabilities.js';
import { formatAttribute } from '../directives/format-attribute.js';
import { lightDomRender } from '../directives/light-dom-render.js';
import type { CellRenderController } from '../features/cell-render.js';
import { getCellSlotName, removeTemplateSlotElement, type CellSlotController } from '../features/cell-slot.js';
import type { CellSelectionController } from '../features/cell-selection.js';
import { getColumnLayout, type ColumnLayout } from '../features/column-layout.js';
import { NO_SPAN, type CellSpanResolver } from '../features/cell-spanning.js';
import { getPinnedColumnClasses, getPinnedColumnStyle } from '../features/column-pinning.js';
import { getColumnWidthStyle } from '../features/column-sizing.js';
import { planColumns, type ColumnWindow } from '../features/column-virtualization.js';
import { getGroupLabelCell, renderGroupCheckbox, renderGroupRowCell } from '../features/row-grouping.js';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';
import { repeat } from 'lit/directives/repeat.js';
import { renderColumnSpacer } from './column-spacer.js';
import { isCellEditable } from './input-cell.js';

export interface BodyCellContext<TData extends Row> {
  host: DataTableElement<TData>;
  table: Table<DataTableFeatures, TData>;
  cellSelection: CellSelectionController<TData>;
  cellRender: CellRenderController<TData>;
  cellSlot: CellSlotController;
  columnLayouts: ReadonlyMap<string, ColumnLayout>;
  columnWindow?: ColumnWindow;
  cellSpans?: CellSpanResolver<TData>;
}

/**
 * Where a cell is rendered when it is not simply the next cell of its row: how many rows and columns it spans (a spanning cell replaces the cells it covers),
 * and, when the table virtualizes its columns, its position among all of them.
 */
export interface CellPlacement<TData extends Row> {
  rowSpan: number;
  colSpan: number;
  colIndex?: number;
  columns?: ReadonlyArray<Column<DataTableFeatures, TData>>;
}

interface CellEntry<TData extends Row> {
  cell: Cell<DataTableFeatures, TData>;
  rowSpan: number;
  colSpan: number;
  position: number;
}

const getSpannedColumns = <TData extends Row>(
  cells: ReadonlyArray<Cell<DataTableFeatures, TData>>,
  position: number,
  span: number
): Column<DataTableFeatures, TData>[] | undefined => (span > 1 ? cells.slice(position, position + span).map(({ column }) => column) : undefined);

/**
 * The cells of a row. Cells that other cells span over are left out. A table that virtualizes its columns only renders the ones in its window, with spacers
 * between them, and keys them so a cell keeps its element (and its focus and slotted content) while the window moves.
 */
export function renderRowCells<TData extends Row>(
  context: BodyCellContext<TData>,
  row: TanstackRow<DataTableFeatures, TData>,
  groupStartColumnIds: ReadonlySet<string>,
  keyed: boolean
): unknown {
  const cells = getVisibleCells(row);
  const { columnWindow, cellSpans } = context;
  if (!columnWindow && !cellSpans) {
    return keyed
      ? repeat(
          cells,
          cell => cell.id,
          cell => renderBodyCell(context, cell, row.id, groupStartColumnIds)
        )
      : cells.map(cell => renderBodyCell(context, cell, row.id, groupStartColumnIds));
  }

  const entries = cells.flatMap((cell, position): CellEntry<TData>[] => {
    const { rowSpan, colSpan, covered } = cellSpans?.get(cell) ?? NO_SPAN;
    return covered ? [] : [{ cell, rowSpan, colSpan, position }];
  });

  if (columnWindow) {
    const slots = planColumns(
      columnWindow,
      entries,
      entry => {
        const index = columnWindow.indexes.get(entry.cell.column.id);
        return index === undefined ? undefined : { index, count: entry.colSpan };
      },
      entry => entry.cell.id
    );
    return repeat(
      slots,
      slot => slot.key,
      slot =>
        slot.kind === 'spacer'
          ? renderColumnSpacer(slot.span, slot.width)
          : renderBodyCell(context, slot.entry.cell, row.id, groupStartColumnIds, {
              rowSpan: slot.entry.rowSpan,
              colSpan: slot.span,
              colIndex: slot.index,
              columns: getSpannedColumns(cells, slot.index, slot.span)
            })
    );
  }

  const renderEntry = ({ cell, rowSpan, colSpan, position }: CellEntry<TData>): TemplateResult =>
    renderBodyCell(context, cell, row.id, groupStartColumnIds, { rowSpan, colSpan, columns: getSpannedColumns(cells, position, colSpan) });
  return keyed
    ? repeat(
        entries,
        entry => entry.cell.id,
        entry => renderEntry(entry)
      )
    : entries.map(entry => renderEntry(entry));
}

/**
 * The layout of a cell that spans columns. A cell pinned to the end sticks by the columns after the last one it covers, and one pinned to the start has the
 * border of the region when its last column is the edge. In a virtualized table, whose rows are flex rows that ignore `colspan`, it is as wide as the columns.
 */
function getSpanLayout<TData extends Row>(layout: ColumnLayout, columns: ReadonlyArray<Column<DataTableFeatures, TData>>, flexRow: boolean): ColumnLayout {
  const last = columns[columns.length - 1];
  const pin = getColumnPin(columns[0]);
  const style = { ...layout.style, ...(pin === 'end' && getPinnedColumnStyle(last)) };
  if (flexRow) {
    const widths = columns.map(column => getColumnWidthStyle(column));
    style.width = widths.every(Boolean) ? `calc(${widths.join(' + ')})` : null;
    style['flex-grow'] = widths.every(Boolean) ? '0' : String(columns.length);
  }
  return { style, classes: pin === 'start' ? getPinnedColumnClasses(last) : layout.classes };
}

export function renderBodyCell<TData extends Row>(
  context: BodyCellContext<TData>,
  cell: Cell<DataTableFeatures, TData>,
  rowId: string,
  groupStartColumnIds: ReadonlySet<string>,
  placement?: CellPlacement<TData>
): TemplateResult {
  const { host, cellSelection, cellRender, columnLayouts } = context;
  const columnLayout = columnLayouts.get(cell.column.id) ?? getColumnLayout(cell.column);
  const layout = placement?.columns ? getSpanLayout(columnLayout, placement.columns, host.virtualized) : columnLayout;
  const rowSpan = placement?.rowSpan ?? 1;
  const colSpan = placement?.colSpan ?? 1;
  const editable = !isGroupRow(cell.row) && isCellEditable(cell as Cell<DataTableFeatures, any>);
  const selectable = host.cellSelection && canSelectCell(cell);
  const selected = selectable && cell.getIsSelected();
  const edges = selected ? cell.getSelectionEdges() : undefined;
  const headerColumn = !!cell.column.columnDef.meta?.headerColumn && !isGroupRow(cell.row);
  const isGroupLabel = isGroupRow(cell.row) && getGroupLabelCell(cell.row)?.id === cell.id;
  const cellClasses = classMap({
    ...layout.classes,
    'cell-selectable': selectable,
    'cell-selected': selected,
    'selection-top': !!edges?.top,
    'selection-right': !!edges?.right,
    'selection-bottom': !!edges?.bottom,
    'selection-left': !!edges?.left,
    'select-column': host.rowSelection && cell.column.columnDef.id === SELECT_COLUMN_ID,
    'expander-column': cell.column.columnDef.id === EXPANDER_COLUMN_ID,
    'editable-cell': editable,
    'header-column-cell': headerColumn,
    'group-start': groupStartColumnIds.has(cell.column.id)
  });
  const cellStyle = styleMap(layout.style);
  const tabindex = ifDefined(selectable ? (cell.id === cellSelection.tabStopId ? 0 : -1) : undefined);
  const stopRowClickPropagation =
    cell.column.columnDef.meta?.stopRowClickPropagation ||
    cell.column.columnDef.id === SELECT_COLUMN_ID ||
    cell.column.columnDef.id === EXPANDER_COLUMN_ID ||
    editable;
  const content = html`<div class="cell-content" part="body-cell-content cell-content">${renderCellContent(context, cell, rowId)}</div>`;
  const onMouseDown = selectable ? (evt: MouseEvent) => cellSelection.onCellMouseDown(evt, cell) : nothing;
  const onMouseEnter = selectable ? cell.getSelectionExtendHandler() : nothing;
  const onKeydown = selectable ? (evt: KeyboardEvent) => cellSelection.onCellKeydown(evt, cell) : nothing;
  const onFocus = selectable ? () => cellSelection.onCellFocus(cell) : nothing;
  const align = ifDefined(isGroupLabel ? undefined : cell.column.columnDef.meta?.align);
  const format = formatAttribute(isGroupLabel ? undefined : cell.column.columnDef.meta?.formatAttribute);
  const dataRowId = ifDefined(selectable ? cell.row.id : undefined);
  const dataColumnId = ifDefined(selectable ? cell.column.id : undefined);
  const ariaSelected = ifDefined(selectable ? String(selected) : undefined);
  const ariaColIndex = ifDefined(placement?.colIndex === undefined ? undefined : placement.colIndex + 1);
  const spanRows = ifDefined(rowSpan > 1 ? rowSpan : undefined);
  const spanColumns = ifDefined(colSpan > 1 ? colSpan : undefined);
  const ariaColSpan = ifDefined(host.virtualized && colSpan > 1 ? colSpan : undefined);

  if (headerColumn) {
    return html`
      <th
        scope="row"
        part="body-cell cell"
        style=${cellStyle}
        class=${cellClasses}
        id=${cell.column.id}
        data-column-key=${cell.column.id}
        data-row-id=${dataRowId}
        data-column-id=${dataColumnId}
        tabindex=${tabindex}
        aria-selected=${ariaSelected}
        aria-colindex=${ariaColIndex}
        aria-colspan=${ariaColSpan}
        rowspan=${spanRows}
        colspan=${spanColumns}
        @mousedown=${onMouseDown}
        @mouseenter=${onMouseEnter}
        @keydown=${onKeydown}
        @focus=${onFocus}
        ${queueCellRender(cellRender, cell as Cell<DataTableFeatures, any>)}
        data-align=${align}
        ${format}
        ?data-forge-stop-row-click-propagation=${stopRowClickPropagation}>
        ${content}
      </th>
    `;
  }

  return html`
    <td
      part="body-cell cell"
      style=${cellStyle}
      class=${cellClasses}
      id=${cell.column.id}
      data-column-key=${cell.column.id}
      data-row-id=${dataRowId}
      data-column-id=${dataColumnId}
      tabindex=${tabindex}
      aria-selected=${ariaSelected}
      aria-colindex=${ariaColIndex}
      aria-colspan=${ariaColSpan}
      rowspan=${spanRows}
      colspan=${spanColumns}
      @mousedown=${onMouseDown}
      @mouseenter=${onMouseEnter}
      @keydown=${onKeydown}
      @focus=${onFocus}
      ${queueCellRender(cellRender, cell as Cell<DataTableFeatures, any>)}
      data-align=${align}
      ${format}
      ?data-forge-stop-row-click-propagation=${stopRowClickPropagation}>
      ${content}
    </td>
  `;
}

function renderCellContent<TData extends Row>(context: BodyCellContext<TData>, cell: Cell<DataTableFeatures, TData>, rowId: string): unknown {
  if (isGroupRow(cell.row)) {
    return renderGroupRowCellContent(context, cell);
  }

  const slotName = getCellSlotName(rowId, cell.column.id);
  if (context.cellSlot.hasContent(rowId, cell.column.id)) {
    removeTemplateSlotElement(context.host, rowId, cell.column.id);
    return html`<slot name=${slotName}></slot>`;
  }

  const columnTemplate = context.cellSlot.getColumnTemplate(cell.column.id);
  if (!columnTemplate && !cell.column.columnDef.meta?.cellSlot) {
    return FlexRender({ cell });
  }

  const renderSlot = (): TemplateResult =>
    html`<slot ${lightDomRender(context.host, cell as Cell<DataTableFeatures, any>, columnTemplate)} name=${slotName}></slot>`;
  return columnTemplate ? renderSlot() : guard([cell.column], renderSlot);
}

function renderGroupRowCellContent<TData extends Row>({ host, table }: BodyCellContext<TData>, cell: Cell<DataTableFeatures, TData>): unknown {
  if (cell.column.id === SELECT_COLUMN_ID) {
    return host.rowSelection === 'multiple' ? renderGroupCheckbox(table, cell) : nothing;
  }

  return renderGroupRowCell(cell);
}
