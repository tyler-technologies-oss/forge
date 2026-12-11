import { FlexRender, type Header, type HeaderGroup, type SortingState, type Table } from '@tanstack/lit-table';
import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import { svg } from 'lit/static-html.js';
import type { ColumnMenuElement } from '../../column-menu/column-menu.js';
import { COLUMN_MENU_TAG_NAME } from '../../column-menu/constants.js';
import { getColumnMenuItems } from '../../column-menu/items.js';
import { canColumnBeReordered, getGroupStartColumnIds } from '../columns/column-utils.js';
import { EXPANDER_COLUMN_ID, GROUPS_COLUMN_ID, SELECT_COLUMN_ID } from '../constants.js';
import type { ColumnReorderController } from '../controllers/column-reorder-controller.js';
import type { DataTableElement } from '../data-table.js';
import type { ColumnRenameController } from '../features/column-rename.js';
import type { ColumnFilterFnController } from '../features/filter-fn.js';
import { getPinnedColumnClasses, getPinnedColumnStyle } from '../features/column-pinning.js';
import { isColumnResizable } from '../features/column-opt-in.js';
import { canFilterColumn, canSortColumn, getColumnSortDirection } from '../features/capabilities.js';

import { getColumnWidthStyle } from '../features/column-sizing.js';
import { getHeaderRowIndex, type RowIndexing } from '../features/row-indexing.js';
import { getColumnHeaderId, getColumnHeaderTextId } from '../features/row-meta.js';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';
import { planHeaders, type ColumnPlacement, type ColumnWindow } from '../features/column-virtualization.js';
import { renderColumnSpacer } from './column-spacer.js';
import { renderFilterContainer } from './filter-fields.js';

export interface HeaderContext<TData extends Row> {
  host: DataTableElement<TData>;
  table: Table<DataTableFeatures, TData>;
  sorting: SortingState;
  rename: ColumnRenameController<TData>;
  filterFn: ColumnFilterFnController<TData>;
  reorder: ColumnReorderController<TData> | null;
  rowIndexing?: RowIndexing;
  columnWindow?: ColumnWindow;
}

type TableHeader<TData extends Row> = Header<DataTableFeatures, TData, unknown>;
type TableHeaderGroup<TData extends Row> = HeaderGroup<DataTableFeatures, TData>;

const SORT_ICON = svg`<svg class="sort-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M0 0h24v24H0V0z" fill="none"/><path d="M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z"/></svg>`;

export function renderTableHeader<TData extends Row>(context: HeaderContext<TData>): TemplateResult {
  const headerGroups = context.table.getHeaderGroups();
  const groupStartColumnIds = getGroupStartColumnIds(context.table);
  const { columnWindow } = context;
  return html`${headerGroups.map(
    (headerGroup, position) => html`
      <tr part="head-tr tr" aria-rowindex=${ifDefined(getHeaderRowIndex(context.rowIndexing, position))}>
        ${columnWindow
          ? repeat(
              planHeaders(columnWindow, headerGroup.headers),
              slot => slot.key,
              slot =>
                slot.kind === 'spacer'
                  ? renderColumnSpacer(slot.span, slot.width)
                  : renderHeaderCell(context, slot.entry, headerGroup, headerGroups, groupStartColumnIds, { index: slot.index, span: slot.span })
            )
          : headerGroup.headers.map(header => renderHeaderCell(context, header, headerGroup, headerGroups, groupStartColumnIds))}
      </tr>
    `
  )}`;
}

function renderHeaderCell<TData extends Row>(
  context: HeaderContext<TData>,
  header: TableHeader<TData>,
  headerGroup: TableHeaderGroup<TData>,
  headerGroups: TableHeaderGroup<TData>[],
  groupStartColumnIds: ReadonlySet<string>,
  placement?: ColumnPlacement
): TemplateResult {
  const { host, table, rename, filterFn, reorder } = context;
  const colSpan = placement?.span ?? header.colSpan;
  const { column } = header;
  const isGroupHeader = headerGroup.depth < headerGroups.length - 1;
  const isGroupStart = groupStartColumnIds.has(header.getLeafHeaders()[0].column.id);
  const { header: headerDef } = column.columnDef;
  const hasHeader = typeof headerDef === 'function' || !!headerDef?.length;
  const isParent = (column.columns?.length ?? 0) > 0;
  const isLeadingColumn = [SELECT_COLUMN_ID, EXPANDER_COLUMN_ID, GROUPS_COLUMN_ID].includes(column.columnDef.id ?? '');
  const canAcceptDrop = host.reorderable && !isLeadingColumn && ((isParent && !header.isPlaceholder) || hasHeader);
  const isRenaming = rename.isRenaming(column.id);
  const canBeDragged = canAcceptDrop && hasHeader && !header.isPlaceholder && !isRenaming && canColumnBeReordered(column);
  const canRename = !header.isPlaceholder && !isRenaming && rename.canRename(column);
  const sortClickHandler =
    host.sortable && canSortColumn(column) && !canBeDragged
      ? column.getToggleSortingHandler()
      : canBeDragged
        ? (evt: MouseEvent) => {
            if (!reorder?.consumeDragClick() && host.sortable && canSortColumn(column)) {
              column.getToggleSortingHandler()?.(evt);
            }
          }
        : null;
  const sortDirection = getColumnSortDirection(column);
  const isSortable = host.sortable && !header.isPlaceholder && !isRenaming && canSortColumn(column);
  const toggleSorting = isSortable ? column.getToggleSortingHandler() : undefined;
  const onSortKeydown = (evt: KeyboardEvent): void => {
    if (evt.target !== evt.currentTarget || (evt.key !== 'Enter' && evt.key !== ' ')) {
      return;
    }
    evt.preventDefault();
    toggleSorting?.(evt);
  };
  const hasColumnMenu = !isLeadingColumn && !header.isPlaceholder && !isParent && getColumnMenuItems(column, { reorderable: host.reorderable }).length > 0;
  const onHeaderContextMenu = (evt: MouseEvent): void => {
    const menu = (evt.currentTarget as HTMLElement).querySelector<ColumnMenuElement<TData>>(COLUMN_MENU_TAG_NAME);
    if (!menu) {
      return;
    }
    evt.preventDefault();
    menu.openMenu(evt);
  };
  return html`
    <th
      id=${getColumnHeaderId(column.id)}
      scope=${isGroupHeader ? 'colgroup' : 'col'}
      part="head-cell cell"
      colspan=${ifDefined(colSpan > 1 ? colSpan : undefined)}
      aria-colindex=${ifDefined(placement && placement.index + 1)}
      aria-sort=${ifDefined(host.sortable && sortDirection ? (sortDirection === 'asc' ? 'ascending' : 'descending') : undefined)}
      style=${styleMap({ width: getColumnWidthStyle(column), ...getPinnedColumnStyle(column) })}
      class=${classMap({
        ...getPinnedColumnClasses(column),
        'sort-asc': sortDirection === 'asc',
        'sort-desc': sortDirection === 'desc',
        'select-column': host.rowSelection && column.columnDef.id === SELECT_COLUMN_ID,
        'expander-column': column.columnDef.id === EXPANDER_COLUMN_ID,
        'group-header': isGroupHeader,
        'group-start': isGroupStart,
        renaming: isRenaming
      })}
      data-column-id=${column.id}
      @dragover=${canAcceptDrop ? (evt: DragEvent) => reorder?.onDragOver(evt, column) : nothing}
      @drop=${canAcceptDrop ? (evt: DragEvent) => reorder?.onDrop(evt, column) : nothing}
      @contextmenu=${hasColumnMenu ? onHeaderContextMenu : nothing}>
      <div
        class="cell-container"
        part="head-cell-container"
        draggable=${canBeDragged ? 'true' : 'false'}
        @dragstart=${canBeDragged ? (evt: DragEvent) => reorder?.onDragStart(evt, column) : nothing}
        @dragend=${canBeDragged ? (evt: DragEvent) => reorder?.onDragEnd(evt) : nothing}
        style=${styleMap({
          cursor: host.sortable && canSortColumn(column) ? 'default' : canBeDragged ? 'grab' : 'default',
          userSelect: canBeDragged ? 'none' : null
        })}>
        <div
          part="head-cell-content cell-content"
          class=${classMap({ 'cell-content': true, sortable: isSortable })}
          role=${ifDefined(isSortable ? 'button' : undefined)}
          tabindex=${ifDefined(isSortable ? 0 : undefined)}
          @keydown=${isSortable ? onSortKeydown : nothing}
          @click=${canRename && sortClickHandler
            ? (evt: MouseEvent) => {
                rename.captureSortingBeforeClick(evt);
                sortClickHandler(evt);
              }
            : sortClickHandler}
          @dblclick=${canRename ? () => rename.onHeaderDoubleClick(column) : nothing}>
          ${isRenaming
            ? rename.renderInput(column)
            : html`<span class="cell-text" id=${getColumnHeaderTextId(column.id)}>${header.isPlaceholder ? null : FlexRender({ header })}</span>`}
          ${renderSortIndicator(context, header)}
        </div>
        ${hasColumnMenu
          ? html`<forge-data-table-column-menu .table=${table} .column=${column} .reorderable=${host.reorderable}></forge-data-table-column-menu>`
          : nothing}
      </div>
      ${host.filterable && canFilterColumn(column) ? renderFilterContainer(column, filterFn) : nothing} ${renderResizer(context, header)}
    </th>
  `;
}

function renderSortIndicator<TData extends Row>({ host, sorting }: HeaderContext<TData>, header: TableHeader<TData>): TemplateResult | typeof nothing {
  if (!host.sortable || !getColumnSortDirection(header.column)) {
    return nothing;
  }

  return html` ${sorting.length > 1 ? html`<span class="sort-index" part="sort-index">${header.column.getSortIndex() + 1}</span>` : nothing} ${SORT_ICON} `;
}

function renderResizer<TData extends Row>({ host, table }: HeaderContext<TData>, header: TableHeader<TData>): TemplateResult | typeof nothing {
  if (!isColumnResizable(header.column) || header.isPlaceholder) {
    return nothing;
  }

  return html`<div
    @doubleclick=${() => header.column.resetSize()}
    @mousedown=${header.getResizeHandler()}
    @touchstart=${header.getResizeHandler()}
    class=${classMap({ resizer: true, [table.options.columnResizeDirection ?? 'ltr']: true, resizing: header.column.getIsResizing() })}></div>`;
}
