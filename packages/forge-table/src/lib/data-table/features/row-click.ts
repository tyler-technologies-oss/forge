import type { Row as TanstackRow } from '@tanstack/lit-table';
import type { ReactiveController } from 'lit';
import type { DataTableElement } from '../data-table.js';
import type { DataTableFeatures } from '../table-features.js';
import type { Row } from '../types.js';
import { canExpandRowModel, canSelectRow, isGroupRow } from './capabilities.js';
import { toggleRowOnDoubleClick } from './expander.js';
import { isFromInteractiveContent } from './interactive-content.js';

export { isFromInteractiveContent };

type DataRow<TData extends Row> = TanstackRow<DataTableFeatures, TData>;

export const DEFAULT_ACTION_CLASS = 'has-default-action';
export const CLICKABLE_CLASS = 'clickable';

const DEFAULT_ACTION_SELECTOR = '[forge-default-action]';
const DATA_ROW_SELECTOR = 'tbody tr[part~="body-tr"]:not([part~="group-tr"], [part~="detail-tr"])';
/**
 * Finds the element marked with `forge-default-action` in a row, including content slotted into its cells.
 */
export function findDefaultAction(rowElement: Element): HTMLElement | undefined {
  const rendered = rowElement.querySelector<HTMLElement>(DEFAULT_ACTION_SELECTOR);
  if (rendered) {
    return rendered;
  }

  for (const slot of rowElement.querySelectorAll('slot')) {
    for (const element of slot.assignedElements({ flatten: true })) {
      const match = element.matches(DEFAULT_ACTION_SELECTOR) ? element : element.querySelector(DEFAULT_ACTION_SELECTOR);
      if (match) {
        return match as HTMLElement;
      }
    }
  }
  return undefined;
}

/**
 * Returns whether clicking the row can select or expand it. Group rows toggle through their own controls, so they never can.
 */
export function hasRowClickAction<TData extends Row>(row: DataRow<TData>): boolean {
  return !isGroupRow(row) && (canSelectRow(row) || canExpandRowModel(row));
}

/**
 * Handles a click on a row that is clickable: it has an element with `forge-default-action`, can be selected, or can be expanded.
 *
 * Dispatches `forge-data-table-row-click`, then clicks the `forge-default-action` element if there is one, otherwise toggles the row selection if it
 * can be selected, otherwise toggles the expansion. Clicks on interactive content, including the default action element itself, are ignored.
 */
function handleRowClick<TData extends Row>(host: DataTableElement<TData>, evt: MouseEvent, row: DataRow<TData>, rowElement: Element): void {
  const defaultAction = findDefaultAction(rowElement);
  if (!defaultAction && !hasRowClickAction(row)) {
    return;
  }
  if (isFromInteractiveContent(evt, rowElement) || (defaultAction && evt.composedPath().includes(defaultAction))) {
    return;
  }

  host.dispatchEvent(new CustomEvent('forge-data-table-row-click', { detail: { data: row.original, index: row.index }, bubbles: true, composed: true }));

  if (defaultAction) {
    defaultAction.click();
  } else if (canSelectRow(row)) {
    row.toggleSelected();
  } else {
    row.toggleExpanded();
  }
}

/**
 * Handles the clicks of the rows through listeners on the `tbody`, so the rows carry no listeners of their own, and marks the rows that have a
 * `forge-default-action` element once the host has rendered, so the clickable row styles apply to them.
 *
 * The body registers every row it renders (`registerRow`, keyed by the id of its `tr`), which is how an event is mapped back to its row. Marking looks
 * at the committed DOM because the element can be in light DOM content slotted into a cell, which a render template cannot see.
 */
export class RowClickController<TData extends Row> implements ReactiveController {
  readonly #host: DataTableElement<TData>;
  readonly #rows = new Map<string, DataRow<TData>>();
  #marked = false;

  constructor(host: DataTableElement<TData>) {
    this.#host = host;
    host.addController(this);
  }

  public hostConnected(): void {}

  public hostUpdated(): void {
    const root = this.#host.shadowRoot;
    if (!this.#host.allowRowClick) {
      if (this.#marked) {
        root?.querySelectorAll(`.${DEFAULT_ACTION_CLASS}`).forEach(rowElement => rowElement.classList.remove(DEFAULT_ACTION_CLASS));
        this.#marked = false;
      }
      return;
    }

    this.#marked = true;
    root?.querySelectorAll(DATA_ROW_SELECTOR).forEach(rowElement => {
      rowElement.classList.toggle(DEFAULT_ACTION_CLASS, !!findDefaultAction(rowElement));
    });
  }

  public resetRows(): void {
    this.#rows.clear();
  }

  public registerRow(rowElementId: string, row: DataRow<TData>): void {
    this.#rows.set(rowElementId, row);
  }

  public readonly onClick = (evt: MouseEvent): void => {
    if (!this.#host.allowRowClick) {
      return;
    }
    const found = this.#findRow(evt);
    if (found && !isGroupRow(found.row)) {
      handleRowClick(this.#host, evt, found.row, found.element);
    }
  };

  public readonly onDoubleClick = (evt: MouseEvent): void => {
    const found = this.#findRow(evt);
    if (found && canExpandRowModel(found.row)) {
      toggleRowOnDoubleClick(evt, found.row, found.element);
    }
  };

  #findRow(evt: Event): { row: DataRow<TData>; element: HTMLElement } | undefined {
    for (const target of evt.composedPath()) {
      if (target === evt.currentTarget) {
        return undefined;
      }
      if (target instanceof HTMLTableRowElement) {
        const row = this.#rows.get(target.id);
        if (row) {
          return { row, element: target };
        }
      }
    }
    return undefined;
  }
}
