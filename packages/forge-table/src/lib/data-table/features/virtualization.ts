import type { Row as TanstackRow } from '@tanstack/lit-table';
import type { VirtualizerController } from '@tanstack/lit-virtual';
import type { DataTableElement } from '../data-table.js';
import { DENSE_ROW_HEIGHT, DEFAULT_ROW_HEIGHT } from '../constants.js';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';
import { hasRowDetailToRender } from './expander.js';
import { trackLoad } from './lazy-load.js';

const FOCUSABLE_ROW_SELECTOR = 'tr[data-index]';

type RowVirtualizerController = VirtualizerController<HTMLElement, HTMLElement>;

export type RowVirtualizer = ReturnType<RowVirtualizerController['getVirtualizer']>;

/**
 * What a virtual item of a table that measures its rows (`variableRowHeight`) renders: a row of the row model, or the detail row of an expanded one.
 * `position` is the index of the row among the rows that are not pinned (the row model without them), which is what `aria-rowindex` and `scrollToRow()` use.
 */
export interface VirtualRowItem<TData extends Row> {
  key: string;
  kind: 'row' | 'detail';
  row: TanstackRow<DataTableFeatures, TData>;
  position: number;
}

/**
 * The virtual items of the rows: one per row, and one more after each expanded row that has a detail row. The keys follow the rows, so the size the
 * virtualizer measured for a row stays with it when the rows are sorted, filtered or expanded.
 */
export function getVirtualRowItems<TData extends Row>(
  host: DataTableElement<TData>,
  rows: ReadonlyArray<TanstackRow<DataTableFeatures, TData>>
): VirtualRowItem<TData>[] {
  const items: VirtualRowItem<TData>[] = [];
  rows.forEach((row, position) => {
    items.push({ key: `row:${row.id}`, kind: 'row', row, position });
    if (hasRowDetailToRender(host, row)) {
      items.push({ key: `detail:${row.id}`, kind: 'detail', row, position });
    }
  });
  return items;
}

/**
 * Creates and removes the row virtualizer as the host's `virtualized` property changes.
 *
 * TanStack Virtual is loaded the first time a table is virtualized, so the virtualizer is there one update later, which `updateComplete` waits for.
 */
export class RowVirtualization<TData extends Row> {
  readonly #host: DataTableElement<TData>;
  readonly #getScrollElement: () => HTMLElement | undefined;
  #controller: RowVirtualizerController | null = null;
  #loading = false;
  #rowCount = 0;
  #items: ReadonlyArray<VirtualRowItem<TData>> = [];
  #itemIndexes: number[] = [];
  #measuring = false;

  constructor(host: DataTableElement<TData>, getScrollElement: () => HTMLElement | undefined) {
    this.#host = host;
    this.#getScrollElement = getScrollElement;
  }

  public getVirtualizer(): RowVirtualizer | undefined {
    return this.#controller?.getVirtualizer();
  }

  public scrollToRow(rowIndex: number): void {
    this.#controller?.getVirtualizer().scrollToIndex(this.#measuring ? (this.#itemIndexes[rowIndex] ?? rowIndex) : rowIndex);
  }

  /**
   * Hands the virtualizer the element of an item, so it measures it and measures it again whenever its size changes. Stable, so it can be a `ref` callback.
   */
  public readonly measure = (element?: Element): void => {
    this.#controller?.getVirtualizer().measureElement((element as HTMLElement | undefined) ?? null);
  };

  /**
   * Sets the items of a table that measures its rows, replacing one item per row of the row model. The key of an item is its row, so a measured size
   * follows the row; the keys are only replaced when they change, because the virtualizer measures all its items again when they are.
   */
  public setItems(items: ReadonlyArray<VirtualRowItem<TData>>): void {
    const virtualizer = this.getVirtualizer();
    if (!virtualizer) {
      return;
    }

    const previous = this.#items;
    const sameKeys = this.#measuring && previous.length === items.length && previous.every((item, index) => item.key === items[index].key);
    this.#items = items;
    this.#measuring = true;
    this.#itemIndexes = [];
    items.forEach((item, index) => {
      if (item.kind === 'row') {
        this.#itemIndexes[item.position] = index;
      }
    });
    virtualizer.setOptions({
      ...virtualizer.options,
      count: items.length,
      useAnimationFrameWithResizeObserver: true,
      ...(!sameKeys && { getItemKey: (index: number) => this.#items[index]?.key ?? index })
    });
  }

  /**
   * Goes back to one item per row of the row model, keyed by position, once the table stops measuring its rows.
   */
  public clearItems(): void {
    const virtualizer = this.getVirtualizer();
    if (!this.#measuring || !virtualizer) {
      return;
    }
    this.#measuring = false;
    this.#items = [];
    this.#itemIndexes = [];
    virtualizer.setOptions({ ...virtualizer.options, getItemKey: (index: number) => index, useAnimationFrameWithResizeObserver: false });
    virtualizer.measure();
  }

  public sync(rowCount: number): void {
    this.#rowCount = rowCount;
    if (!this.#host.virtualized) {
      if (this.#controller) {
        this.#host.removeController(this.#controller);
        this.#controller = null;
        this.#measuring = false;
        this.#items = [];
        this.#itemIndexes = [];
      }
      return;
    }

    if (this.#controller) {
      const virtualizer = this.#controller.getVirtualizer();
      virtualizer.setOptions({ ...virtualizer.options, count: rowCount });
      return;
    }

    if (!this.#loading) {
      this.#loading = true;
      void trackLoad(this.#load());
    }
  }

  async #load(): Promise<void> {
    const { createRowVirtualizerController } = await import('./virtualizer.js');
    this.#loading = false;
    if (!this.#host.virtualized || this.#controller || !this.#host.isConnected) {
      return;
    }

    this.#controller = createRowVirtualizerController(this.#host, {
      getScrollElement: this.#getScrollElement,
      getRowHeight: () => (this.#host.dense ? DENSE_ROW_HEIGHT : DEFAULT_ROW_HEIGHT),
      getFocusedRowIndex: () => this.#getFocusedRowIndex(),
      rowCount: this.#rowCount
    });
    this.#host.requestUpdate();
  }

  #getFocusedRowIndex(): number | undefined {
    const { shadowRoot, ownerDocument } = this.#host;
    const row =
      shadowRoot?.activeElement?.closest<HTMLElement>(FOCUSABLE_ROW_SELECTOR) ??
      this.#getSlottedFocusedElement(ownerDocument)?.assignedSlot?.closest<HTMLElement>(FOCUSABLE_ROW_SELECTOR);
    return row ? Number(row.dataset.index) : undefined;
  }

  #getSlottedFocusedElement(ownerDocument: Document): HTMLElement | null {
    let element = ownerDocument.activeElement as HTMLElement | null;
    while (element && element.parentElement !== this.#host) {
      element = element.parentElement;
    }
    return element;
  }
}
