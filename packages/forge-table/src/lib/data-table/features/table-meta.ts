import type { FacetSource } from './faceting.js';

/**
 * The table's `meta`, which TanStack keeps in sync with the latest render, so the facet, aggregation and column factories read the element's current values.
 */
export interface DataTableMeta {
  facetSource?: FacetSource;
  aggregates?: Readonly<Record<string, unknown>>;
  serverRows?: boolean;
  hideable?: boolean;
  pinnable?: boolean;
  resizable?: boolean;
  groupable?: boolean;
  renamable?: boolean;
  virtualized?: boolean;
  virtualizedColumns?: boolean;
}

export interface MetaTable {
  options: { meta?: unknown };
}

export const getTableMeta = (table: MetaTable): DataTableMeta | undefined => table.options.meta as DataTableMeta | undefined;

/**
 * Whether the app supplies the rows a filter or a page is made from (`manual`), so the table's rows are not the whole table.
 */
export const hasServerRows = (table: MetaTable): boolean => !!getTableMeta(table)?.serverRows;
