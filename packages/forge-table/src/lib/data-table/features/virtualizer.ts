import { defaultRangeExtractor, VirtualizerController } from '@tanstack/lit-virtual';
import type { ReactiveControllerHost } from 'lit';
import { VIRTUALIZER_OVERSCAN } from '../constants.js';

export interface RowVirtualizerOptions {
  getScrollElement: () => HTMLElement | undefined;
  getRowHeight: () => number;
  getFocusedRowIndex: () => number | undefined;
  rowCount: number;
}

/**
 * Creates the row virtualizer of a table. It is the only module that imports TanStack Virtual, and the table loads it with `import()` when it first
 * virtualizes, so a table that is not virtualized does not load it.
 */
export function createRowVirtualizerController(
  host: ReactiveControllerHost & HTMLElement,
  { getScrollElement, getRowHeight, getFocusedRowIndex, rowCount }: RowVirtualizerOptions
): VirtualizerController<HTMLElement, HTMLElement> {
  return new VirtualizerController<HTMLElement, HTMLElement>(host, {
    getScrollElement: () => getScrollElement() as HTMLElement,
    estimateSize: getRowHeight,
    overscan: VIRTUALIZER_OVERSCAN,
    rangeExtractor: range => {
      const indexes = defaultRangeExtractor(range);
      const focusedIndex = getFocusedRowIndex();
      if (focusedIndex === undefined || focusedIndex >= range.count || indexes.includes(focusedIndex)) {
        return indexes;
      }
      return [...indexes, focusedIndex].sort((a, b) => a - b);
    },
    count: rowCount
  });
}
