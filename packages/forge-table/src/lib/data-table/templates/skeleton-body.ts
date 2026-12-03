import type { Table } from '@tanstack/lit-table';
import { html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { styleMap } from 'lit/directives/style-map.js';
import { EXPANDER_COLUMN_ID, SELECT_COLUMN_ID } from '../constants.js';
import { getPinnedColumnClasses, getPinnedColumnStyle } from '../features/column-pinning.js';
import { getVisibleLeafColumns } from '../features/capabilities.js';
import { getColumnWidthStyle } from '../features/column-sizing.js';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';

import '@tylertech/forge/skeleton';

const SKELETON_EXCLUDED_COLUMN_IDS: ReadonlySet<string> = new Set([SELECT_COLUMN_ID, EXPANDER_COLUMN_ID]);

/**
 * Renders placeholder rows with a skeleton in each visible column, in place of the body rows while the table is busy.
 */
export function renderSkeletonBody<TData extends Row>(table: Table<DataTableFeatures, TData>, rowCount: number): TemplateResult {
  const columns = getVisibleLeafColumns(table);
  return html`<tbody class="skeleton-tbody" part="skeleton" aria-hidden="true">
    ${Array.from(
      { length: rowCount },
      () => html`
        <tr part="body-tr tr skeleton-tr">
          ${columns.map(
            column => html`
              <td
                part="body-cell cell skeleton-cell"
                style=${styleMap({ width: getColumnWidthStyle(column), ...getPinnedColumnStyle(column) })}
                class=${classMap({
                  ...getPinnedColumnClasses(column),
                  'select-column': column.id === SELECT_COLUMN_ID,
                  'expander-column': column.id === EXPANDER_COLUMN_ID
                })}>
                <div class="cell-content" part="body-cell-content cell-content">
                  ${SKELETON_EXCLUDED_COLUMN_IDS.has(column.id) ? nothing : html`<forge-skeleton text></forge-skeleton>`}
                </div>
              </td>
            `
          )}
        </tr>
      `
    )}
  </tbody>`;
}
