import type { Table } from '@tanstack/lit-table';
import { html, nothing, TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { getDisplayedLeafColumns, hasPinnedColumns } from '../features/capabilities.js';
import { getColumnWidthStyle } from '../features/column-sizing.js';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';

export function renderColumnGroup<TData extends Row>(table: Table<DataTableFeatures, TData>): TemplateResult | typeof nothing {
  if (!hasPinnedColumns(table)) {
    return nothing;
  }

  return html`<colgroup>
    ${getDisplayedLeafColumns(table).map(column => html`<col style=${styleMap({ width: getColumnWidthStyle(column) })} />`)}
  </colgroup>`;
}
