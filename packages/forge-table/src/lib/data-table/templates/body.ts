import type { Row as TanstackRow } from '@tanstack/lit-table';
import { html, nothing, TemplateResult } from 'lit';
import { guard } from 'lit/directives/guard.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import { getGroupStartColumnIds } from '../columns/column-utils.js';
import { getCenterRows, getVisibleLeafColumns, isGroupRow, isRowExpanded, isRowSelected } from '../features/capabilities.js';
import { getColumnLayoutsKey } from '../features/column-layout.js';
import { CLICKABLE_CLASS, hasRowClickAction, type RowClickController } from '../features/row-click.js';
import { getGroupRowName } from '../features/row-grouping.js';
import { getBodyRowIndex, type RowIndexing } from '../features/row-indexing.js';
import type { PaginationController } from '../features/pagination.js';
import { setRowName, type RowMeta } from '../features/row-meta.js';
import { renderRowDetail } from '../features/expander.js';
import type { RowVirtualization, RowVirtualizer } from '../features/virtualization.js';
import type { DataTableFeatures } from '../table-features.js';
import { BUSY_SKELETON_ROW_COUNT } from '../constants.js';
import type { Row } from '../types.js';
import { renderRowCells, type BodyCellContext } from './body-cell.js';
import { renderEmptyState } from './empty-state.js';
import { renderMeasuredTableBody } from './measured-body.js';
import { renderPageFiller } from './page-filler.js';
import { renderPinnedRows } from './pinned-rows.js';
import { renderSkeletonBody } from './skeleton-body.js';

export interface BodyContext<TData extends Row> extends BodyCellContext<TData> {
  filtered: boolean;
  rowClick: RowClickController<TData>;
  virtualization: RowVirtualization<TData>;
  pagination: PaginationController<TData>;
  rowIndexing?: RowIndexing;
  /**
   * Set while `memoizeRows` is on: `epoch` changes whenever something other than a row's own state changed, which renders every row again.
   */
  rowMemo?: { epoch: number };
}

export function renderBody<TData extends Row>(context: BodyContext<TData>): TemplateResult {
  const { host, table, filtered } = context;
  context.rowClick.resetRows();
  if (host.busy) {
    return html`${renderSkeletonBody(table, BUSY_SKELETON_ROW_COUNT)}${renderPageFiller(
      Math.max(getVisibleLeafColumns(table).length, 1),
      context.pagination.getPaddingHeight(BUSY_SKELETON_ROW_COUNT)
    )}`;
  }
  const pinnedTop = renderPinnedRows(context, 'top');
  const pinnedBottom = renderPinnedRows(context, 'bottom');
  if (!getCenterRows(table).length) {
    const hasPinnedRows = pinnedTop !== nothing || pinnedBottom !== nothing;
    const emptyState =
      hasPinnedRows && !filtered
        ? nothing
        : renderEmptyState({
            colSpan: Math.max(getVisibleLeafColumns(table).length, 1),
            filtered,
            onClearFilters: () => {
              table.setColumnFilters([]);
              table.setGlobalFilter(undefined);
            }
          });
    return html`${pinnedTop}${emptyState}${pinnedBottom}`;
  }
  if (host.virtualized) {
    const virtualizer = context.virtualization.getVirtualizer();
    if (!virtualizer) {
      return html`${pinnedTop}
        <tbody class="virtualized-tbody"></tbody>
        ${pinnedBottom}`;
    }
    const virtualBody = host.variableRowHeight ? renderMeasuredTableBody(context, virtualizer) : renderVirtualizedTableBody(context, virtualizer);
    return html`${pinnedTop}${virtualBody}${pinnedBottom}`;
  }
  return html`${pinnedTop}${renderTableBody(context)}${pinnedBottom}${renderPageFiller(
    Math.max(getVisibleLeafColumns(table).length, 1),
    context.pagination.getPaddingHeight(table.getRowModel().rows.length)
  )}`;
}

export function getRowMeta<TData extends Row>(context: BodyContext<TData>, row: TanstackRow<DataTableFeatures, TData>): RowMeta {
  const { host, table, rowClick } = context;
  const meta = setRowName(row, isGroupRow(row) ? getGroupRowName(table, row) : host.getRowName(row.original, row.index));
  rowClick.registerRow(meta.nameId, row);
  return meta;
}

function renderTableBody<TData extends Row>(context: BodyContext<TData>): TemplateResult {
  const { host, table, rowClick, rowMemo, cellSelection } = context;
  const groupStartColumnIds = getGroupStartColumnIds(table);
  const layoutKey = rowMemo
    ? `${getColumnLayoutsKey(context.columnLayouts, groupStartColumnIds)}|${[...(context.columnWindow?.renderedIndexes ?? [])].join(',')}`
    : '';
  return html`<tbody class="standard-tbody" @click=${rowClick.onClick} @dblclick=${rowClick.onDoubleClick}>
    ${repeat(
      getCenterRows(table),
      row => row.id,
      (row, position) => {
        const { name, nameId } = getRowMeta(context, row);
        const ariaRowIndex = getBodyRowIndex(context.rowIndexing, position);
        const renderRow = (): TemplateResult => html`
          <tr
            id=${nameId}
            aria-label=${name}
            aria-rowindex=${ifDefined(ariaRowIndex)}
            class=${classMap({
              selected: isRowSelected(row),
              'group-row': isGroupRow(row),
              [CLICKABLE_CLASS]: host.allowRowClick && hasRowClickAction(row)
            })}
            part=${isGroupRow(row) ? 'body-tr tr group-tr' : 'body-tr tr'}>
            ${renderRowCells(context, row, groupStartColumnIds, false)}
          </tr>
        `;
        const rowTemplate =
          rowMemo && !isGroupRow(row)
            ? guard(
                [
                  rowMemo.epoch,
                  layoutKey,
                  row,
                  name,
                  nameId,
                  ariaRowIndex,
                  isRowSelected(row),
                  isRowExpanded(row),
                  host.cellSelection ? cellSelection.state : undefined,
                  host.cellSelection ? cellSelection.tabStopId : undefined,
                  context.cellSpans?.index,
                  context.cellSpans?.detailKey
                ],
                renderRow
              )
            : renderRow();
        return html`${rowTemplate}${renderRowDetail(host, row)}`;
      }
    )}
  </tbody>`;
}

// TODO: how to handle expanded content in virtualized rows?
function renderVirtualizedTableBody<TData extends Row>(context: BodyContext<TData>, virtualizer: RowVirtualizer): TemplateResult {
  const { host, table, rowClick } = context;
  const rows = getCenterRows(table);
  context.virtualization.clearItems();
  if (virtualizer.options.count !== rows.length) {
    virtualizer.setOptions({ ...virtualizer.options, count: rows.length });
  }
  const virtualItems = virtualizer.getVirtualItems();
  const totalHeight = virtualizer.getTotalSize();
  const groupStartColumnIds = getGroupStartColumnIds(table);

  return html`<tbody
    class="virtualized-tbody"
    @click=${rowClick.onClick}
    @dblclick=${rowClick.onDoubleClick}
    style=${styleMap({
      position: 'relative',
      height: `${totalHeight}px`
    })}>
    ${repeat(
      virtualItems,
      item => item.key,
      item => {
        const row = rows[item.index];
        const { name, nameId } = getRowMeta(context, row);
        return html`
          <tr
            id=${nameId}
            aria-label=${name}
            aria-rowindex=${ifDefined(getBodyRowIndex(context.rowIndexing, item.index))}
            data-index="${item.index}"
            class=${classMap({
              selected: isRowSelected(row),
              'group-row': isGroupRow(row),
              [CLICKABLE_CLASS]: host.allowRowClick && hasRowClickAction(row),
              'virtualized-tr': true
            })}
            part=${isGroupRow(row) ? 'body-tr tr group-tr' : 'body-tr tr'}
            style=${styleMap({
              position: 'absolute',
              transform: `translateY(${item.start}px)`,
              width: '100%',
              height: `${item.size}px`
            })}>
            ${renderRowCells(context, row, groupStartColumnIds, true)}
          </tr>
        `;
      }
    )}
  </tbody>`;
}
