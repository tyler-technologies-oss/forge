import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';

type Sorting = DataTableElement<any>['sorting'];
type ColumnFilters = DataTableElement<any>['columnFilters'];
type Row = Record<string, any>;

const FACET_FILTER_PREFIX = '__facet__:';

export interface ServerQuery {
  sorting: Sorting;
  columnFilters: ColumnFilters;
  globalFilter: string;
  pageIndex: number;
  pageSize: number;
}

export interface ServerResponse<T> {
  rows: T[];
  total: number;
  aggregates: Record<string, unknown>;
  facets: Record<string, [unknown, number][]>;
}

const isEmpty = (value: unknown): boolean => value === null || value === undefined || value === '';

const normalize = (value: unknown): unknown => (value instanceof Date ? value.getTime() : value);

const compareValues = (a: unknown, b: unknown): number => {
  if (isEmpty(a) || isEmpty(b)) {
    return Number(isEmpty(a)) - Number(isEmpty(b));
  }
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() - b.getTime();
  }
  return String(a).localeCompare(String(b), undefined, { numeric: true });
};

const matchesColumnFilter = (value: unknown, filter: unknown): boolean => {
  if (Array.isArray(filter)) {
    const [min, max] = filter.map(bound => (isEmpty(bound) ? undefined : Number(bound)));
    const numeric = Number(value);
    return (min === undefined || numeric >= min) && (max === undefined || numeric <= max);
  }
  if (filter instanceof Date) {
    return value instanceof Date && value.toDateString() === filter.toDateString();
  }
  return String(value ?? '')
    .toLowerCase()
    .includes(String(filter).toLowerCase());
};

const getLeafColumns = <T extends Row>(columns: ColumnDef<T>[]): ColumnDef<T>[] =>
  columns.flatMap(column => (column.columns ? getLeafColumns(column.columns) : [column]));

const getColumnId = <T extends Row>(column: ColumnDef<T>): string =>
  column.id ?? (typeof column.accessor === 'string' ? column.accessor.replaceAll('.', '_') : String(column.header));

const readValue = <T extends Row>(row: T, column: ColumnDef<T> | undefined, index = 0): unknown => {
  const accessor = column?.accessor;
  if (typeof accessor === 'function') {
    return accessor(row, index);
  }
  return accessor?.split('.').reduce<any>((value, key) => value?.[key], row);
};

/**
 * A stand-in for a server that sorts, filters, aggregates, facets and pages a list of rows after a delay, from the same column definitions the table uses, so the
 * table can be tried in server mode. The column and global filters are approximations: text is matched with "contains" and number ranges are inclusive.
 */
export class FakeServer<T extends Row> {
  readonly #rows: readonly T[];
  readonly #getColumns: () => ColumnDef<T>[];

  constructor(rows: readonly T[], getColumns: () => ColumnDef<T>[]) {
    this.#rows = rows;
    this.#getColumns = getColumns;
  }

  public async query(query: ServerQuery, latency: number): Promise<ServerResponse<T>> {
    await new Promise(resolve => setTimeout(resolve, latency));

    const columns = getLeafColumns(this.#getColumns());
    const searched = this.#search(this.#rows, columns, query.globalFilter);
    const filtered = this.#filter(searched, columns, query.columnFilters);
    const sorted = this.#sort(filtered, columns, query.sorting);
    const start = query.pageIndex * query.pageSize;

    return {
      rows: sorted.slice(start, start + query.pageSize),
      total: sorted.length,
      aggregates: this.#aggregate(filtered, columns),
      facets: this.#facet(searched, columns, query.columnFilters)
    };
  }

  #getValues(row: T, column: ColumnDef<T>, index: number): unknown[] {
    const values = column.getUniqueValues ? column.getUniqueValues(row, index) : [readValue(row, column, index)];
    return values.flatMap(value => (Array.isArray(value) ? value : [value])).filter(value => !isEmpty(value));
  }

  #search(rows: readonly T[], columns: ColumnDef<T>[], text: string): T[] {
    if (!text) {
      return [...rows];
    }
    const searchable = columns.filter(column => column.accessor);
    return rows.filter((row, index) =>
      searchable.some(column => {
        const value = readValue(row, column, index);
        return ['string', 'number'].includes(typeof value) && String(value).toLowerCase().includes(text.toLowerCase());
      })
    );
  }

  #filter(rows: readonly T[], columns: ColumnDef<T>[], filters: ColumnFilters, skippedFacetColumnId?: string): T[] {
    return rows.filter((row, index) =>
      filters.every(({ id, value }) => {
        if (id.startsWith(FACET_FILTER_PREFIX)) {
          const columnId = id.slice(FACET_FILTER_PREFIX.length);
          const facetColumn = columns.find(candidate => getColumnId(candidate) === columnId);
          const chosen = value as unknown[];
          return (
            columnId === skippedFacetColumnId || !facetColumn || this.#getValues(row, facetColumn, index).some(rowValue => chosen.includes(normalize(rowValue)))
          );
        }
        const column = columns.find(candidate => getColumnId(candidate) === id);
        return !column?.accessor || matchesColumnFilter(readValue(row, column, index), value);
      })
    );
  }

  #sort(rows: T[], columns: ColumnDef<T>[], sorting: Sorting): T[] {
    return [...rows].sort((a, b) => {
      for (const { id, desc } of sorting) {
        const column = columns.find(candidate => getColumnId(candidate) === id);
        const result = column?.accessor ? compareValues(readValue(a, column), readValue(b, column)) : 0;
        if (result !== 0) {
          return desc ? -result : result;
        }
      }
      return 0;
    });
  }

  #aggregate(rows: readonly T[], columns: ColumnDef<T>[]): Record<string, unknown> {
    const aggregates: Record<string, unknown> = {};
    columns.forEach(column => {
      const { aggregate, accessor } = column;
      if (typeof aggregate !== 'string' || !accessor) {
        return;
      }
      const values = rows.map((row, index) => readValue(row, column, index)).filter(value => !isEmpty(value));
      const sorted = [...values].sort(compareValues);
      const numbers = values.map(Number);
      const sum = numbers.reduce((total, value) => total + value, 0);
      const middle = Math.floor(numbers.length / 2);
      const byAggregate: Record<string, () => unknown> = {
        sum: () => sum,
        mean: () => (numbers.length ? sum / numbers.length : undefined),
        median: () => (numbers.length ? [...numbers].sort((a, b) => a - b)[middle] : undefined),
        min: () => sorted[0],
        max: () => sorted.at(-1),
        extent: () => (sorted.length ? [sorted[0], sorted.at(-1)] : undefined),
        count: () => values.length
      };
      aggregates[getColumnId(column)] = byAggregate[aggregate]?.();
    });
    return aggregates;
  }

  #facet(rows: readonly T[], columns: ColumnDef<T>[], filters: ColumnFilters): Record<string, [unknown, number][]> {
    const facets: Record<string, [unknown, number][]> = {};
    columns
      .filter(column => column.facet)
      .forEach(column => {
        const columnId = getColumnId(column);
        const counts = new Map<unknown, number>();
        this.#filter(rows, columns, filters, columnId).forEach((row, index) => {
          [...new Set(this.#getValues(row, column, index).map(normalize))].forEach(value => counts.set(value, (counts.get(value) ?? 0) + 1));
        });
        facets[columnId] = [...counts];
      });
    return facets;
  }
}
