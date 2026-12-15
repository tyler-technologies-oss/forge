import type { Cell, CellSpanIndex, Row as TanstackRow, Table } from '@tanstack/lit-table';
import type { DataTableElement } from '../data-table.js';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';
import { isGroupRow, isRowPinned } from './capabilities.js';
import { hasRowDetailToRender } from './expander.js';

/**
 * How many rows and columns a cell spans, as it is rendered. A `covered` cell is part of another cell's span, so it is not rendered.
 */
export interface CellSpan {
  rowSpan: number;
  colSpan: number;
  covered: boolean;
}

export const NO_SPAN: Readonly<CellSpan> = { rowSpan: 1, colSpan: 1, covered: false };

const warnedColumns = new WeakMap<object, Set<string>>();

/**
 * Whether the table can merge cells: the feature is registered and the table option is not off.
 */
export const hasCellSpanning = <TData extends Row>(table: Table<DataTableFeatures, TData>): boolean =>
  typeof table.getCellSpanIndex === 'function' && table.options.enableCellSpanning !== false;

/**
 * Resolves the spans of the cells of one render, from TanStack's span index (which is built from the displayed rows, so sorting, filtering and paging only
 * change which rows are next to each other) and the things TanStack does not know about:
 *
 * - A virtualized table positions its rows one by one, so a cell cannot reach into another row: row spans are ignored (and reported once per column).
 * - A detail row is a row of the table that TanStack does not count, so a run of merged rows with a detail row open inside it is not merged, because the
 *   detail row (one cell as wide as the table) could not go around the merged cell.
 */
export class CellSpanResolver<TData extends Row> {
  readonly #host: DataTableElement<TData>;
  readonly #index: CellSpanIndex<DataTableFeatures, TData>;
  readonly #ignoreRows: boolean;
  #positions: Map<TanstackRow<DataTableFeatures, TData>, number> | undefined;
  #detailPositions: ReadonlySet<number> | undefined;
  #detailKey: string | undefined;
  readonly #broken = new Map<string, ReadonlySet<number>>();

  constructor(host: DataTableElement<TData>, index: CellSpanIndex<DataTableFeatures, TData>) {
    this.#host = host;
    this.#index = index;
    this.#ignoreRows = host.virtualized;
    if (this.#ignoreRows) {
      this.#reportIgnoredRowSpans();
    }
  }

  /**
   * Identifies the span index this resolver was made from, which changes when the rows or the columns do.
   */
  public get index(): CellSpanIndex<DataTableFeatures, TData> {
    return this.#index;
  }

  /**
   * The positions of the rows that show a detail row, which decide where merged rows are split. A row guard that keeps a row (`memoizeRows`) has to include it.
   */
  public get detailKey(): string {
    this.#detailKey ??= [...this.#getDetailPositions()].join(',');
    return this.#detailKey;
  }

  public get(cell: Cell<DataTableFeatures, TData>): CellSpan {
    if (isGroupRow(cell.row)) {
      return NO_SPAN;
    }

    const colSpan = cell.getColSpan();
    let rowSpan = cell.getRowSpan();
    if (rowSpan !== 1 && (this.#ignoreRows || this.#isBroken(cell))) {
      rowSpan = 1;
    }
    return rowSpan === 1 && colSpan === 1 ? NO_SPAN : { rowSpan, colSpan, covered: rowSpan === 0 || colSpan === 0 };
  }

  #isBroken(cell: Cell<DataTableFeatures, TData>): boolean {
    const position = this.#getPositions().get(cell.row);
    return position !== undefined && this.#getBrokenPositions(cell.column.id).has(position);
  }

  #getPositions(): Map<TanstackRow<DataTableFeatures, TData>, number> {
    this.#positions ??= new Map(this.#index.rows.map((row, position) => [row, position]));
    return this.#positions;
  }

  #getDetailPositions(): ReadonlySet<number> {
    this.#detailPositions ??= new Set(
      this.#index.rows.flatMap((row, position) => (!isRowPinned(row) && hasRowDetailToRender(this.#host, row) ? [position] : []))
    );
    return this.#detailPositions;
  }

  #getBrokenPositions(columnId: string): ReadonlySet<number> {
    const cached = this.#broken.get(columnId);
    if (cached) {
      return cached;
    }

    const broken = new Set<number>();
    const spans = this.#index.rowSpans[columnId];
    const details = this.#getDetailPositions();
    if (spans && details.size) {
      for (let position = 0; position < spans.length; position++) {
        const length = spans[position];
        if (length <= 1) {
          continue;
        }
        const end = position + length;
        const hasDetail = [...details].some(detail => detail >= position && detail < end - 1);
        for (let covered = position; hasDetail && covered < end; covered++) {
          broken.add(covered);
        }
      }
    }
    this.#broken.set(columnId, broken);
    return broken;
  }

  #reportIgnoredRowSpans(): void {
    const reported = warnedColumns.get(this.#host) ?? new Set<string>();
    warnedColumns.set(this.#host, reported);
    Object.keys(this.#index.rowSpans).forEach(columnId => {
      if (!reported.has(columnId)) {
        reported.add(columnId);
        console.error(
          `forge-data-table: the "spanRows" option of the "${columnId}" column is ignored while the table is virtualized, so its rows are not merged.`
        );
      }
    });
  }
}

/**
 * The resolver for this render, or `undefined` when no cell spans (the feature is not registered, spanning is off, or no column produced a span), so the
 * common table renders its cells without looking at spans.
 */
export function createCellSpanResolver<TData extends Row>(
  host: DataTableElement<TData>,
  table: Table<DataTableFeatures, TData>
): CellSpanResolver<TData> | undefined {
  if (!hasCellSpanning(table)) {
    return undefined;
  }

  const index = table.getCellSpanIndex();
  const hasSpans = Object.keys(index.rowSpans).length > 0 || index.colSpans.some(Boolean);
  return index.rows.length && hasSpans ? new CellSpanResolver(host, index) : undefined;
}
