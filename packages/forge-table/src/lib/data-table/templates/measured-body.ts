import { html, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { ref } from 'lit/directives/ref.js';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import { getGroupStartColumnIds } from '../columns/column-utils.js';
import { DEFAULT_ROW_HEIGHT, DENSE_ROW_HEIGHT } from '../constants.js';
import { getCenterRows, getVisibleCells, isGroupRow, isRowSelected } from '../features/capabilities.js';
import { renderRowDetail } from '../features/expander.js';
import { CLICKABLE_CLASS, hasRowClickAction } from '../features/row-click.js';
import { getBodyRowIndex } from '../features/row-indexing.js';
import { getVirtualRowItems, type RowVirtualizer } from '../features/virtualization.js';
import type { Row } from '../types.js';
import { renderBodyCell } from './body-cell.js';
import { getRowMeta, type BodyContext } from './body.js';

/**
 * Renders the body of a virtualized table that measures its rows (`variableRowHeight`).
 *
 * A row is as tall as its content, with the height of a row of the table as its least, and the virtualizer measures each rendered row and measures it again
 * when its size changes. The detail row of an expanded row is a virtual item of its own, so it is measured apart from its row and a detail that is still
 * loading moves only the rows below it.
 */
export function renderMeasuredTableBody<TData extends Row>(context: BodyContext<TData>, virtualizer: RowVirtualizer): TemplateResult {
  const { host, table, rowClick, virtualization } = context;
  const items = getVirtualRowItems(host, getCenterRows(table));
  virtualization.setItems(items);

  const virtualItems = virtualizer.getVirtualItems();
  const groupStartColumnIds = getGroupStartColumnIds(table);
  const minHeight = host.dense ? DENSE_ROW_HEIGHT : DEFAULT_ROW_HEIGHT;

  return html`<tbody
    class="virtualized-tbody"
    @click=${rowClick.onClick}
    @dblclick=${rowClick.onDoubleClick}
    style=${styleMap({
      position: 'relative',
      height: `${virtualizer.getTotalSize()}px`
    })}>
    ${repeat(
      virtualItems,
      virtualItem => virtualItem.key,
      virtualItem => {
        const item = items[virtualItem.index];
        if (!item) {
          return html``;
        }
        const { row, position } = item;
        if (item.kind === 'detail') {
          return renderRowDetail(host, row, { index: virtualItem.index, start: virtualItem.start, measure: virtualization.measure });
        }
        const { name, nameId } = getRowMeta(context, row);
        return html`
          <tr
            id=${nameId}
            aria-label=${name}
            aria-rowindex=${ifDefined(getBodyRowIndex(context.rowIndexing, position))}
            data-index="${virtualItem.index}"
            class=${classMap({
              selected: isRowSelected(row),
              'group-row': isGroupRow(row),
              [CLICKABLE_CLASS]: host.allowRowClick && hasRowClickAction(row),
              'virtualized-tr': true
            })}
            part=${isGroupRow(row) ? 'body-tr tr group-tr' : 'body-tr tr'}
            style=${styleMap({
              position: 'absolute',
              transform: `translateY(${virtualItem.start}px)`,
              width: '100%',
              height: 'auto',
              'min-height': `${minHeight}px`
            })}
            ${ref(virtualization.measure)}>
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
