import type { Row as TanstackRow } from '@tanstack/lit-table';
import { html, nothing, type TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { DEFAULT_ROW_HEIGHT, DENSE_ROW_HEIGHT } from '../constants.js';
import { getGroupStartColumnIds } from '../columns/column-utils.js';
import { getVisibleCells, isRowSelected } from '../features/capabilities.js';
import { CLICKABLE_CLASS, hasRowClickAction } from '../features/row-click.js';
import { getDisplayedPinnedRows, type RowPinPosition } from '../features/row-pinning.js';
import { getPinnedRowIndex } from '../features/row-indexing.js';
import { setRowName } from '../features/row-meta.js';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';
import type { BodyContext } from './body.js';
import { renderBodyCell } from './body-cell.js';

/**
 * Renders the rows pinned to the top or bottom of the table, in a `tbody` of their own that sticks to the edge of the scroll container, outside the
 * paginated and virtualized rows. They have no detail row.
 *
 * In a virtualized table the rows of the body are absolutely positioned flex rows, so the pinned rows are too, at the constant row height.
 */
export function renderPinnedRows<TData extends Row>(context: BodyContext<TData>, position: RowPinPosition): TemplateResult | typeof nothing {
  const { host, table, rowClick } = context;
  const rows = getDisplayedPinnedRows(table, position);
  if (!rows.length) {
    return nothing;
  }

  const virtualized = host.virtualized;
  const rowHeight = host.dense ? DENSE_ROW_HEIGHT : DEFAULT_ROW_HEIGHT;
  const groupStartColumnIds = getGroupStartColumnIds(table);
  const renderRow = (row: TanstackRow<DataTableFeatures, TData>, index: number): TemplateResult => {
    const name = host.getRowName(row.original, row.index);
    const { nameId } = setRowName(row, name);
    rowClick.registerRow(nameId, row);
    return html`
      <tr
        id=${nameId}
        aria-label=${name}
        aria-rowindex=${ifDefined(getPinnedRowIndex(context.rowIndexing, position, index))}
        data-pinned=${position}
        class=${classMap({
          'pinned-row': true,
          selected: isRowSelected(row),
          [CLICKABLE_CLASS]: host.allowRowClick && hasRowClickAction(row),
          'virtualized-tr': virtualized
        })}
        part="body-tr tr pinned-tr"
        style=${virtualized ? `transform: translateY(${index * rowHeight}px); width: 100%; height: ${rowHeight}px` : nothing}>
        ${repeat(
          getVisibleCells(row),
          cell => cell.id,
          cell => renderBodyCell(context, cell, row.id, groupStartColumnIds)
        )}
      </tr>
    `;
  };

  return html`<tbody
    class="pinned-tbody pinned-${position}-tbody"
    part="pinned-tbody"
    style=${virtualized ? `height: ${rows.length * rowHeight}px` : nothing}
    @click=${rowClick.onClick}
    @dblclick=${rowClick.onDoubleClick}>
    ${repeat(rows, row => row.id, renderRow)}
  </tbody>`;
}
