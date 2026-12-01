import '@tylertech/forge/badge';
import '@tylertech/forge/divider';
import '@tylertech/forge/dropdown-menu/dropdown-menu-group';
import '@tylertech/forge/dropdown-menu/dropdown-menu-item';
import '@tylertech/forge/dropdown-menu/dropdown-menu-item-checkbox';
import '@tylertech/forge/dropdown-menu/dropdown-menu-item-radio';
import type { Column } from '@tanstack/lit-table';
import { html, nothing, TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { getColumnDataType } from '../columns/data-type.js';
import type { DataTableFeatures } from '../table-features.js';
import type { DataType, Row } from '../types.js';
import {
  canFilterByFacetValue,
  filterByFacetRange,
  formatFacetValue,
  getColumnFacets,
  isBucketFilter,
  isFacetValueSelected,
  toggleBucket,
  toggleFacetValue,
  type FacetValue
} from './faceting.js';
import { resolveFilterField, type ResolvedFilterField } from './filter-field.js';
import type { ColumnFilterFnController } from './filter-fn.js';

interface FacetMenuContext<TData extends Row> {
  column: Column<DataTableFeatures, TData>;
  controller: ColumnFilterFnController<TData>;
  field: ResolvedFilterField;
  dataType?: DataType;
}

const isRangeType = (dataType?: DataType): boolean => dataType === 'number' || dataType === 'date';

/**
 * Whether a column shows facets in its filter menu.
 */
export const hasFacets = <TData extends Row>(column: Column<DataTableFeatures, TData>): boolean => !!column.columnDef.meta?.facet;

const renderCount = (count: number): TemplateResult => html`<forge-badge slot="end" theme="tertiary">${count.toLocaleString()}</forge-badge>`;

function renderRange<TData extends Row>({ column, field, dataType }: FacetMenuContext<TData>, range: [number, number]): TemplateResult {
  const [min, max] = range;
  const canFilter = field.type === 'range';
  return html`
    <forge-dropdown-menu-group label="Values">
      <forge-dropdown-menu-item class="facet-range" ?disabled=${!canFilter} @click=${() => filterByFacetRange(column, range, dataType)}>
        ${formatFacetValue(min, dataType)} - ${formatFacetValue(max, dataType)}
      </forge-dropdown-menu-item>
    </forge-dropdown-menu-group>
  `;
}

function renderBucket<TData extends Row>({ column, controller }: FacetMenuContext<TData>, { value, label, count }: FacetValue): TemplateResult {
  const key = value as string;
  const filters = controller.getFilters(column);
  const isActive = isBucketFilter(controller.getActiveFilter(column));
  const current = isActive && Array.isArray(column.getFilterValue()) ? (column.getFilterValue() as unknown[]) : [];
  const onSelect = (evt: CustomEvent): void => {
    evt.preventDefault();
    if (!isActive) {
      controller.select(column, filters.findIndex(isBucketFilter));
    }
    toggleBucket(column, current, key);
  };
  return html`
    <forge-dropdown-menu-item-checkbox class="facet-value" .value=${key} .checked=${live(current.includes(key))} @click=${onSelect}>
      ${label}${renderCount(count)}
    </forge-dropdown-menu-item-checkbox>
  `;
}

function renderValue<TData extends Row>({ column, field, dataType }: FacetMenuContext<TData>, { value, label, count }: FacetValue): TemplateResult {
  const filterValue = column.getFilterValue();
  const selected = isFacetValueSelected(field, filterValue, value, dataType);
  const onSelect = (evt: CustomEvent): void => {
    if (field.multiple) {
      evt.preventDefault();
    }
    toggleFacetValue(column, field, value, dataType);
  };

  if (field.type === 'range') {
    return html`
      <forge-dropdown-menu-item class="facet-value" ?disabled=${!canFilterByFacetValue(field, value)} @click=${onSelect}>
        ${label}${renderCount(count)}
      </forge-dropdown-menu-item>
    `;
  }
  if (field.multiple) {
    return html`
      <forge-dropdown-menu-item-checkbox class="facet-value" .value=${value} .checked=${live(selected)} @click=${onSelect}>
        ${label}${renderCount(count)}
      </forge-dropdown-menu-item-checkbox>
    `;
  }
  return html`
    <forge-dropdown-menu-item-radio class="facet-value" name="facet-${column.id}" .value=${value} .checked=${live(selected)} @click=${onSelect}>
      ${label}${renderCount(count)}
    </forge-dropdown-menu-item-radio>
  `;
}

/**
 * The facets of a column as menu items, for the end of its filter menu: the range of its values, and its values (or buckets) with the number of
 * rows that have each. Choosing a value filters the column with the field of its active filter function (a `multiple` select adds it, a
 * `range` filters by it alone, and a `text` field takes its text), and choosing a bucket switches to the bucket filter. Renders nothing for
 * a column without `facet`.
 */
export function renderFacetMenuItems<TData extends Row>(
  column: Column<DataTableFeatures, TData>,
  controller: ColumnFilterFnController<TData>
): TemplateResult | typeof nothing {
  const facet = column.columnDef.meta?.facet;
  if (!facet) {
    return nothing;
  }

  const dataType = getColumnDataType(column);
  const context: FacetMenuContext<TData> = { column, controller, field: resolveFilterField(column, controller.getActiveFilter(column)), dataType };
  const { values, range } = getColumnFacets(column);
  const isBucketed = facet.buckets.length > 0;
  const shown = values.slice(0, facet.limit);
  const hidden = values.length - shown.length;
  const showRange = facet.range && range && isRangeType(dataType);
  const showValues = facet.values && shown.length > 0;

  return html`
    ${showRange ? renderRange(context, range) : nothing}
    ${showValues
      ? html`<forge-dropdown-menu-group label="Values">
          ${shown.map(value => (isBucketed ? renderBucket(context, value) : renderValue(context, value)))}
          ${hidden > 0 ? html`<forge-dropdown-menu-item class="facet-more" disabled>${hidden.toLocaleString()} more</forge-dropdown-menu-item>` : nothing}
        </forge-dropdown-menu-group>`
      : nothing}
  `;
}
