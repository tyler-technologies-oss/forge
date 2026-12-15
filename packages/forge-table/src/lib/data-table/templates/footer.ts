import { FlexRender, type Header, type Table } from '@tanstack/lit-table';
import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import { renderColumnSpacer } from './column-spacer.js';
import { formatAttribute } from '../directives/format-attribute.js';
import { getColumnWidthStyle } from '../features/column-sizing.js';
import { getPinnedColumnClasses, getPinnedColumnStyle } from '../features/column-pinning.js';
import { planHeaders, type ColumnPlacement, type ColumnWindow } from '../features/column-virtualization.js';
import { getFooterRowIndex, hasTableFooter, type RowIndexing } from '../features/row-indexing.js';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';

export function renderTableFooter<TData extends Row>(
  table: Table<DataTableFeatures, TData>,
  rowIndexing?: RowIndexing,
  columnWindow?: ColumnWindow
): TemplateResult | typeof nothing {
  if (!hasTableFooter(table)) {
    return nothing;
  }

  return html`<tfoot>
    ${table.getFooterGroups().map(
      (footerGroup, footerRowPosition) => html`
        <tr part="tfoot-tr tr" aria-rowindex=${ifDefined(getFooterRowIndex(rowIndexing, footerRowPosition))}>
          ${columnWindow
            ? repeat(
                planHeaders(columnWindow, footerGroup.headers),
                slot => slot.key,
                slot =>
                  slot.kind === 'spacer' ? renderColumnSpacer(slot.span, slot.width) : renderFooterCell(slot.entry, { index: slot.index, span: slot.span })
              )
            : footerGroup.headers.map(header => renderFooterCell(header))}
        </tr>
      `
    )}
  </tfoot>`;
}

function renderFooterCell<TData extends Row>(header: Header<DataTableFeatures, TData, unknown>, placement?: ColumnPlacement): TemplateResult {
  const colSpan = placement?.span ?? header.colSpan;
  return html`
    <th
      part="tfoot-cell cell"
      data-column-key=${header.column.id}
      colspan=${ifDefined(colSpan > 1 ? colSpan : undefined)}
      aria-colindex=${ifDefined(placement && placement.index + 1)}
      style=${styleMap({ width: getColumnWidthStyle(header.column), ...getPinnedColumnStyle(header.column) })}
      class=${classMap({ ...getPinnedColumnClasses(header.column), 'empty-footer': header.column.columnDef.footer === undefined })}
      data-align=${ifDefined(header.column.columnDef.meta?.aggregated ? header.column.columnDef.meta.align : undefined)}
      ${formatAttribute(header.column.columnDef.meta?.aggregated ? header.column.columnDef.meta.formatAttribute : undefined)}>
      <div class="cell-content" part="footer-cell-content cell-content">${FlexRender({ footer: header })}</div>
    </th>
  `;
}
