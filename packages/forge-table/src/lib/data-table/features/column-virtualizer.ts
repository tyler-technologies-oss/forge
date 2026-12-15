import { defaultRangeExtractor, VirtualizerController } from '@tanstack/lit-virtual';
import type { ReactiveControllerHost } from 'lit';
import { COLUMN_VIRTUALIZER_OVERSCAN } from '../constants.js';

export interface ColumnVirtualizerOptions {
  getScrollElement: () => HTMLElement | undefined;
  estimateSize: (index: number) => number;
  getKeptIndexes: () => number[];
}

/**
 * Creates the column virtualizer of a table. Like the row virtualizer's, it is the only module that imports TanStack Virtual, and the table loads it with
 * `import()` when it first virtualizes columns, so a table that does not virtualize them does not load it.
 */
export function createColumnVirtualizerController(
  host: ReactiveControllerHost & HTMLElement,
  { getScrollElement, estimateSize, getKeptIndexes }: ColumnVirtualizerOptions
): VirtualizerController<HTMLElement, HTMLElement> {
  return new VirtualizerController<HTMLElement, HTMLElement>(host, {
    horizontal: true,
    getScrollElement: () => getScrollElement() as HTMLElement,
    estimateSize,
    overscan: COLUMN_VIRTUALIZER_OVERSCAN,
    rangeExtractor: range => {
      const indexes = defaultRangeExtractor(range);
      const kept = getKeptIndexes().filter(index => index < range.count && !indexes.includes(index));
      return kept.length ? [...indexes, ...kept].sort((a, b) => a - b) : indexes;
    },
    count: 0
  });
}
