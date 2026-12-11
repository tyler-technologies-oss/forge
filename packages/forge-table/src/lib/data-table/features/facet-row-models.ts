import type { ColumnFiltersState, Row as TanstackRow, RowModel, Table } from '@tanstack/lit-table';
import { constructRow, createFilteredRowModel, makeObjectMap, tableMemo } from '@tanstack/lit-table';
import { FACET_FILTER_ID_PREFIX, GLOBAL_FACET_COLUMN_ID, isFacetFilterId } from './facet-filter.js';

// The row models are registered by the filtering feature, so their types cannot refer to `DataTableFeatures`.
type FacetTable = Table<any, any>;
type FacetRow = TanstackRow<any, any>;
type FacetRowModel = RowModel<any, any>;

type FacetSelections = Map<string, Set<unknown>>;

function getActiveFacetSelections(table: FacetTable, filters: ColumnFiltersState | undefined): FacetSelections {
  const columns = table.getAllLeafColumnsById();
  const selections: FacetSelections = new Map();
  filters?.forEach(({ id, value }) => {
    const columnId = id.slice(FACET_FILTER_ID_PREFIX.length);
    if (isFacetFilterId(id) && columns[columnId] && Array.isArray(value) && value.length) {
      selections.set(columnId, new Set(value));
    }
  });
  return selections;
}

function matchesFacets(row: FacetRow, selections: FacetSelections): boolean {
  return [...selections].every(([columnId, selected]) => row.getUniqueValues(columnId)?.some(value => selected.has(value)));
}

/**
 * Filters a row model like TanStack's own filtering does (a row's sub rows are only kept when the row is), without changing the rows it keeps.
 */
function filterRowModel(table: FacetTable, model: FacetRowModel, predicate: (row: FacetRow) => boolean): FacetRowModel {
  const flatRows: FacetRow[] = [];
  const rowsById = makeObjectMap<FacetRow>();

  const keepRows = (rows: FacetRow[]): FacetRow[] =>
    rows.filter(predicate).map(row => {
      if (!row.subRows.length) {
        flatRows.push(row);
        rowsById[row.id] = row;
        return row;
      }
      const copy = constructRow(table, row.id, row.original, row.index, row.depth, undefined, row.parentId) as FacetRow;
      copy.columnFilters = row.columnFilters;
      copy.columnFiltersMeta = row.columnFiltersMeta;
      flatRows.push(copy);
      rowsById[copy.id] = copy;
      copy.subRows = keepRows(row.subRows);
      return copy;
    });

  return { rows: keepRows(model.rows), flatRows, rowsById };
}

const filteredRowModelFactory = createFilteredRowModel();

/**
 * TanStack's filtered row model, followed by the facet values chosen for columns: a row stays when, for every column with chosen values, any of the
 * values `row.getUniqueValues(columnId)` returns is one of them. It is filtered after (and so together with) the column filters and the global filter.
 */
export const dataTableFilteredRowModel = (table: any): (() => FacetRowModel) => {
  const getFilteredRows = filteredRowModelFactory(table);
  return tableMemo({
    feature: 'columnFilteringFeature',
    table,
    fnName: 'table.getFilteredRowModel',
    memoDeps: () => [getFilteredRows(), table.atoms.columnFilters?.get()],
    fn: (model: FacetRowModel, filters: ColumnFiltersState | undefined) => {
      const selections = getActiveFacetSelections(table, filters);
      return selections.size ? filterRowModel(table, model, row => matchesFacets(row, selections)) : model;
    }
  });
};

/**
 * The faceted row model of a column (or of the global filter, `__global__`): the rows the filters leave, apart from the column's own chosen facet values.
 * Unlike TanStack's, which leaves out all of the column's own filtering, it keeps the column's filter function filter, so the facets of a column are
 * narrowed down by it. The global facets keep every column filter and chosen facet value, and leave out the global filter.
 */
export const dataTableFacetedRowModel = (table: any, columnId: string): (() => FacetRowModel) =>
  tableMemo({
    feature: 'columnFacetingFeature',
    table,
    fnName: 'table.getFacetedRowModel',
    memoDeps: () => [table.getPreFilteredRowModel(), table.atoms.columnFilters?.get(), table.atoms.globalFilter?.get(), table.getFilteredRowModel()],
    fn: (preRowModel: FacetRowModel, filters: ColumnFiltersState | undefined, globalFilter: unknown) => {
      if (table.options.manualFiltering) {
        return preRowModel;
      }

      const isGlobal = columnId === GLOBAL_FACET_COLUMN_ID;
      const filterIds = (filters ?? []).map(({ id }) => id).filter(id => !isFacetFilterId(id));
      if (!isGlobal && globalFilter !== undefined && globalFilter !== null && globalFilter !== '') {
        filterIds.push(GLOBAL_FACET_COLUMN_ID);
      }
      const selections = getActiveFacetSelections(table, filters);
      if (!isGlobal) {
        selections.delete(columnId);
      }

      if (!preRowModel.rows.length || (!filterIds.length && !selections.size)) {
        return preRowModel;
      }
      return filterRowModel(table, preRowModel, row => filterIds.every(id => row.columnFilters?.[id] !== false) && matchesFacets(row, selections));
    }
  });
