import type { VirtualizerController } from '@tanstack/lit-virtual';
import type { DataTableElement } from '../data-table.js';
import { DENSE_ROW_HEIGHT, DEFAULT_ROW_HEIGHT } from '../constants.js';
import type { Row } from '../types.js';
import { trackLoad } from './lazy-load.js';

const FOCUSABLE_ROW_SELECTOR = 'tr[data-index]';

type RowVirtualizerController = VirtualizerController<HTMLElement, HTMLElement>;

export type RowVirtualizer = ReturnType<RowVirtualizerController['getVirtualizer']>;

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

  constructor(host: DataTableElement<TData>, getScrollElement: () => HTMLElement | undefined) {
    this.#host = host;
    this.#getScrollElement = getScrollElement;
  }

  public getVirtualizer(): RowVirtualizer | undefined {
    return this.#controller?.getVirtualizer();
  }

  public scrollToRow(rowIndex: number): void {
    this.#controller?.getVirtualizer().scrollToIndex(rowIndex);
  }

  public sync(rowCount: number): void {
    this.#rowCount = rowCount;
    if (!this.#host.virtualized) {
      if (this.#controller) {
        this.#host.removeController(this.#controller);
        this.#controller = null;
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
