import type { Row as TanstackRow } from '@tanstack/lit-table';
import { html, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import { getGroupStartColumnIds } from '../columns/column-utils.js';
import { getVisibleCells, getVisibleLeafColumns, isGroupRow, isRowSelected } from '../features/capabilities.js';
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
import { renderBodyCell, type BodyCellContext } from './body-cell.js';
import { renderEmptyState } from './empty-state.js';
import { renderPageFiller } from './page-filler.js';
import { renderSkeletonBody } from './skeleton-body.js';

export interface BodyContext<TData extends Row> extends BodyCellContext<TData> {
  filtered: boolean;
  rowClick: RowClickController<TData>;
  virtualization: RowVirtualization<TData>;
  pagination: PaginationController<TData>;
  rowIndexing?: RowIndexing;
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
  if (!table.getRowModel().rows.length) {
    return renderEmptyState({
      colSpan: Math.max(getVisibleLeafColumns(table).length, 1),
      filtered,
      onClearFilters: () => {
        table.setColumnFilters([]);
        table.setGlobalFilter(undefined);
      }
    });
  }
  const virtualizer = host.virtualized ? context.virtualization.getVirtualizer() : undefined;
  if (virtualizer) {
    return renderVirtualizedTableBody(context, virtualizer);
  }
  return html`${renderTableBody(context)}${renderPageFiller(
    Math.max(getVisibleLeafColumns(table).length, 1),
    context.pagination.getPaddingHeight(table.getRowModel().rows.length)
  )}`;
}

function getRowMeta<TData extends Row>(context: BodyContext<TData>, row: TanstackRow<DataTableFeatures, TData>): RowMeta {
  const { host, table, rowClick } = context;
  const meta = setRowName(row, isGroupRow(row) ? getGroupRowName(table, row) : host.getRowName(row.original, row.index));
  rowClick.registerRow(meta.nameId, row);
  return meta;
}

function renderTableBody<TData extends Row>(context: BodyContext<TData>): TemplateResult {
  const { host, table, rowClick } = context;
  const groupStartColumnIds = getGroupStartColumnIds(table);
  return html`<tbody class="standard-tbody" @click=${rowClick.onClick} @dblclick=${rowClick.onDoubleClick}>
    ${repeat(
      table.getRowModel().rows,
      row => row.id,
      (row, position) => {
        const { name, nameId } = getRowMeta(context, row);
        return html`
          <tr
            id=${nameId}
            aria-label=${name}
            aria-rowindex=${ifDefined(getBodyRowIndex(context.rowIndexing, position))}
            class=${classMap({
              selected: isRowSelected(row),
              'group-row': isGroupRow(row),
              [CLICKABLE_CLASS]: host.allowRowClick && hasRowClickAction(row)
            })}
            part=${isGroupRow(row) ? 'body-tr tr group-tr' : 'body-tr tr'}>
            ${getVisibleCells(row).map(cell => renderBodyCell(context, cell, row.id, groupStartColumnIds))}
          </tr>
          ${renderRowDetail(host, row)}
        `;
      }
    )}
  </tbody>`;
}

// TODO: how to handle expanded content in virtualized rows?
function renderVirtualizedTableBody<TData extends Row>(context: BodyContext<TData>, virtualizer: RowVirtualizer): TemplateResult {
  const { host, table, rowClick } = context;
  const rows = table.getRowModel().rows;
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
            ${repeat(
              getVisibleCells(row),
              cell => cell.id,
              cell => renderBodyCell(context, cell, row.id, groupStartColumnIds)
            )}
          </tr>
        `;
      }
    )}
  </tbody>`;
}
