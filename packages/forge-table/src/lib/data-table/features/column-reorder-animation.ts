import { COLUMN_REORDER_ANIMATION_DURATION, COLUMN_REORDER_ANIMATION_EASING, COLUMN_REORDER_CELL_SELECTOR } from '../constants.js';

export interface ColumnReorderAnimatorOptions {
  getRoot: () => ParentNode | null | undefined;
  getScrollElement: () => HTMLElement | undefined;
}

const getColumnKey = (cell: HTMLElement): string | undefined => cell.dataset.columnId ?? cell.dataset.columnKey;

/**
 * Animates cells to their new place after the columns were reordered (FLIP): `snapshot()` records where each column is before the
 * render that applies the new order, and `play()` moves the cells that now sit elsewhere back to where they were, then lets them slide to
 * their place. Does nothing when the user prefers reduced motion.
 */
export class ColumnReorderAnimator {
  readonly #options: ColumnReorderAnimatorOptions;
  readonly #running = new Set<Animation>();
  #previousLeft: Map<string, number> | undefined;

  constructor(options: ColumnReorderAnimatorOptions) {
    this.#options = options;
  }

  public static prefersReducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  public snapshot(): void {
    this.#previousLeft = undefined;
    if (ColumnReorderAnimator.prefersReducedMotion()) {
      return;
    }

    const previousLeft = new Map<string, number>();
    for (const header of this.#getCells('th[data-column-id]')) {
      const key = getColumnKey(header);
      if (key !== undefined && !previousLeft.has(key)) {
        previousLeft.set(key, header.getBoundingClientRect().left);
      }
    }
    this.#previousLeft = previousLeft;
  }

  public play(): void {
    const previousLeft = this.#previousLeft;
    this.#previousLeft = undefined;
    this.cancel();
    if (!previousLeft || ColumnReorderAnimator.prefersReducedMotion()) {
      return;
    }

    const visibleArea = this.#options.getScrollElement()?.getBoundingClientRect();
    const currentLeft = new Map<string, number>();
    const moves: Array<{ cell: HTMLElement; distance: number }> = [];

    for (const cell of this.#getCells(COLUMN_REORDER_CELL_SELECTOR)) {
      const key = getColumnKey(cell);
      const before = key === undefined ? undefined : previousLeft.get(key);
      if (key === undefined || before === undefined) {
        continue;
      }

      const rect = cell.getBoundingClientRect();
      if (!currentLeft.has(key)) {
        currentLeft.set(key, rect.left);
      }
      const distance = before - (currentLeft.get(key) ?? rect.left);
      const isOutOfView = !!visibleArea && (rect.bottom < visibleArea.top || rect.top > visibleArea.bottom);
      if (distance !== 0 && !isOutOfView) {
        moves.push({ cell, distance });
      }
    }

    for (const { cell, distance } of moves) {
      const animation = cell.animate([{ transform: `translateX(${distance}px)` }, { transform: 'translateX(0)' }], {
        duration: COLUMN_REORDER_ANIMATION_DURATION,
        easing: COLUMN_REORDER_ANIMATION_EASING
      });
      this.#running.add(animation);
      const release = (): void => {
        this.#running.delete(animation);
      };
      animation.addEventListener('finish', release);
      animation.addEventListener('cancel', release);
    }
  }

  public cancel(): void {
    for (const animation of this.#running) {
      animation.cancel();
    }
    this.#running.clear();
  }

  #getCells(selector: string): HTMLElement[] {
    return Array.from(this.#options.getRoot()?.querySelectorAll<HTMLElement>(selector) ?? []);
  }
}
