import type { Cell, Column, Header, Table } from '@tanstack/lit-table';
import type { VirtualizerController } from '@tanstack/lit-virtual';
import { EXPANDER_COLUMN_ID, GROUPS_COLUMN_ID, SELECT_COLUMN_ID } from '../constants.js';
import type { DataTableElement } from '../data-table.js';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';
import { getColumnPin, getDisplayedLeafColumns } from './capabilities.js';
import { getFocusedElement } from './focused-element.js';
import { trackLoad } from './lazy-load.js';

const FOCUSED_COLUMN_SELECTOR = '[data-column-key], th[data-column-id]';
const ALWAYS_RENDERED_COLUMN_IDS: ReadonlySet<string> = new Set([SELECT_COLUMN_ID, EXPANDER_COLUMN_ID, GROUPS_COLUMN_ID]);

type ColumnVirtualizerController = VirtualizerController<HTMLElement, HTMLElement>;

/**
 * Which of the displayed leaf columns a table that virtualizes its columns renders: the pinned ones, the selection, expander and groups columns, and the ones
 * in view (and a few either side). The others are a spacer, so the sizes and the sticky offsets of the rendered ones stay the same.
 */
export interface ColumnWindow {
  readonly ids: ReadonlyArray<string>;
  readonly indexes: ReadonlyMap<string, number>;
  /**
   * The start of each column in the row, in pixels, with the width of all of them last.
   */
  readonly offsets: ReadonlyArray<number>;
  readonly renderedIndexes: ReadonlySet<number>;
  readonly renderedIds: ReadonlySet<string>;
}

export type ColumnSlot<T> =
  | { kind: 'entry'; key: string; entry: T; index: number; span: number }
  | { kind: 'spacer'; key: string; span: number; width: number };

export interface ColumnRange {
  index: number;
  count: number;
}

/**
 * Lays out the cells or headers of one row for a column window: the ones that are rendered, each with the span of the columns it covers that are rendered, and a
 * spacer for every run of columns that are not, so the cells that follow stay where they are. An entry that covers columns that are all outside the window (a
 * column group scrolled out of view) is left out.
 */
export function planColumns<T>(
  window: ColumnWindow,
  entries: Iterable<T>,
  getRange: (entry: T) => ColumnRange | undefined,
  getKey: (entry: T) => string
): ColumnSlot<T>[] {
  const slots: ColumnSlot<T>[] = [];
  const total = window.ids.length;
  let cursor = 0;
  const addSpacer = (to: number): void => {
    if (to > cursor) {
      slots.push({ kind: 'spacer', key: `spacer:${cursor}`, span: to - cursor, width: window.offsets[to] - window.offsets[cursor] });
    }
  };

  for (const entry of entries) {
    const range = getRange(entry);
    if (!range) {
      continue;
    }

    let first = -1;
    let last = -1;
    for (let index = range.index; index < range.index + range.count; index++) {
      if (window.renderedIndexes.has(index)) {
        first = first < 0 ? index : first;
        last = index;
      }
    }
    if (first < 0 || first < cursor) {
      continue;
    }

    addSpacer(first);
    slots.push({ kind: 'entry', key: getKey(entry), entry, index: first, span: last - first + 1 });
    cursor = last + 1;
  }

  addSpacer(total);
  return slots;
}

/**
 * The cells of a row that are in the window, with spacers for the ones that are not.
 */
export function planRowCells<TData extends Row>(
  window: ColumnWindow,
  cells: ReadonlyArray<Cell<DataTableFeatures, TData>>
): ColumnSlot<Cell<DataTableFeatures, TData>>[] {
  return planColumns(
    window,
    cells.filter(cell => window.renderedIds.has(cell.column.id)),
    cell => {
      const index = window.indexes.get(cell.column.id);
      return index === undefined ? undefined : { index, count: 1 };
    },
    cell => cell.id
  );
}

export interface ColumnPlacement {
  index: number;
  span: number;
}

/**
 * The headers (or footers) of one row that are in the window, with spacers for the columns that are not. A column group that is partly in the window gets the
 * span of the columns of it that are.
 */
export function planHeaders<TData extends Row>(
  window: ColumnWindow,
  headers: ReadonlyArray<Header<DataTableFeatures, TData, unknown>>
): ColumnSlot<Header<DataTableFeatures, TData, unknown>>[] {
  return planColumns(
    window,
    headers,
    header => {
      const index = window.indexes.get(header.getLeafHeaders()[0]?.column.id ?? header.column.id);
      return index === undefined ? undefined : { index, count: Math.max(header.colSpan, 1) };
    },
    header => header.id
  );
}

const isAlwaysRendered = <TData extends Row>(column: Column<DataTableFeatures, TData>): boolean =>
  getColumnPin(column) !== false || ALWAYS_RENDERED_COLUMN_IDS.has(column.id);

/**
 * Creates and removes the column virtualizer as the host's `virtualizedColumns` property changes, and works out the window of every render.
 *
 * TanStack Virtual is loaded the first time a table virtualizes its columns, so the virtualizer is there one update later, which `updateComplete` waits for.
 * Until then only the columns that are always rendered are.
 */
export class ColumnVirtualization<TData extends Row> {
  readonly #host: DataTableElement<TData>;
  readonly #getScrollElement: () => HTMLElement | undefined;
  readonly #getKeptColumnIds: () => ReadonlyArray<string | undefined>;
  #controller: ColumnVirtualizerController | null = null;
  #loading = false;
  #windowableIds: string[] = [];
  #windowableIndexes = new Map<string, number>();
  #sizes: number[] = [];
  #layoutKey = '';

  constructor(host: DataTableElement<TData>, getScrollElement: () => HTMLElement | undefined, getKeptColumnIds: () => ReadonlyArray<string | undefined>) {
    this.#host = host;
    this.#getScrollElement = getScrollElement;
    this.#getKeptColumnIds = getKeptColumnIds;
  }

  public sync(): void {
    if (!this.#host.virtualizedColumns) {
      if (this.#controller) {
        this.#host.removeController(this.#controller);
        this.#controller = null;
        this.#layoutKey = '';
      }
      return;
    }

    if (!this.#controller && !this.#loading) {
      this.#loading = true;
      void trackLoad(this.#load());
    }
  }

  /**
   * Scrolls a column into view, which renders it. Columns that are always rendered need no scrolling.
   */
  public scrollToColumn(columnId: string): void {
    const index = this.#windowableIndexes.get(columnId);
    if (index !== undefined) {
      this.#controller?.getVirtualizer().scrollToIndex(index);
    }
  }

  /**
   * The window of the columns of the table for this render, or `undefined` when the table does not virtualize its columns.
   */
  public getWindow(table: Table<DataTableFeatures, TData>): ColumnWindow | undefined {
    if (!this.#host.virtualizedColumns) {
      return undefined;
    }

    const columns = getDisplayedLeafColumns(table);
    const ids = columns.map(column => column.id);
    const sizes = columns.map(column => column.getSize());
    const offsets = [0];
    sizes.forEach(size => offsets.push(offsets[offsets.length - 1] + size));
    const renderedIndexes = new Set<number>();
    const windowable: number[] = [];
    columns.forEach((column, index) => (isAlwaysRendered(column) ? renderedIndexes.add(index) : windowable.push(index)));

    this.#windowableIds = windowable.map(index => ids[index]);
    this.#windowableIndexes = new Map(this.#windowableIds.map((id, index) => [id, index]));
    this.#sizes = windowable.map(index => sizes[index]);

    const virtualizer = this.#controller?.getVirtualizer();
    if (virtualizer) {
      const sumPinned = (position: 'start' | 'end'): number =>
        columns.reduce((total, column) => total + (getColumnPin(column) === position ? column.getSize() : 0), 0);
      const margin = windowable.length ? offsets[windowable[0]] : 0;
      virtualizer.setOptions({
        ...virtualizer.options,
        count: windowable.length,
        scrollMargin: margin,
        scrollPaddingStart: sumPinned('start'),
        scrollPaddingEnd: sumPinned('end'),
        isRtl: this.#getScrollElement()?.matches(':dir(rtl)') ?? false
      });

      const layoutKey = `${margin}|${this.#windowableIds.map((id, index) => `${id}:${this.#sizes[index]}`).join(',')}`;
      if (layoutKey !== this.#layoutKey) {
        this.#layoutKey = layoutKey;
        virtualizer.measure();
      }
      virtualizer.getVirtualItems().forEach(item => {
        const index = windowable[item.index];
        if (index !== undefined) {
          renderedIndexes.add(index);
        }
      });
    }

    return {
      ids,
      indexes: new Map(ids.map((id, index) => [id, index])),
      offsets,
      renderedIndexes,
      renderedIds: new Set([...renderedIndexes].map(index => ids[index]))
    };
  }

  async #load(): Promise<void> {
    const { createColumnVirtualizerController } = await import('./column-virtualizer.js');
    this.#loading = false;
    if (!this.#host.virtualizedColumns || this.#controller || !this.#host.isConnected) {
      return;
    }

    this.#controller = createColumnVirtualizerController(this.#host, {
      getScrollElement: this.#getScrollElement,
      estimateSize: index => this.#sizes[index] ?? 0,
      getKeptIndexes: () => this.#getKeptIndexes()
    });
    this.#host.requestUpdate();
  }

  #getKeptIndexes(): number[] {
    const focused = getFocusedElement(this.#host, FOCUSED_COLUMN_SELECTOR);
    const ids = [...this.#getKeptColumnIds(), focused?.dataset.columnKey ?? focused?.dataset.columnId];
    return ids.flatMap(id => (id === undefined ? [] : [this.#windowableIndexes.get(id) ?? -1])).filter(index => index >= 0);
  }
}
