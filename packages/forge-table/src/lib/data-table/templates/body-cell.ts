import { FlexRender, type Cell, type Row as TanstackRow, type Table } from '@tanstack/lit-table';
import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { guard } from 'lit/directives/guard.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import { EXPANDER_COLUMN_ID, SELECT_COLUMN_ID } from '../constants.js';
import type { DataTableElement } from '../data-table.js';
import { queueCellRender } from '../directives/cell-render.js';
import { canSelectCell, getVisibleCells, isGroupRow } from '../features/capabilities.js';
import { formatAttribute } from '../directives/format-attribute.js';
import { lightDomRender } from '../directives/light-dom-render.js';
import type { CellRenderController } from '../features/cell-render.js';
import { getCellSlotName, removeTemplateSlotElement, type CellSlotController } from '../features/cell-slot.js';
import type { CellSelectionController } from '../features/cell-selection.js';
import { getColumnLayout, type ColumnLayout } from '../features/column-layout.js';
import { planRowCells, type ColumnWindow } from '../features/column-virtualization.js';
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
}

/**
 * The cells of a row. A table that virtualizes its columns only renders the ones in its window, with spacers between them, and keys them so a cell
 * keeps its element (and its focus and slotted content) while the window moves.
 */
export function renderRowCells<TData extends Row>(
  context: BodyCellContext<TData>,
  row: TanstackRow<DataTableFeatures, TData>,
  groupStartColumnIds: ReadonlySet<string>,
  keyed: boolean
): unknown {
  const cells = getVisibleCells(row);
  const { columnWindow } = context;
  if (columnWindow) {
    return repeat(
      planRowCells(columnWindow, cells),
      slot => slot.key,
      slot => (slot.kind === 'spacer' ? renderColumnSpacer(slot.span, slot.width) : renderBodyCell(context, slot.entry, row.id, groupStartColumnIds))
    );
  }
  return keyed
    ? repeat(
        cells,
        cell => cell.id,
        cell => renderBodyCell(context, cell, row.id, groupStartColumnIds)
      )
    : cells.map(cell => renderBodyCell(context, cell, row.id, groupStartColumnIds));
}

export function renderBodyCell<TData extends Row>(
  context: BodyCellContext<TData>,
  cell: Cell<DataTableFeatures, TData>,
  rowId: string,
  groupStartColumnIds: ReadonlySet<string>
): TemplateResult {
  const { host, cellSelection, cellRender, columnLayouts } = context;
  const layout = columnLayouts.get(cell.column.id) ?? getColumnLayout(cell.column);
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
  const columnIndex = context.columnWindow?.indexes.get(cell.column.id);
  const ariaColIndex = ifDefined(columnIndex === undefined ? undefined : columnIndex + 1);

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

  return cell.column.columnDef.meta?.cellSlot
    ? guard([cell.column], () => html`<slot ${lightDomRender(context.host, cell as Cell<DataTableFeatures, any>)} name=${slotName}></slot>`)
    : FlexRender({ cell });
}

function renderGroupRowCellContent<TData extends Row>({ host, table }: BodyCellContext<TData>, cell: Cell<DataTableFeatures, TData>): unknown {
  if (cell.column.id === SELECT_COLUMN_ID) {
    return host.rowSelection === 'multiple' ? renderGroupCheckbox(table, cell) : nothing;
  }

  return renderGroupRowCell(cell);
}
