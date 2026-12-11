import type { Table } from '@tanstack/lit-table';
import { html, nothing, TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { getDisplayedLeafColumns, hasPinnedColumns } from '../features/capabilities.js';
import { getColumnWidthStyle } from '../features/column-sizing.js';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';

/**
 * The widths of every column, for the table layouts that take them from the columns: a table with pinned columns (the sticky offsets are sums of them), a
 * table that virtualizes its rows (its rows are flex rows, which must be as wide as the header cells) and a table that virtualizes its columns (a spacer
 * stands in for columns that are not rendered).
 */
export function renderColumnGroup<TData extends Row>(table: Table<DataTableFeatures, TData>, fixedWidths = false): TemplateResult | typeof nothing {
  if (!fixedWidths && !hasPinnedColumns(table)) {
    return nothing;
  }

  return html`<colgroup>
    ${getDisplayedLeafColumns(table).map(column => html`<col style=${styleMap({ width: getColumnWidthStyle(column) })} />`)}
  </colgroup>`;
}
