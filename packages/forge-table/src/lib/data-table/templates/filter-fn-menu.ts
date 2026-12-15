import '@tylertech/forge/badge';
import '@tylertech/forge/divider';
import '@tylertech/forge/dropdown-menu';
import '@tylertech/forge/dropdown-menu/dropdown-menu-item';
import '@tylertech/forge/dropdown-menu/dropdown-menu-item-radio';
import '@tylertech/forge/icon';
import '@tylertech/forge/icon-button';
import '@tylertech/forge/open-icon';
import type { Column } from '@tanstack/lit-table';
import { IconRegistry } from '@tylertech/forge';
import { tylIconFilterList } from '@tylertech/tyler-icons';
import { html, nothing, TemplateResult } from 'lit';
import type { ColumnFilterFnController } from '../features/filter-fn.js';
import { clearColumnFilters, getFacetSelection, isColumnFiltered } from '../features/facet-filter.js';
import { hasFacets, renderFacetMenuItems } from '../features/faceting-menu.js';
import { getFilterLabel } from '../features/filter-fn.js';
import { getColumnHeaderTextId } from '../features/row-meta.js';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';

IconRegistry.define(tylIconFilterList);

/**
 * Whether a column has a filter menu: it has more than one filter function to choose between, or facets.
 */
export const hasFilterMenu = <TData extends Row>(column: Column<DataTableFeatures, TData>, controller: ColumnFilterFnController<TData>): boolean =>
  controller.getFilters(column).length > 1 || hasFacets(column);

/**
 * A menu button for choosing between the filter functions of a column, with the column's facets under them and a Clear item (enabled while the
 * column is filtered by its filter function or by chosen facet values, and removing both) at the end. Renders nothing unless the column has
 * more than one filter function or facets. The button shows a dot badge while facet values are chosen.
 */
export function renderFilterFnMenu<TData extends Row>(
  column: Column<DataTableFeatures, TData>,
  controller: ColumnFilterFnController<TData>
): TemplateResult | typeof nothing {
  if (!hasFilterMenu(column, controller)) {
    return nothing;
  }

  const filters = controller.getFilters(column);
  const hasFilterFns = filters.length > 1;

  const buttonId = `filter-fn-button-${column.id}`;
  const activeIndex = controller.getActiveIndex(column);
  const hasFacetSelection = getFacetSelection(column).length > 0;
  return html`
    <forge-icon-button
      class="filter-fn-button"
      id=${buttonId}
      aria-label=${hasFilterFns ? 'Filter type' : 'Facets'}
      aria-labelledby="${buttonId} ${getColumnHeaderTextId(column.id)}"
      dense
      shape="squared">
      <forge-open-icon name="filter_list"></forge-open-icon>
      ${hasFacetSelection ? html`<forge-badge slot="badge" class="filter-fn-badge" dot></forge-badge>` : nothing}
    </forge-icon-button>
    <forge-dropdown-menu class="filter-fn-menu" trigger=${buttonId} dense>
      ${hasFilterFns
        ? filters.map(
            (filter, index) => html`
              <forge-dropdown-menu-item-radio name="filter-fn-${column.id}" ?checked=${index === activeIndex} @click=${() => controller.select(column, index)}>
                ${getFilterLabel(filter, index)}
              </forge-dropdown-menu-item-radio>
            `
          )
        : nothing}
      ${hasFilterFns && hasFacets(column) ? html`<forge-divider></forge-divider>` : nothing} ${renderFacetMenuItems(column)}
      <forge-divider></forge-divider>
      <forge-dropdown-menu-item class="filter-clear" ?disabled=${!isColumnFiltered(column)} @click=${() => clearColumnFilters(column)}>
        Clear
      </forge-dropdown-menu-item>
    </forge-dropdown-menu>
  `;
}
