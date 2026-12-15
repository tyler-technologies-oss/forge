import type { Row as TanstackRow, RowPinningState, Table } from '@tanstack/lit-table';
import type { DataTableElement } from '../data-table.js';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';
import { getPinnedRows, isGroupRow } from './capabilities.js';

const PINNED_TOP_OFFSET_PROPERTY = '--pinned-row-top';
const PINNED_BOTTOM_OFFSET_PROPERTY = '--pinned-row-bottom';

export type RowPinPosition = 'top' | 'bottom';

export const createRowPinningState = (): RowPinningState => ({ top: [], bottom: [] });

const without = (ids: ReadonlyArray<string>, rowId: string): string[] => ids.filter(id => id !== rowId);

/**
 * The state with a row pinned to the top or bottom. A row that is already pinned moves to the end of the region it is pinned to, so the rows of a
 * region are in the order they were pinned.
 */
export function pinRowInState(state: RowPinningState, rowId: string, position: RowPinPosition): RowPinningState {
  const top = without(state.top, rowId);
  const bottom = without(state.bottom, rowId);
  return position === 'top' ? { top: [...top, rowId], bottom } : { top, bottom: [...bottom, rowId] };
}

export const unpinRowInState = (state: RowPinningState, rowId: string): RowPinningState => ({
  top: without(state.top, rowId),
  bottom: without(state.bottom, rowId)
});

const isSameList = (a: ReadonlyArray<string>, b: ReadonlyArray<string>): boolean => a.length === b.length && a.every((id, index) => id === b[index]);

export const isSameRowPinning = (a: RowPinningState, b: RowPinningState): boolean => isSameList(a.top, b.top) && isSameList(a.bottom, b.bottom);

/**
 * A copy of the state without ids that are pinned twice: a row in both lists is pinned to the top, and a list never repeats an id.
 */
export function normalizeRowPinning(state: RowPinningState): RowPinningState {
  const top = [...new Set(state.top)];
  const topIds = new Set(top);
  return { top, bottom: [...new Set(state.bottom)].filter(id => !topIds.has(id)) };
}

/**
 * Whether a row can be pinned: group rows never can, and `getRowCanPin` decides for the others.
 */
export const canPinRow = <TData extends Row>(host: Pick<DataTableElement<TData>, 'getRowCanPin'>, row: TanstackRow<DataTableFeatures, TData>): boolean =>
  !isGroupRow(row) && (host.getRowCanPin?.(row.original, row.index) ?? true);

/**
 * The pinned rows the table renders in a region. A group row is never shown there, even when its id was set through `setRowPinning()`.
 */
export const getDisplayedPinnedRows = <TData extends Row>(
  table: Table<DataTableFeatures, TData>,
  position: RowPinPosition
): TanstackRow<DataTableFeatures, TData>[] => getPinnedRows(table, position).filter(row => !isGroupRow(row));

/**
 * Keeps the sticky offsets of the pinned rows in line with the header and footer. Pinned rows stick below a sticky header and above a sticky footer, whose
 * heights are not known in CSS, so they are measured and handed to the stylesheet as custom properties on the scroll container.
 */
export class PinnedRowOffsets {
  #observer: ResizeObserver | undefined;
  #observed: ReadonlyArray<Element | null> = [];
  #container: HTMLElement | undefined;

  public sync(container: HTMLElement | undefined, enabled: { header: boolean; footer: boolean } | false): void {
    if (!container || !enabled) {
      this.#clear();
      return;
    }

    const thead = enabled.header ? container.querySelector('thead') : null;
    const tfoot = enabled.footer ? container.querySelector('tfoot') : null;
    const apply = (): void => {
      container.style.setProperty(PINNED_TOP_OFFSET_PROPERTY, `${thead?.offsetHeight ?? 0}px`);
      container.style.setProperty(PINNED_BOTTOM_OFFSET_PROPERTY, `${tfoot?.offsetHeight ?? 0}px`);
    };
    apply();

    if (container === this.#container && this.#observed[0] === thead && this.#observed[1] === tfoot) {
      return;
    }
    this.#observer?.disconnect();
    this.#container = container;
    this.#observed = [thead, tfoot];
    this.#observer = new ResizeObserver(apply);
    [thead, tfoot].forEach(element => element && this.#observer?.observe(element));
  }

  public disconnect(): void {
    this.#observer?.disconnect();
    this.#observer = undefined;
    this.#observed = [];
    this.#container = undefined;
  }

  #clear(): void {
    this.#container?.style.removeProperty(PINNED_TOP_OFFSET_PROPERTY);
    this.#container?.style.removeProperty(PINNED_BOTTOM_OFFSET_PROPERTY);
    this.disconnect();
  }
}
