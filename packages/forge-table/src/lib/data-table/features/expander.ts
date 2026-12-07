import type { ColumnDef as TanstackColumnDef, ExpandedState, Row as TanstackRow } from '@tanstack/lit-table';
import { html, nothing, type ReactiveController, type ReactiveControllerHost, type TemplateResult } from 'lit';
import { guard } from 'lit/directives/guard.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { ref } from 'lit/directives/ref.js';
import { EXPANDED_SLOT_PREFIX, EXPANDER_COLUMN_ID, EXPANDER_COLUMN_LABEL, EXPANDER_COLUMN_WIDTH } from '../constants.js';
import type { DataTableElement } from '../data-table.js';
import type { DataTableFeatures } from '../table-features.js';
import { renderExpandToggle } from '../templates/expand-toggle.js';
import type { Row } from '../types.js';
import { canExpandRowModel, getVisibleCells, isGroupRow, isRowExpanded } from './capabilities.js';
import { isFromInteractiveContent } from './interactive-content.js';
import { getExpanderButtonId, getRowMeta } from './row-meta.js';

type ExpandableHost<TData extends Row> = Pick<
  DataTableElement<TData>,
  'getSubRows' | 'getRowHasDetail' | 'getRowCanExpand' | 'getRowDetail' | 'cellSelection' | 'children'
>;

/**
 * Requests an update of the host when content is added to, removed from or moved between the `expanded:row-<id>` slots, because a row with
 * slotted content can expand and rows that are not expanded have no `<slot>` to report it through `slotchange`.
 * @internal
 */
export class ExpandedSlotController implements ReactiveController {
  readonly #host: ReactiveControllerHost & HTMLElement;
  #hasContent = false;
  readonly #observer = new MutationObserver(mutations => {
    if (mutations.some(mutation => this.#affectsExpandedSlot(mutation))) {
      this.#hasContent = this.#scan();
      this.#host.requestUpdate();
    }
  });

  constructor(host: ReactiveControllerHost & HTMLElement) {
    this.#host = host;
    host.addController(this);
  }

  /**
   * Whether any child of the host is assigned to an `expanded:row-<id>` slot. Kept up to date by the observer, so it costs nothing to ask on every update.
   */
  public get hasContent(): boolean {
    return this.#hasContent;
  }

  public hostConnected(): void {
    this.#hasContent = this.#scan();
    this.#observer.observe(this.#host, { childList: true, attributes: true, attributeFilter: ['slot'], attributeOldValue: true });
  }

  public hostDisconnected(): void {
    this.#observer.disconnect();
  }

  #scan(): boolean {
    return Array.from(this.#host.children).some(child => isExpandedSlotName(child.getAttribute('slot')));
  }

  #affectsExpandedSlot(mutation: MutationRecord): boolean {
    if (mutation.type === 'attributes') {
      return [mutation.oldValue, (mutation.target as Element).getAttribute('slot')].some(isExpandedSlotName);
    }
    return [...mutation.addedNodes, ...mutation.removedNodes].some(node => node instanceof Element && isExpandedSlotName(node.getAttribute('slot')));
  }
}

function isExpandedSlotName(name: string | null | undefined): boolean {
  return !!name?.startsWith(EXPANDED_SLOT_PREFIX);
}

function getExpandedSlotName<TData extends Row>(row: TanstackRow<DataTableFeatures, TData>): string {
  return `${EXPANDED_SLOT_PREFIX}${row.id}`;
}

/**
 * Returns whether any of the top level rows has sub rows, a detail or can expand according to `getSubRows`, `getRowHasDetail` and `getRowCanExpand`.
 *
 * Sub rows are only reachable by expanding their parent, so checking the top level rows is enough.
 */
export function hasExpandableData<TData extends Row>(host: ExpandableHost<TData>, data: ReadonlyArray<TData>): boolean {
  const { getSubRows, getRowHasDetail, getRowCanExpand } = host;
  if (!getSubRows && !getRowHasDetail && !getRowCanExpand) {
    return false;
  }
  return data.some((row, index) => !!getSubRows?.(row, index)?.length || !!getRowHasDetail?.(row, index) || !!getRowCanExpand?.(row, index));
}

function rowHasSlottedContent<TData extends Row>(host: ExpandableHost<TData>, row: TanstackRow<DataTableFeatures, TData>): boolean {
  const name = getExpandedSlotName(row);
  return !isGroupRow(row) && [...host.children].some(child => child.getAttribute('slot') === name);
}

/**
 * Returns whether `getRowHasDetail` says the row has a detail.
 */
function rowHasDetail<TData extends Row>(host: ExpandableHost<TData>, row: TanstackRow<DataTableFeatures, TData>): boolean {
  return !isGroupRow(row) && !!host.getRowHasDetail?.(row.original, row.index);
}

/**
 * Returns whether the host's `getRowCanExpand` says the row can expand, which is how a row whose children are not loaded yet gets a toggle.
 */
function rowCanExpandByCallback<TData extends Row>(host: ExpandableHost<TData>, row: TanstackRow<DataTableFeatures, TData>): boolean {
  return !isGroupRow(row) && !!host.getRowCanExpand?.(row.original, row.index);
}

/**
 * Backs TanStack's `getRowCanExpand`.
 *
 * Group rows can always expand. Other rows can expand when they have sub rows, a detail (`getRowHasDetail`), content in their
 * `expanded:row-<id>` slot, whatever `getRowHasDetail` returns for them, or the host's `getRowCanExpand` returns true for them.
 */
export function canExpandRow<TData extends Row>(host: ExpandableHost<TData>, row: TanstackRow<DataTableFeatures, TData>): boolean {
  return isGroupRow(row) || row.subRows.length > 0 || rowHasDetail(host, row) || rowHasSlottedContent(host, row) || rowCanExpandByCallback(host, row);
}

/**
 * Whether two expanded states expand the same rows. A row that is `false` is collapsed, the same as one that is missing.
 */
export function isSameExpandedState(a: ExpandedState, b: ExpandedState): boolean {
  if (a === b) {
    return true;
  }
  if (a === true || b === true) {
    return false;
  }
  const expandedIds = (state: Record<string, boolean>): string[] => Object.keys(state).filter(id => state[id]);
  const idsA = expandedIds(a);
  const idsB = expandedIds(b);
  return idsA.length === idsB.length && idsA.every(id => b[id]);
}

/**
 * Prepends the column with the button that expands a row, when the table has rows that can expand or `alwaysShowExpanderColumn` is set. Group rows leave its cell empty, because their toggle is in the group cell.
 */
export function prependExpanderColumn<TData extends Row>(
  columns: TanstackColumnDef<DataTableFeatures, TData>[]
): TanstackColumnDef<DataTableFeatures, TData>[] {
  if (columns.some(column => column.id === EXPANDER_COLUMN_ID)) {
    return [...columns];
  }

  const expanderColumn: TanstackColumnDef<DataTableFeatures, TData> = {
    id: EXPANDER_COLUMN_ID,
    size: EXPANDER_COLUMN_WIDTH,
    enableResizing: false,
    enableColumnFilter: false,
    enableSorting: false,
    enableHiding: false,
    enableGrouping: false,
    enableCellSelection: false,
    cell: ({ row }) => {
      if (isGroupRow(row) || !canExpandRowModel(row)) {
        return nothing;
      }
      const id = getExpanderButtonId(row);
      return renderExpandToggle({
        id,
        expanded: isRowExpanded(row),
        label: EXPANDER_COLUMN_LABEL,
        labelledBy: id ? `${id} ${getRowMeta(row)?.nameId}` : undefined,
        onToggle: () => row.toggleExpanded()
      });
    }
  };

  return [expanderColumn, ...columns];
}

/**
 * Toggles the expansion of a group row, or of a data row that can expand, when it is double clicked.
 *
 * Double clicks that land on interactive content (the toggle buttons, checkboxes, inputs, ...) are ignored, because those handle their own clicks.
 */
export function toggleRowOnDoubleClick(evt: MouseEvent, row: { getCanExpand(): boolean; toggleExpanded(): void }, boundary?: EventTarget | null): void {
  if (!row.getCanExpand()) {
    return;
  }

  if (isFromInteractiveContent(evt, boundary)) {
    return;
  }

  row.toggleExpanded();
}

/**
 * Returns whether an expanded row has a detail row to render: it has a detail, or content in its `expanded:row-<id>` slot.
 */
export function hasRowDetailToRender<TData extends Row>(host: ExpandableHost<TData>, row: TanstackRow<DataTableFeatures, TData>): boolean {
  return isRowExpanded(row) && !isGroupRow(row) && (rowHasDetail(host, row) || rowHasSlottedContent(host, row));
}

const ignoreElement = (): void => {};

/**
 * How a detail row is placed when it is a virtual item of a virtualized table that measures its rows.
 */
export interface VirtualRowDetail {
  index: number;
  start: number;
  measure: (element?: Element) => void;
}

/**
 * Renders the full span row under an expanded row: for a row that has a detail, the element from `getRowDetail`, or the `expanded:row-<id>`
 * slot when `getRowDetail` is not set. The slot is also used for a row that has content in it.
 *
 * Sub rows follow the detail row because TanStack lists them after their parent in the row model. In a virtualized table the detail row is a virtual item
 * of its own (`virtual`), so the virtualizer measures it apart from its row.
 */
export function renderRowDetail<TData extends Row>(
  host: ExpandableHost<TData>,
  row: TanstackRow<DataTableFeatures, TData>,
  virtual?: VirtualRowDetail
): TemplateResult | typeof nothing {
  if (!hasRowDetailToRender(host, row)) {
    return nothing;
  }

  const { getRowDetail } = host;
  const content =
    rowHasDetail(host, row) && getRowDetail
      ? guard([row.original, row.index, getRowDetail], () => getRowDetail(row.original, row.index))
      : html`<slot name=${getExpandedSlotName(row)}></slot>`;

  return html`
    <tr
      part="body-tr tr detail-tr"
      class=${ifDefined(virtual && 'virtualized-tr')}
      data-index=${ifDefined(virtual?.index)}
      style=${ifDefined(virtual && `transform: translateY(${virtual.start}px)`)}
      ${ref(virtual?.measure ?? ignoreElement)}>
      <td part="body-cell cell detail-cell" colspan=${getVisibleCells(row).length}>
        <div class="expanded-content">${content}</div>
      </td>
    </tr>
  `;
}
