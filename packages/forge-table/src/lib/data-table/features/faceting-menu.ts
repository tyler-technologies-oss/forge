import '@tylertech/forge/badge';
import '@tylertech/forge/dropdown-menu/dropdown-menu-group';
import '@tylertech/forge/dropdown-menu/dropdown-menu-item';
import '@tylertech/forge/dropdown-menu/dropdown-menu-item-checkbox';
import type { Column } from '@tanstack/lit-table';
import { html, nothing, TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { getColumnDataType } from '../columns/data-type.js';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';
import { getFacetSelection, toggleFacetValue } from './facet-filter.js';
import { formatFacetValue, getColumnFacets, sortFacetValues, type FacetValue } from './faceting.js';

/**
 * Whether a column shows facets in its filter menu.
 */
export const hasFacets = <TData extends Row>(column: Column<DataTableFeatures, TData>): boolean => !!column.columnDef.meta?.facet;

const renderCount = (count: number): TemplateResult => html`<forge-badge slot="end" theme="tertiary">${count.toLocaleString()}</forge-badge>`;

function renderValue<TData extends Row>(column: Column<DataTableFeatures, TData>, selected: boolean, { value, label, count }: FacetValue): TemplateResult {
  const onSelect = (evt: CustomEvent): void => {
    evt.preventDefault();
    toggleFacetValue(column, value);
  };
  return html`
    <forge-dropdown-menu-item-checkbox class="facet-value" .value=${value} .checked=${live(selected)} @click=${onSelect}>
      ${label}${renderCount(count)}
    </forge-dropdown-menu-item-checkbox>
  `;
}

/**
 * The facets of a column as menu items, for the end of its filter menu: its unique values with the number of rows that have each, as checkbox
 * items. Choosing values keeps the rows that have any of them, whatever the column's filter function is, and the counts follow the rows that every
 * other filter (and the column's filter function) leaves, in the order of the column's `facetSort`. A chosen value stays listed, with a count of 0, when no row
 * has it any more, so it can be unchosen. Renders nothing for a column without `facet`.
 */
export function renderFacetMenuItems<TData extends Row>(column: Column<DataTableFeatures, TData>): TemplateResult | typeof nothing {
  const facet = column.columnDef.meta?.facet;
  if (!facet) {
    return nothing;
  }

  const dataType = getColumnDataType(column);
  const chosen = new Set(getFacetSelection(column));
  const { values } = getColumnFacets(column);
  const listed = new Set(values.map(({ value }) => value));
  const unlisted = [...chosen]
    .filter(value => !listed.has(value))
    .map(value => ({ value, label: facet.label?.(value) ?? formatFacetValue(value, dataType), count: 0 }));

  const all = sortFacetValues([...values, ...unlisted], column.columnDef.meta?.facetSort);
  const shown = all.filter(({ value }, index) => index < facet.limit || chosen.has(value));
  const hidden = all.length - shown.length;
  if (!shown.length) {
    return nothing;
  }

  return html`
    <forge-dropdown-menu-group label="Values">
      ${shown.map(value => renderValue(column, chosen.has(value.value), value))}
      ${hidden > 0 ? html`<forge-dropdown-menu-item class="facet-more" disabled>${hidden.toLocaleString()} more</forge-dropdown-menu-item>` : nothing}
    </forge-dropdown-menu-group>
  `;
}
