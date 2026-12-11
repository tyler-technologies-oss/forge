import {
  CellSelectionRange,
  CellSelectionState,
  ColumnFiltersState,
  ColumnOrderState,
  ColumnPinningState,
  columnResizingState as ColumnResizingState,
  ColumnSizingState,
  ColumnVisibilityState,
  ExpandedState,
  GroupingState,
  LitTable,
  PaginationState,
  RowPinningState,
  RowSelectionState,
  SelectCellRangeOptions,
  SortingState,
  TableController,
  ColumnDef as TanstackColumnDef,
  Updater
} from '@tanstack/lit-table';
import { LiveAnnouncer } from '@tylertech/forge-core';
import { html, LitElement, PropertyValues, TemplateResult, unsafeCSS } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { customElement, property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { guard } from 'lit/directives/guard.js';
import { createRef, ref } from 'lit/directives/ref.js';
import { styleMap } from 'lit/directives/style-map.js';
import {
  applyColumnHeaders,
  getAllColumnIds,
  getAllLeafColumns,
  mapColumns,
  prependGroupsColumn,
  prependSelectColumn,
  resolveColumnId
} from './columns/column-utils.js';
import {
  BUSY_DONE_ANNOUNCEMENT,
  COLUMNS_CHANGE_EVENT,
  DATA_TABLE_DEF_KEYS,
  DEFAULT_COLUMN_WIDTH,
  EXPAND_EVENT,
  ROW_PINNING_EVENT,
  GROUPS_COLUMN_ID,
  LOAD_ERROR_EVENT,
  PAGINATION_EVENT,
  SELECT_COLUMN_ID,
  SORT_CONFIG_CHANGE_EVENT,
  SORT_EVENT
} from './constants.js';
import { ColumnReorderController } from './controllers/column-reorder-controller.js';
import { ColumnVisibilityController } from './controllers/column-visibility-controller.js';
import { CellRenderController } from './features/cell-render.js';
import { CellSlotController } from './features/cell-slot.js';
import { CellSelectionController } from './features/cell-selection.js';
import { getDisplayedLeafColumns, hasPinnedColumns } from './features/capabilities.js';
import {
  canPinRow,
  createRowPinningState,
  isSameRowPinning,
  normalizeRowPinning,
  pinRowInState,
  PinnedRowOffsets,
  unpinRowInState,
  type RowPinPosition
} from './features/row-pinning.js';
import { getRequestedFeatures } from './features/feature-requests.js';
import { getRegisteredFeatures } from './features/feature-registry.js';
import { getColumnPinningState, pinSelectColumn } from './features/column-pinning.js';
import { getColumnLayouts } from './features/column-layout.js';
import { ColumnRenameController } from './features/column-rename.js';
import { ColumnReorderAnimator } from './features/column-reorder-animation.js';
import { DEFAULT_PAGINATION, PaginationController } from './features/pagination.js';
import { RowClickController } from './features/row-click.js';
import { getAriaRowCount, getRowIndexing } from './features/row-indexing.js';
import { getColumnFacets, getGlobalFacets, type ColumnFacets, type FacetSource } from './features/faceting.js';
import { ColumnFilterFnController } from './features/filter-fn.js';
import { GlobalFilter } from './features/global-filter.js';
import { createColumnResizingState, fitColumnToContent, getColumnSizeStyles } from './features/column-sizing.js';
import { buildCsv, buildSelectionCsv, DEFAULT_CSV_FILENAME, downloadCsv } from './features/csv-export.js';
import { HostSemantics } from './features/host-semantics.js';
import { buildPrintDocument, printDocument } from './features/print.js';
import { canExpandRow, ExpandedSlotController, hasExpandableData, isSameExpandedState, prependExpanderColumn } from './features/expander.js';
import { getGroupedColumnOrder } from './features/row-grouping.js';
import { isMultiSortEvent } from './features/sorting.js';
import { whenLoaded } from './features/lazy-load.js';
import { createCellSpanResolver } from './features/cell-spanning.js';
import { ColumnVirtualization } from './features/column-virtualization.js';
import { RowVirtualization } from './features/virtualization.js';
import { createDataTableFeatures, type DataTableFeatures } from './table-features.js';
import { BASELINE_FEATURES, getRequiredFeatures, isResizingEnabled, isSameFeatureSet, mergeFeatureSets, type FeatureName } from './features/feature-set.js';
import { renderBody } from './templates/body.js';
import { renderColumnGroup } from './templates/column-group.js';
import { renderTableFooter } from './templates/footer.js';
import { renderTableHeader } from './templates/header.js';
import { renderPaginator } from './templates/paginator.js';
import type {
  CellRenderFn,
  ColumnDef,
  ColumnFilterOption,
  DataTableColumn,
  DataTableDef,
  DataTableHeader,
  DataTableHeaderGroup,
  DataTableRow,
  DataTableRowModel,
  EnableCellSelectionFn,
  FilterFnChangeEventDetail,
  GlobalFilterFnChangeEventDetail,
  LoadDataFn,
  LoadDataResult,
  MultiSortKey,
  ResolvedColumnFilter,
  Row,
  RowSelectionType
} from './types.js';

import '@tylertech/forge/checkbox';
import '@tylertech/forge/icon-button';
import '@tylertech/forge/list';
import '@tylertech/forge/popover';
import '@tylertech/forge/text-field';
import '@tylertech/forge/tooltip';
import { COLUMN_MENU_ACTION_EVENT } from '../column-menu/constants.js';
import type { ColumnMenuActionEventDetail } from '../column-menu/types.js';
import '../column-menu/column-menu.js';

import styles from './data-table.scss';

export { registerFilterFns } from './features/filter-fn.js';
export {
  actionCell,
  type ActionButtonAttributes,
  type ActionButtonConfig,
  type ActionButtonMenuContent,
  type ActionButtonMenuGroupConfig,
  type ActionButtonMenuItemConfig
} from './templates/action-cell.js';
export { ratingCell, type RatingOptions } from './templates/rating-cell.js';
export { linkCell, type LinkCellOptions, type LinkCellType } from './templates/link-cell.js';
export { badgeCell, type BadgeCellConfig, type BadgeCellFn, type BadgeCellOptions } from './templates/badge-cell.js';
export { meterCell, type MeterCellOptions } from './templates/meter-cell.js';
/** @internal */
export type { RowPinningState } from '@tanstack/lit-table';
/** @internal */
export type { RowPinPosition } from './features/row-pinning.js';
/** @internal */
export type { CellSelectionRange, CellSelectionState, SelectCellRangeOptions } from '@tanstack/lit-table';
/** @internal */
export type { ColumnFacet, ColumnFacetOption, ColumnFacets, FacetSort, FacetSource, FacetValue } from './features/faceting.js';
/** @internal */
export type {
  CellRenderFn,
  ColumnAggregation,
  ColumnFilter,
  ColumnFilterOption,
  EnableCellSelectionFn,
  FilterFieldConfig,
  FilterFieldOption,
  FilterFieldType,
  FilterFnChangeEventDetail,
  GlobalFilterFnChangeEventDetail,
  MultiSortKey
} from './types.js';
export type {
  ColumnCellContext,
  ColumnCellFn,
  ColumnDef,
  ColumnHeaderContext,
  ColumnHeaderFn,
  DataTableDef,
  ColumnFilterFn,
  DataTableColumn,
  DataTableHeader,
  DataTableHeaderGroup,
  DataTableRow,
  DataTableRowModel,
  DataType,
  LoadDataFn,
  LoadDataQuery,
  LoadDataResult,
  Row,
  RowSelectionType
} from './types.js';

const DEFAULT_COLUMN = { size: DEFAULT_COLUMN_WIDTH };
const SIZING_STATE_KEYS: ReadonlySet<PropertyKey> = new Set(['_columnSizing', '_columnResizing']);

const ROW_STATE_PROPERTIES: ReadonlySet<PropertyKey> = new Set([
  '_data',
  '_sorting',
  '_rowSelection',
  '_expanded',
  '_pagination',
  '_columnFilters',
  '_columnSizing',
  '_columnResizing'
]);

const isRowStateOnlyUpdate = (changedProperties: PropertyValues): boolean =>
  changedProperties.size > 0 && [...changedProperties.keys()].every(key => ROW_STATE_PROPERTIES.has(key));

const isSizingOnlyUpdate = (changedProperties: PropertyValues): boolean =>
  changedProperties.size > 0 && [...changedProperties.keys()].every(key => SIZING_STATE_KEYS.has(key));

function memoizeLast<T>(
  cache: { args: readonly unknown[]; value: T } | null,
  setCache: (cache: { args: readonly unknown[]; value: T }) => void,
  args: readonly unknown[],
  compute: () => T
): T {
  if (cache && cache.args.every((arg, index) => arg === args[index])) {
    return cache.value;
  }
  const value = compute();
  setCache({ args, value });
  return value;
}

/**
 * @tag forge-data-table
 */
@customElement('forge-data-table')
export class DataTableElement<TData extends Row = Row> extends LitElement {
  public static override styles = unsafeCSS(styles);

  /**
   * The whole table configuration as one object.
   *
   * Reading it returns the current value of every configuration property. Setting it assigns each field it contains to the property of the
   * same name, and leaves the others as they are, so it can be combined with setting individual properties or attributes. A field set to
   * `undefined` is ignored, except `data`, `maxMultiSortColCount`, `sortDescFirst` and `maxLeafRowFilterDepth`, where `undefined` clears the value.
   */
  public get config(): DataTableDef<TData> {
    return Object.fromEntries(Object.keys(DATA_TABLE_DEF_KEYS).map(key => [key, this[key as keyof DataTableDef]]));
  }

  public set config(def: DataTableDef<TData>) {
    const entries = (Object.keys(DATA_TABLE_DEF_KEYS) as (keyof DataTableDef)[]).filter(
      key => key in def && (def[key] !== undefined || DATA_TABLE_DEF_KEYS[key])
    );
    Object.assign(this, Object.fromEntries(entries.map(key => [key, def[key]])));
  }

  /**
   * The rows to display in the table. It is the only way to give the table rows.
   *
   * Assign a new array to change the rows, because changing the array in place is not detected. The table never fetches: it displays what it is given,
   * and the rows are there in the same update (`await element.updateComplete`).
   *
   * **Client mode** (the default): pass every row and leave `manual` off. The table sorts, filters, groups and paginates the rows itself.
   *
   * **Server mode**: pass the already processed page. Set `manual`, `rowCount` for the
   * total, and `getRowId` so selection and expansion survive a new `data`. Listen to `forge-data-table-sort`, `forge-data-table-filter`,
   * `forge-data-table-global-filter` and `forge-data-table-pagination` (or read `sorting`, `columnFilters` and `pagination`), fetch, and assign the response.
   * Requesting data, ignoring stale responses and toggling `busy` are up to the app. The table returns to the first page when sorting or filters change, so
   * the app can coalesce the events of one change (for example in a microtask or a debounce) before it fetches.
   *
   * Only the loaded rows are covered by the header select all checkbox, virtualization and `exportToCsv()`. The options of a select filter field come from the field's `options`, because the loaded rows are not the whole table.
   * `fuzzyFilter` and `fuzzySort` only work in client mode.
   */
  @property({ attribute: false })
  public data: TData[] = [];

  /**
   * Loads the rows for the table, as an alternative to listening to the sort, filter and pagination events and assigning `data` yourself.
   *
   * It is called when the table first has it and whenever the sorting, column filters, global filter or page change (changes made in the same task, such as a sort
   * and the return to the first page that follows it, are one call), and by `reload()`. It receives the `LoadDataQuery` and returns, or resolves with, a
   * `LoadDataResult`: the rows as `data`, and optionally `rowCount`. The table sets `busy` while it waits, ignores the result of a
   * call that a newer one replaced (and aborts its `signal`), and dispatches `forge-data-table-load-error` and keeps its rows when it throws or rejects.
   *
   * Setting it makes the table manual, as if `manual` were on, so the table never processes the rows
   * it is given. The sort, filter and pagination events are still dispatched. Set `getRowId` so selection and expansion survive the new rows.
   */
  @property({ attribute: false })
  public loadData: LoadDataFn<TData> | undefined;

  /**
   * The columns to display in the table.
   */
  @property({ type: Array })
  public columns: ColumnDef<any>[] = [];

  /**
   * The current visibility state of the columns.
   */
  @property({ type: Object })
  public columnVisibility: ColumnVisibilityState = {};

  /**
   * The current order of the columns.
   * @internal
   */
  @property({ type: Array })
  public columnOrder: ColumnOrderState = [];

  /**
   * Whether the columns in the table can be resized. A column's own `resizable` takes precedence.
   * @internal
   */
  @property({ type: Boolean })
  public resizable = false;

  /**
   * Whether the column menu offers to hide a column. A column's own `hideable` takes precedence, and `hideable: false` on a column keeps it always visible.
   *
   * The table only supports hiding columns while something offers it: this, a column's `hideable: true`, a hidden column, or a connected toolbar.
   */
  @property({ type: Boolean })
  public hideable = false;

  /**
   * Whether the column menu offers to pin a column. A column's own `pinnable` takes precedence. A column that sets `pin` is pinned either way.
   */
  @property({ type: Boolean })
  public pinnable = false;

  /**
   * Whether the column menu offers to group by a column. A column's own `groupable` takes precedence. Setting `grouping` groups the rows either way.
   * @internal
   */
  @property({ type: Boolean })
  public groupable = false;

  /**
   * Whether the header of a column can be renamed, from its menu or by double clicking it (the header needs to be a string). A column's own `renamable` takes precedence.
   * @internal
   */
  @property({ type: Boolean })
  public renamable = false;

  /**
   * Whether the columns in the table can be sorted.
   */
  @property({ type: Boolean })
  public sortable = false;

  /**
   * Enable multi-column sorting. When enabled, users can hold Shift while clicking column headers to sort by multiple columns.
   * @internal
   */
  @property({ type: Boolean, attribute: 'multi-sort' })
  public multiSort = true;

  /**
   * Maximum number of columns that can be sorted simultaneously. Set to undefined for no limit.
   * @internal
   */
  @property({ type: Number, attribute: 'max-multi-sort-col-count' })
  public maxMultiSortColCount: number | undefined = undefined;

  /**
   * Allow removing columns from multi-sort by clicking through the sort cycle.
   * @internal
   */
  @property({ type: Boolean, attribute: 'multi-sort-remove' })
  public multiSortRemove = true;

  /**
   * Whether a column sorts in descending order first when its header is clicked. A column's own `sortDescFirst` takes precedence.
   *
   * Unset by default, which lets the column's values decide: numbers and dates sort descending first, everything else ascending. `true` makes every
   * column descending first, and `false` (through the property) ascending first. `undefined` clears it.
   */
  @property({ type: Boolean, attribute: 'sort-desc-first' })
  public sortDescFirst: boolean | undefined = undefined;

  /**
   * Modifier key required to trigger multi-column sorting.
   * @internal
   */
  @property({ attribute: 'multi-sort-key' })
  public multiSortKey: MultiSortKey = 'shift';

  /**
   * Whether the columns in the table can be filtered.
   */
  @property({ type: Boolean })
  public filterable = false;

  /**
   * Filters hierarchical rows (`getSubRows`) by their leaf rows: a parent stays when any of its sub rows passes, and the sub rows that pass are kept
   * even when their parent does not. By default a parent is filtered on its own, and its sub rows are only kept when it passes.
   * @internal
   */
  @property({ type: Boolean, attribute: 'filter-from-leaf-rows' })
  public filterFromLeafRows = false;

  /**
   * How many levels of sub rows `filterFromLeafRows` looks at. Defaults to every level.
   * @internal
   */
  @property({ type: Number, attribute: 'max-leaf-row-filter-depth' })
  public maxLeafRowFilterDepth: number | undefined = undefined;

  /**
   * The filter functions that `globalFilter()` matches its text with, in the same form as `ColumnDef.filter`: a filter function, the name it was
   * registered under, a `ColumnFilter` with a `label`, or a list of them. A `field` is ignored.
   *
   * The first function is the default. With more than one, `forge-data-table-search` shows a menu to choose between them (labelled like the column
   * filter function menu), and `setGlobalFilterFn()` chooses one in code. Setting the property resets the choice to the first. Without it, the table
   * matches case-insensitively with TanStack's `includesString`.
   *
   * The built-in functions and `fuzzyFilter` (from `@tylertech/forge-table/data-table/features/fuzzy`) work as they do for a column; each runs against every
   * column the global filter searches, and a row is kept when one of them passes.
   * @internal
   */
  @property({ attribute: false })
  public filter: ColumnFilterOption<TData> | ColumnFilterOption<TData>[] | undefined;

  /**
   * Supplies the facets of columns, for the ones the table cannot compute from its rows, such as the facets of a server (custom faceting).
   *
   * `uniqueValues(columnId)` returns the values with their counts, or `undefined` to leave that column to the table. It is read whenever facets
   * are, so it can return the latest response. The id of the global facets is `__global__`.
   * @internal
   */
  @property({ attribute: false })
  public facetSource: FacetSource | undefined;

  /**
   * Controls whether the table manages its data manually (server-side) or automatically. When manual, the table does not sort, filter or paginate the rows:
   * `data` holds the already processed page, `rowCount` the total, and the app processes the data in response to `forge-data-table-sort`,
   * `forge-data-table-filter`, `forge-data-table-global-filter` and `forge-data-table-pagination`. It is manual while `loadData` is set.
   */
  @property({ type: Boolean })
  public manual = false;

  /**
   * The aggregate of each column that sets `aggregate`, by column id, over every row of the table rather than the loaded ones.
   *
   * It is what the footer shows for those columns (raw values, formatted like the aggregate the table computes). Without a value for a column the table
   * computes it from the loaded rows, unless `manual` is on, where the footer is then empty. Group rows always aggregate
   * their loaded rows.
   * @internal
   */
  @property({ attribute: false })
  public aggregates: Readonly<Record<string, unknown>> | undefined;

  /**
   * The total number of rows across every page, for a manual table. It is what the paginator and `aria-rowcount` count.
   *
   * Without it the table counts the rows it has loaded.
   */
  @property({ type: Number, attribute: 'row-count' })
  public rowCount: number | undefined;

  /**
   * Returns the id of a row. The ids key the row selection, the expanded rows and the names of the cell slots.
   *
   * Without it the id is the row's index in `data`, so the ids change when the rows do. Set it when the table is manual (server-side) so selection and
   * expansion survive a new `data`.
   */
  @property({ attribute: false })
  public getRowId: ((row: TData, index: number, parent?: unknown) => string) | undefined;

  /**
   * Use alternate row styling.
   * @internal
   */
  @property({ type: Boolean })
  public striped = false;

  /**
   * Use hover styling when hovering over rows with the pointer.
   */
  @property({ type: Boolean })
  public hover = false;

  /**
   * Use dense row and cell styling.
   */
  @property({ type: Boolean })
  public dense = false;

  /**
   * Use bordered styling around rows and cells.
   * @internal
   */
  @property({ type: Boolean })
  public bordered = false;

  /**
   * Allow rows to be selected.
   *
   * Rows are selected by id (see `getRowId`). With `manual` the ids of rows on other pages stay selected, and the header checkbox selects the loaded rows.
   */
  @property({ attribute: 'row-selection' })
  public rowSelection: RowSelectionType = 'off';

  /**
   * Whether selecting a row that has sub rows (`getSubRows`, or the rows of a group) selects its sub rows too, and the header checkbox counts them.
   * Set it to `false` to select each row on its own.
   * @internal
   */
  @property({ type: Boolean, attribute: 'sub-row-selection' })
  public subRowSelection = true;

  /**
   * Allow individual cells to be selected, either one at a time or as ranges.
   *
   * Click a cell to select it, hold Shift while clicking or dragging to select a range, and hold Ctrl or Cmd to add or remove ranges.
   * The arrow keys move the selection, Shift+arrow keys extend it, Ctrl/Cmd+A selects every cell, and Escape clears it.
   * Cells in the row selection column and in columns that are editable or set `stopRowClickPropagation` cannot be selected,
   * unless the column sets its own `enableCellSelection`.
   * @internal
   */
  @property({ type: Boolean, attribute: 'cell-selection' })
  public cellSelection = false;

  /**
   * Controls which cells can be selected while `cellSelection` is on. Pass `false` to make every cell unselectable, or a function
   * that receives each cell and returns whether it can be selected.
   *
   * A column's `enableCellSelection` takes precedence over this value for that column's cells.
   * @internal
   */
  @property({ attribute: false })
  public enableCellSelection: boolean | EnableCellSelectionFn<any, any> = true;

  /**
   * Merge the cells of columns that set `spanRows` or `spanColumns`. Set it to `false` to show every cell on its own.
   *
   * A column's `enableCellSpanning` takes precedence for that column.
   * @internal
   */
  @property({ type: Boolean, attribute: 'enable-cell-spanning' })
  public enableCellSpanning = true;

  /**
   * Allow columns to be reordered.
   * @internal
   */
  @property({ type: Boolean })
  public reorderable = false;

  /**
   * Allow rows to be clicked.
   *
   * Only rows that contain an element with a `forge-default-action` attribute, can be selected, or can be expanded are clickable. Clicking one dispatches
   * `forge-data-table-row-click`, then clicks the `forge-default-action` element if there is one, otherwise toggles the row selection if it can be selected,
   * otherwise toggles the expansion. Other rows get no clickable styles and no event.
   */
  @property({ type: Boolean, attribute: 'allow-row-click' })
  public allowRowClick = false;

  /**
   * Keep the expander column in the table even when none of the loaded rows can be expanded.
   *
   * A row can be expanded when `getSubRows` returns sub rows for it, `getRowHasDetail` returns true for it, or it has content in its
   * `expanded:row-<id>` slot. The expander column is only shown while at least one loaded row can be expanded, unless this is set.
   * @internal
   */
  @property({ type: Boolean, attribute: 'always-show-expander-column' })
  public alwaysShowExpanderColumn = false;

  /**
   * The ids of the columns to group the rows by, outermost group first.
   *
   * Each group is a row that can be expanded and collapsed. It shows the grouped value and the number of rows, and
   * the aggregate of each column that sets `aggregate`. Groups are collapsed until they are expanded. Users change this through
   * the column menu of a column that is `groupable`, which dispatches `forge-data-table-grouping`.
   *
   * Grouping is a client feature: it groups the loaded rows, so with `manual` the groups only cover the current page.
   * @internal
   */
  @property({ type: Array })
  public grouping: string[] = [];

  /**
   * Show the grouped columns in a single column labelled "Groups" instead of in their own columns.
   *
   * The grouped columns are removed from the table while the rows are grouped, and each group row shows its label, row count and
   * expand toggle in the "Groups" column, indented by its depth. The column is not shown while nothing is grouped.
   * @internal
   */
  @property({ type: Boolean, attribute: 'single-group-column' })
  public singleGroupColumn = false;

  /**
   * Enable virtualization for rows in the table.
   */
  @property({ type: Boolean })
  public virtualized = false;

  /**
   * Measure the rows of a virtualized table instead of giving every row the same height.
   *
   * A row is as tall as its content (the height of a normal or dense row is the least), so wrapped text and cells of different heights work, and a
   * row that gets taller or shorter later (content loads, the table is resized) moves the rows below it. It also renders the detail rows of expanded rows
   * (`getRowDetail`, or content in the `expanded:row-<id>` slots), which a virtualized table of fixed height rows leaves out. It has no effect unless `virtualized` is on.
   *
   * Rendering is a little more work than with fixed heights, because the rendered rows are observed for size changes.
   * @internal
   */
  @property({ type: Boolean, attribute: 'variable-row-height' })
  public variableRowHeight = false;

  /**
   * Render only the columns in view, to keep a table with many columns fast. It works with or without `virtualized` rows.
   *
   * Every column has a fixed width (its `size`, 150px unless a column sets one or is resized), because the table has to know where the columns it does not
   * render are. The columns pinned to either side, the row selection column, the expander column and the groups column are always rendered, and so is the
   * column that has focus. A cell scrolled out of view is not in the DOM, so `aria-colindex` and `aria-colcount` are set. The table container needs a
   * constrained width to scroll. `exportToCsv()` and `print()` still use every column.
   * @internal
   */
  @property({ type: Boolean, attribute: 'virtualized-columns' })
  public virtualizedColumns = false;

  /**
   * Leave the rows that did not change alone when the table renders again, instead of rendering every row.
   *
   * It speeds up large tables that are not virtualized: selecting a row, expanding it or sorting renders the rows involved and keeps the others. A row is kept
   * while the row itself (its data), its name, its selection and expansion, its position when the table is paginated and the layout of the
   * columns are the same, and every row is rendered again when anything else about the table changes (a property, the columns, a companion element) or
   * `requestUpdate()` is called.
   *
   * It assumes that what a cell shows is a function of its row, so leave it off, or call `requestUpdate()` when it changes, if a cell
   * template or a formatter reads other state. Group rows are always rendered, and so are the rows of a virtualized table.
   */
  @property({ type: Boolean, attribute: 'memoize-rows' })
  public memoizeRows = false;

  /**
   * Show the rows one page at a time.
   *
   * Place a `forge-paginator` in the `paginator` slot to let users change the page and the page size. The table adopts the paginator's `page-size`
   * when it first finds it and starts on the first page, then keeps its `total`, `page-index` and `page-size` in sync with the table. Pages are made from the
   * sorted, filtered and grouped rows, and the page resets to the first when those change. Without a paginator the table shows the first page of
   * 25 rows. Set `manual` and `rowCount` to paginate on a server. Every change of the page dispatches `forge-data-table-pagination`.
   */
  @property({ type: Boolean })
  public paginate = false;

  /**
   * Whether expanded sub rows count toward the page size. When `false`, a page is made of the top level rows and the sub rows of the ones that are expanded
   * follow them, so the page grows when a row is expanded. It has no effect with `manual`, where the app decides what is on the page.
   * @internal
   */
  @property({ type: Boolean, attribute: 'paginate-expanded-rows' })
  public paginateExpandedRows = true;

  /**
   * Whether the table is loading.
   *
   * While busy, the columns stay and the rows are replaced by skeleton placeholders, the table is marked with `aria-busy`, and the empty state is not
   * shown. When it is turned off, the table announces that it has finished loading.
   */
  @property({ type: Boolean })
  public busy = false;

  /**
   * Keep the header row stuck to the top while scrolling through the table.
   */
  @property({ type: Boolean, attribute: 'sticky-header' })
  public stickyHeader = false;

  /**
   * Keep the footer row stuck to the bottom while scrolling through the table.
   */
  @property({ type: Boolean, attribute: 'sticky-footer' })
  public stickyFooter = false;

  /**
   * Returns the accessible name for a given row.
   */
  @property({ attribute: false })
  public getRowName: (row: TData, index: number) => string = (_, index) => `Row ${index + 1}`;

  /**
   * Returns the child rows of a given row, or `undefined` when it has none.
   *
   * The table builds its row hierarchy from the result, which TanStack exposes as each row's `subRows`. A row with sub rows can be expanded.
   * @internal
   */
  @property({ attribute: false })
  public getSubRows: ((row: TData, index: number) => ReadonlyArray<TData> | undefined) | undefined;

  /**
   * Returns whether a given row has a detail row, which also makes the row expandable.
   *
   * A row with content in its `expanded:row-<id>` slot has one regardless.
   * @internal
   */
  @property({ attribute: false })
  public getRowHasDetail: ((row: TData, index: number) => boolean) | undefined;

  /**
   * Returns whether a given row can be expanded although its children are not loaded yet, such as a row whose sub rows or details are fetched when it expands.
   *
   * It adds to what makes a row expandable (sub rows, `getRowHasDetail`, slotted content). Expanding the row dispatches `forge-data-table-expand`, and the
   * app then supplies the children through a new `data` that `getSubRows` reads, or the detail. Expanded rows are kept across a new `data` by their id, so set
   * `getRowId` for them to stay expanded.
   * @internal
   */
  @property({ attribute: false })
  public getRowCanExpand: ((row: TData, index: number) => boolean) | undefined;

  /**
   * Returns whether a row can be pinned to the top or bottom of the table. Rows can be pinned unless it returns `false`, and group rows never can.
   *
   * It decides what `pinRow()` accepts; ids set through `setRowPinning()` are not checked.
   * @internal
   */
  @property({ attribute: false })
  public getRowCanPin: ((row: TData, index: number) => boolean) | undefined;

  /**
   * Keeps a pinned row in the table when the filters or the page would leave it out. When `false`, a pinned row is only shown while it is on the page and passes
   * the filters, like any other row. Set it to `false` through the property.
   *
   * With `manual` a pinned row is shown only while it is in the loaded `data`.
   * @internal
   */
  @property({ type: Boolean, attribute: 'keep-pinned-rows' })
  public keepPinnedRows = true;

  /**
   * Returns the detail element for a given row.
   *
   * When not set, the detail of a row that has one (see `getRowHasDetail`) is the content in its `expanded:row-<id>` slot.
   * @internal
   */
  @property({ attribute: false })
  public getRowDetail: ((row: TData, index: number) => HTMLElement) | undefined;

  /**
   * Converts the selected cells to the text that Ctrl/Cmd+C copies to the clipboard while `cellSelection` is on.
   *
   * Receives the same grids as `getSelectedCellRangesData()` (`[region][row][column]`) and returns the clipboard text. The default writes
   * the cells as CSV, with the rows of each region one after another.
   * @internal
   */
  @property({ attribute: false })
  public getSelectionClipboardValue: (data: unknown[][][]) => string = buildSelectionCsv;

  /**
   * Called after each body cell renders, to modify the cell's DOM in place.
   *
   * Receives the same props as a column `template` plus `element`, the cell's `<td>`, and returns nothing. It runs after every render of the table, so
   * it must be idempotent. It is not called for group rows or the selection, expander and groups columns. A column's own `onCellRender` takes
   * precedence over this one for that column's cells.
   * @internal
   */
  @property({ attribute: false })
  public onCellRender: CellRenderFn<TData> | undefined;

  @state() private _data: TData[] = [];
  @state() private _columns: TanstackColumnDef<DataTableFeatures, TData>[] = [];
  @state() private _tableColumns: TanstackColumnDef<DataTableFeatures, TData>[] = [];
  @state() private _sorting: SortingState = [];
  @state() private _columnFilters: ColumnFiltersState = [];
  @state() private _columnPinning: ColumnPinningState = { start: [], end: [] };
  @state() private _rowSelection: RowSelectionState = {};
  @state() private _rowPinning: RowPinningState = createRowPinningState();
  @state() private _pagination: PaginationState = { ...DEFAULT_PAGINATION };
  @state() private _expanded: ExpandedState = {};
  @state() private _columnSizing: ColumnSizingState = {};
  @state() private _columnResizing: ColumnResizingState = createColumnResizingState();

  #tableController = new TableController<DataTableFeatures, TData>(this);
  #bodyVersion = 0;
  #rowEpoch = 0;
  readonly #pinnedRowOffsets = new PinnedRowOffsets();
  #resizingEnabled = false;
  #featureSet: ReadonlySet<FeatureName> = new Set(BASELINE_FEATURES);
  #features = createDataTableFeatures(this.#featureSet);
  #featuresChanged = false;
  #sizingOnlyUpdate = false;
  #columnOrderCache: { args: readonly unknown[]; value: ColumnOrderState } | null = null;
  #columnVisibilityCache: { args: readonly unknown[]; value: ColumnVisibilityState } | null = null;
  #table: LitTable<DataTableFeatures, TData> | null = null;
  #tableContainerRef = createRef<HTMLElement>();
  #columnReorderController: ColumnReorderController<TData> | null = null;
  readonly #columnReorderAnimator = new ColumnReorderAnimator({
    getRoot: () => this.shadowRoot,
    getScrollElement: () => this.#tableContainerRef.value
  });
  #dataRequest: AbortController | null = null;
  #dataRequestQueued = false;
  #appliedColumnHeaders: Record<string, string> = {};
  #appliedFilterFns: Readonly<Record<string, number>> = {};
  #hasExpandableData = false;
  #expanderColumnVisible = false;
  #appliedGlobalFilter: ResolvedColumnFilter<TData> | undefined;
  readonly #hostSemantics: HostSemantics;
  #labelledByElements: ReadonlyArray<Element> | null = null;
  #describedByElements: ReadonlyArray<Element> | null = null;
  readonly #virtualization = new RowVirtualization<TData>(this, () => this.#tableContainerRef.value);
  readonly #columnVirtualization = new ColumnVirtualization<TData>(
    this,
    () => this.#tableContainerRef.value,
    () => [this.#cellSelection.tabStopColumnId]
  );
  readonly #columnVisibilityController = new ColumnVisibilityController<TData>(this, {
    selectColumnId: SELECT_COLUMN_ID,
    onVisibilityChange: nextState => this.#emitColumnVisibilityChange(nextState)
  });
  readonly #columnRename = new ColumnRenameController<TData>(this, {
    getTable: () => this.#table,
    getSorting: () => this._sorting,
    setSorting: sorting => this.#onSort(sorting)
  });
  readonly #columnFilterFn = new ColumnFilterFnController<TData>(this, {
    refilter: () => this.#onFilter(filters => [...filters])
  });
  readonly #globalFiltering = new GlobalFilter<TData>(this, () => {
    this.#resetPageIndex();
    this.#requestData();
  });
  readonly #cellRender = new CellRenderController<TData>(this);
  readonly #expandedSlots = new ExpandedSlotController(this);
  readonly #cellSlot = new CellSlotController(this);
  readonly #rowClick = new RowClickController<TData>(this);
  readonly #pagination = new PaginationController<TData>(this, {
    getTable: () => this.#table,
    getPagination: () => this._pagination,
    setPagination: pagination => this.#onPagination(pagination)
  });
  readonly #cellSelection = new CellSelectionController<TData>(this, {
    getTable: () => this.#table,
    getScrollElement: () => this.#tableContainerRef.value,
    scrollToRow: rowIndex => this.#virtualization.scrollToRow(rowIndex),
    scrollToColumn: columnId => this.#columnVirtualization.scrollToColumn(columnId)
  });

  constructor() {
    super();
    this.#hostSemantics = new HostSemantics(this, this.attachInternals());
  }

  /**
   * Elements that label the table. Forwarded to the inner `<table>`, because the role is not on the host.
   */
  public override get ariaLabelledByElements(): ReadonlyArray<Element> | null {
    return this.#labelledByElements;
  }

  public override set ariaLabelledByElements(elements: ReadonlyArray<Element> | null) {
    this.#labelledByElements = elements;
    this.requestUpdate();
  }

  /**
   * Elements that describe the table. Forwarded to the inner `<table>`, because the role is not on the host.
   */
  public override get ariaDescribedByElements(): ReadonlyArray<Element> | null {
    return this.#describedByElements;
  }

  public override set ariaDescribedByElements(elements: ReadonlyArray<Element> | null) {
    this.#describedByElements = elements;
    this.requestUpdate();
  }

  // eslint-disable-next-line @tylertech-eslint/require-private-modifier -- Lit's hook for making `updateComplete` wait for more than the update; the rule reads the name as an accessor
  protected override async getUpdateComplete(): Promise<boolean> {
    let complete = await super.getUpdateComplete();
    await whenLoaded();
    while (this.isUpdatePending) {
      complete = await super.getUpdateComplete();
      await whenLoaded();
    }
    return complete;
  }

  public override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener(COLUMN_MENU_ACTION_EVENT, this.#onColumnMenuAction);
    if (this.hasUpdated) {
      this.#requestData();
    }
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener(COLUMN_MENU_ACTION_EVENT, this.#onColumnMenuAction);
    this.#cancelDataRequest();
    this.#pinnedRowOffsets.disconnect();
  }

  #onColumnMenuAction = (evt: CustomEvent<ColumnMenuActionEventDetail>): void => {
    const { action, columnId } = evt.detail;
    const column = this.#table?.getColumn(columnId);
    if (action === 'fit-content' && this.#table && this.shadowRoot && column) {
      fitColumnToContent(this.shadowRoot, this.#table, column);
    }
  };

  public updated(changedProperties: PropertyValues<this>): void {
    this.#columnReorderAnimator.play();
    this.#pinnedRowOffsets.sync(
      this.#tableContainerRef.value,
      (this._rowPinning.top.length > 0 || this._rowPinning.bottom.length > 0) && { header: this.stickyHeader, footer: this.stickyFooter }
    );

    if (changedProperties.get('busy') === true && !this.busy) {
      LiveAnnouncer.instance.announce(BUSY_DONE_ANNOUNCEMENT, 'polite');
    }

    if (changedProperties.has('columns')) {
      this.dispatchEvent(new CustomEvent(COLUMNS_CHANGE_EVENT, { bubbles: true, composed: true }));
    }

    if (changedProperties.has('sortable') || changedProperties.has('multiSort') || changedProperties.has('maxMultiSortColCount')) {
      this.dispatchEvent(new CustomEvent(SORT_CONFIG_CHANGE_EVENT, { bubbles: true, composed: true }));
    }
  }

  public willUpdate(changedProperties: PropertyValues<this>): void {
    this.#hostSemantics.updateStates(changedProperties);
    this.#sizingOnlyUpdate = this.hasUpdated && isSizingOnlyUpdate(changedProperties);
    if (!this.hasUpdated || !isRowStateOnlyUpdate(changedProperties)) {
      this.#rowEpoch++;
    }

    if (changedProperties.has('loadData')) {
      this.#cancelDataRequest();
      this.#requestData();
    }

    if (changedProperties.has('data')) {
      this._data = [...(this.data ?? [])];
    } else if ((changedProperties.has('getSubRows') || changedProperties.has('getRowId')) && this.hasUpdated) {
      this._data = [...this._data];
    }

    if (this.hasUpdated && changedProperties.has('columnOrder') && !changedProperties.has('columns') && !changedProperties.has('reorderable')) {
      this.#columnReorderAnimator.snapshot();
    }

    if (changedProperties.has('columns')) {
      this.#handleColumnsChange();
    }

    if (changedProperties.has('cellSelection') && !this.cellSelection) {
      this.#cellSelection.reset();
    }

    if (changedProperties.has('filter')) {
      this.#globalFiltering.setFilters(this.filter);
    }

    this.#syncFeatures(changedProperties);
    this.#checkRecreateTableController(changedProperties);

    if (changedProperties.has('reorderable') || changedProperties.has('rowSelection') || changedProperties.has('columns')) {
      this.#setReorderable();
    }

    const expanderColumnChanged = this.#syncExpanderColumn(changedProperties);

    if (changedProperties.has('columns') || changedProperties.has('rowSelection') || changedProperties.has('singleGroupColumn') || expanderColumnChanged) {
      this.#updateColumnPinning();
    }

    if (
      changedProperties.has('columns') ||
      changedProperties.has('rowSelection') ||
      changedProperties.has('singleGroupColumn') ||
      expanderColumnChanged ||
      this.#columnRename.headers !== this.#appliedColumnHeaders ||
      this.#columnFilterFn.selection !== this.#appliedFilterFns
    ) {
      this.#updateRenderColumns();
    }

    if (changedProperties.has('virtualized') || changedProperties.has('_data' as never)) {
      this.#virtualization.sync(this._data.length);
    }

    if (changedProperties.has('virtualizedColumns')) {
      this.#columnVirtualization.sync();
    }
  }

  public render(): TemplateResult {
    const table = this.#tableController.table({
      features: this.#features,
      defaultColumn: DEFAULT_COLUMN,
      columns: this._tableColumns,
      data: this._data,
      getSubRows: this.getSubRows,
      getRowId: this.getRowId,
      columnResizeMode: 'onChange',
      enableColumnResizing: this.#resizingEnabled,
      onColumnSizingChange: updaterOrValue => this.#onColumnSizingChange(updaterOrValue),
      onColumnResizingChange: updaterOrValue => this.#onColumnResizingChange(updaterOrValue),
      enableSorting: this.sortable,
      enableMultiSort: this.sortable && this.multiSort,
      maxMultiSortColCount: this.maxMultiSortColCount,
      enableMultiRemove: this.multiSortRemove,
      enableSortingRemoval: this.multiSortRemove,
      ...(this.sortDescFirst !== undefined && { sortDescFirst: this.sortDescFirst }),
      isMultiSortEvent: evt => isMultiSortEvent(this.multiSortKey, evt),
      manualSorting: this.#isManual,
      onSortingChange: updaterOrValue => this.#onSort(updaterOrValue),
      enableColumnFilters: this.filterable,
      filterFromLeafRows: this.filterFromLeafRows,
      ...(this.maxLeafRowFilterDepth !== undefined && { maxLeafRowFilterDepth: this.maxLeafRowFilterDepth }),
      manualFiltering: this.#isManual,
      onColumnFiltersChange: updaterOrValue => this.#onFilter(updaterOrValue),
      meta: {
        facetSource: this.facetSource,
        aggregates: this.aggregates,
        serverRows: this.#isManual,
        hideable: this.hideable,
        pinnable: this.pinnable,
        groupable: this.groupable,
        renamable: this.renamable,
        resizable: this.resizable,
        virtualized: this.virtualized,
        virtualizedColumns: this.virtualizedColumns
      },
      manualAggregation: this.#isManual,
      globalFilterFn: this.#globalFiltering.activeFilter?.filterFn ?? 'auto',
      onGlobalFilterChange: updaterOrValue => this.#globalFiltering.set(updaterOrValue),
      enableRowSelection: this.rowSelection !== 'off',
      enableMultiRowSelection: this.rowSelection === 'multiple',
      enableSubRowSelection: this.subRowSelection,
      enableRowPinning: row => canPinRow(this, row),
      keepPinnedRows: this.keepPinnedRows,
      onRowPinningChange: updaterOrValue => this.#onRowPinningChange(updaterOrValue),
      onRowSelectionChange: updaterOrValue => this.#onRowSelect(updaterOrValue),
      manualPagination: !this.paginate || this.#isManual,
      paginateExpandedRows: this.paginateExpandedRows,
      rowCount: this.rowCount,
      autoResetExpanded: this.#isManual ? false : undefined,
      onPaginationChange: updaterOrValue => this.#onPagination(updaterOrValue),
      enableCellSelection: this.cellSelection && (cell => this.#cellSelection.canSelect(cell)),
      enableCellSpanning: this.enableCellSpanning,
      onCellSelectionChange: updaterOrValue => this.#cellSelection.onSelectionChange(updaterOrValue),
      onColumnVisibilityChange: updaterOrValue => this.#onColumnVisibilityChange(updaterOrValue),
      onColumnOrderChange: updaterOrValue => this.#onColumnOrderChange(updaterOrValue),
      onColumnPinningChange: updaterOrValue => this.#onColumnPinningChange(updaterOrValue),
      groupedColumnMode: this.singleGroupColumn ? 'remove' : false,
      onGroupingChange: updaterOrValue => this.#onGroupingChange(updaterOrValue),
      getRowCanExpand: row => canExpandRow(this, row),
      onExpandedChange: updaterOrValue => this.#onExpandedChange(updaterOrValue),
      state: {
        sorting: this._sorting,
        columnFilters: this._columnFilters,
        globalFilter: this.#globalFiltering.value,
        columnVisibility: this.#getColumnVisibility(),
        columnOrder: this.#getColumnOrder(),
        columnSizing: this._columnSizing,
        columnResizing: this._columnResizing,
        columnPinning: this._columnPinning,
        grouping: this.grouping,
        rowSelection: this._rowSelection,
        rowPinning: this._rowPinning,
        pagination: this._pagination,
        expanded: this._expanded,
        cellSelection: this.#cellSelection.state
      }
    });
    this.#table = table;
    this.#cellSelection.updateTabStop(table);
    const rowIndexing = getRowIndexing(this, table);
    const columnWindow = this.#columnVirtualization.getWindow(table);

    if (!this.#sizingOnlyUpdate || hasPinnedColumns(table) || this.virtualized || this.virtualizedColumns) {
      this.#bodyVersion++;
    }

    return html`
      <div class="table-container" ${ref(this.#tableContainerRef)}>
        <table
          class=${classMap({
            'allow-row-click': this.allowRowClick,
            bordered: this.bordered,
            'cell-selection': this.cellSelection,
            dense: this.dense,
            filterable: this.filterable,
            hover: this.hover,
            'has-pinned-columns': hasPinnedColumns(table),
            resizable: this.#resizingEnabled,
            'row-selection': this.rowSelection !== 'off',
            'sticky-footer': this.stickyFooter,
            'sticky-header': this.stickyHeader,
            striped: this.striped,
            'virtualized-columns': this.virtualizedColumns,
            virtualized: this.virtualized
          })}
          role=${ifDefined(this.cellSelection ? 'grid' : undefined)}
          aria-multiselectable=${ifDefined(this.cellSelection ? 'true' : undefined)}
          aria-busy=${ifDefined(this.busy ? 'true' : undefined)}
          aria-rowcount=${ifDefined(rowIndexing && getAriaRowCount(rowIndexing))}
          aria-colcount=${ifDefined(columnWindow?.ids.length)}
          .ariaLabelledByElements=${this.#labelledByElements}
          .ariaDescribedByElements=${this.#describedByElements}
          style=${styleMap(getColumnSizeStyles(table))}>
          ${renderColumnGroup(table, this.virtualized || this.virtualizedColumns)}
          <thead>
            ${renderTableHeader({
              host: this,
              table,
              sorting: this._sorting,
              rename: this.#columnRename,
              filterFn: this.#columnFilterFn,
              reorder: this.#columnReorderController,
              rowIndexing,
              columnWindow
            })}
          </thead>
          ${guard([this.#bodyVersion], () =>
            renderBody({
              host: this,
              table,
              filtered: this._columnFilters.length > 0 || this.#globalFiltering.active,
              cellSelection: this.#cellSelection,
              cellRender: this.#cellRender,
              cellSlot: this.#cellSlot,
              rowClick: this.#rowClick,
              columnLayouts: getColumnLayouts(table),
              rowMemo: this.memoizeRows ? { epoch: this.#rowEpoch } : undefined,
              virtualization: this.#virtualization,
              pagination: this.#pagination,
              rowIndexing,
              columnWindow,
              cellSpans: createCellSpanResolver(this, table)
            })
          )}
          ${renderTableFooter(table, rowIndexing, columnWindow)}
        </table>
      </div>
      ${renderPaginator(this, this.#pagination)}
    `;
  }

  #getColumnVisibility(): ColumnVisibilityState {
    return memoizeLast(
      this.#columnVisibilityCache,
      cache => (this.#columnVisibilityCache = cache),
      [this.columnVisibility, this.singleGroupColumn, this.grouping.length > 0],
      () => (this.singleGroupColumn ? { ...this.columnVisibility, [GROUPS_COLUMN_ID]: this.grouping.length > 0 } : this.columnVisibility)
    );
  }

  #getColumnOrder(): ColumnOrderState {
    return memoizeLast(
      this.#columnOrderCache,
      cache => (this.#columnOrderCache = cache),
      [this.columnOrder, this.grouping, this.rowSelection !== 'off', this.singleGroupColumn, this.#expanderColumnVisible],
      () => getGroupedColumnOrder(this.columnOrder, this.grouping, this.rowSelection !== 'off', this.singleGroupColumn, this.#expanderColumnVisible)
    );
  }

  #handleColumnsChange(): void {
    this._columns = mapColumns<TData>(this.columns);
    this._columnSizing = {};
    this._columnResizing = createColumnResizingState();

    getAllLeafColumns(this.columns).forEach(({ column, indexPath }) => {
      if (!column.useTemplateSlot) {
        const columnId = resolveColumnId(column, indexPath);
        this.querySelectorAll(`:scope > [data-custom-cell][slot^="col-${CSS.escape(columnId)}:"]`).forEach(el => el.remove());
      }
    });

    const derivedVisibility = this.#columnVisibilityController.deriveVisibilityState();
    if (derivedVisibility) {
      this.#columnVisibilityController.setVisibilityState(derivedVisibility, { notifyHost: false });
    }

    this.#columnRename.reset();
    this.#columnFilterFn.reset();
  }

  #syncFeatures(changedProperties: PropertyValues<this>): void {
    this.#resizingEnabled = isResizingEnabled(this.resizable, this.columns);
    const required = getRegisteredFeatures(
      getRequiredFeatures({
        columns: this.columns,
        sortable: this.sortable,
        filterable: this.filterable,
        resizable: this.resizable,
        hideable: this.hideable,
        pinnable: this.pinnable,
        groupable: this.groupable,
        reorderable: this.reorderable,
        cellSelection: this.cellSelection,
        paginate: this.paginate,
        singleGroupColumn: this.singleGroupColumn,
        alwaysShowExpanderColumn: this.alwaysShowExpanderColumn,
        rowSelection: this.rowSelection,
        grouping: this.grouping,
        columnVisibility: this.columnVisibility,
        columnOrder: this.columnOrder,
        columnFilters: this._columnFilters,
        hasGlobalFilter: this.#globalFiltering.active,
        hasGlobalFilterFns: !!this.filter,
        hasFacetSource: !!this.facetSource,
        hasAggregates: !!this.aggregates,
        hasExpandableRowCallbacks: !!(this.getSubRows || this.getRowHasDetail || this.getRowCanExpand),
        hasSlottedRowContent: this.#expandedSlots.hasContent,
        rowPinning: this._rowPinning,
        hasRowCanPin: !!this.getRowCanPin,
        virtualized: this.virtualized,
        virtualizedColumns: this.virtualizedColumns,
        requested: getRequestedFeatures(this)
      })
    );
    const next = changedProperties.has('columns') && this.hasUpdated ? required : mergeFeatureSets(this.#featureSet, required);
    if (!isSameFeatureSet(next, this.#featureSet)) {
      this.#featureSet = next;
      this.#features = createDataTableFeatures(next);
      this.#featuresChanged = true;
    }
  }

  #checkRecreateTableController(changedProperties: PropertyValues<this>): boolean {
    const needsRecreation =
      changedProperties.has('columns') ||
      changedProperties.has('sortable') ||
      changedProperties.has('manual') ||
      changedProperties.has('multiSort') ||
      changedProperties.has('maxMultiSortColCount') ||
      changedProperties.has('multiSortRemove') ||
      changedProperties.has('multiSortKey') ||
      changedProperties.has('filterable') ||
      changedProperties.has('filterFromLeafRows') ||
      changedProperties.has('maxLeafRowFilterDepth') ||
      changedProperties.has('keepPinnedRows') ||
      changedProperties.has('loadData') ||
      changedProperties.has('rowSelection') ||
      changedProperties.has('cellSelection') ||
      changedProperties.has('enableCellSelection') ||
      changedProperties.has('singleGroupColumn') ||
      changedProperties.has('paginate') ||
      this.#featuresChanged ||
      this.#globalFiltering.activeFilter !== this.#appliedGlobalFilter;

    if (needsRecreation) {
      this.#featuresChanged = false;
      this.#appliedGlobalFilter = this.#globalFiltering.activeFilter;
      this.removeController(this.#tableController);
      this.#tableController = new TableController<DataTableFeatures, TData>(this);

      if (changedProperties.has('rowSelection')) {
        const oldValue = changedProperties.get('rowSelection');
        if (oldValue === 'multiple' && this.rowSelection === 'single') {
          const selectedKeys = Object.keys(this._rowSelection).filter(key => this._rowSelection[key]);
          if (selectedKeys.length > 1) {
            this._rowSelection = { [selectedKeys[0]]: true };
          }
        }
      }
    }

    return needsRecreation;
  }

  #syncExpanderColumn(changedProperties: PropertyValues<this>): boolean {
    if (
      changedProperties.has('_data' as never) ||
      changedProperties.has('getSubRows') ||
      changedProperties.has('getRowHasDetail') ||
      changedProperties.has('getRowCanExpand')
    ) {
      this.#hasExpandableData = hasExpandableData(this, this._data);
    }
    const visible = this.alwaysShowExpanderColumn || this.#hasExpandableData || this.#expandedSlots.hasContent;
    const changed = visible !== this.#expanderColumnVisible;
    this.#expanderColumnVisible = visible;
    return changed;
  }

  #updateColumnPinning(): void {
    this._columnPinning = getColumnPinningState(this.columns, this.rowSelection !== 'off', this.singleGroupColumn, this.#expanderColumnVisible);
  }

  #updateRenderColumns(): void {
    this.#appliedColumnHeaders = this.#columnRename.headers;
    this.#appliedFilterFns = this.#columnFilterFn.selection;
    const renamed = this.#columnFilterFn.apply(applyColumnHeaders(this._columns, this.#appliedColumnHeaders));
    const grouped = this.singleGroupColumn ? prependGroupsColumn(renamed) : renamed;
    const columns = this.#expanderColumnVisible ? prependExpanderColumn(grouped) : grouped;
    this._tableColumns = this.rowSelection === 'off' ? columns : prependSelectColumn(columns, this.rowSelection);
  }

  #setReorderable(): void {
    if (!this.reorderable) {
      if (this.#columnReorderController) {
        this.removeController(this.#columnReorderController);
        this.#columnReorderController = null;
      }
      this.columnOrder = [];
      return;
    }

    if (!this.#columnReorderController) {
      this.#columnReorderController = new ColumnReorderController(this, {
        selectColumnId: SELECT_COLUMN_ID,
        onColumnOrderChange: updaterOrValue => this.#onColumnOrderChange(updaterOrValue)
      });
      this.addController(this.#columnReorderController);
    }

    this.columnOrder = getAllColumnIds(this.columns);

    if (this.rowSelection !== 'off') {
      const orderToUpdate = [...this.columnOrder];
      this.#columnReorderController.ensureSelectColumnOrder(orderToUpdate);
      this.columnOrder = orderToUpdate;
    }
  }

  #onSort(updaterOrValue: Updater<SortingState>): void {
    this._sorting = typeof updaterOrValue === 'function' ? updaterOrValue(this._sorting) : updaterOrValue;
    this.dispatchEvent(new CustomEvent(SORT_EVENT, { detail: this._sorting, bubbles: true, composed: true }));
    this.#resetPageIndex();
    this.#requestData();
  }

  #onGroupingChange(updaterOrValue: Updater<GroupingState>): void {
    this.grouping = typeof updaterOrValue === 'function' ? updaterOrValue(this.grouping) : updaterOrValue;
    this.dispatchEvent(new CustomEvent('forge-data-table-grouping', { detail: this.grouping, bubbles: true, composed: true }));
  }

  #onFilter(updaterOrValue: Updater<ColumnFiltersState>): void {
    this._columnFilters = typeof updaterOrValue === 'function' ? updaterOrValue(this._columnFilters) : updaterOrValue;
    if (this.#isManual) {
      this.dispatchEvent(new CustomEvent('forge-data-table-filter', { detail: this._columnFilters, bubbles: true, composed: true }));
    }
    this.#resetPageIndex();
    this.#requestData();
  }

  #onPagination(updaterOrValue: Updater<PaginationState>): void {
    const next = typeof updaterOrValue === 'function' ? updaterOrValue(this._pagination) : updaterOrValue;
    if (next.pageIndex === this._pagination.pageIndex && next.pageSize === this._pagination.pageSize) {
      return;
    }
    this._pagination = next;
    this.dispatchEvent(new CustomEvent(PAGINATION_EVENT, { detail: this._pagination, bubbles: true, composed: true }));
    this.#requestData();
  }

  get #isManual(): boolean {
    return this.manual || !!this.loadData;
  }

  #cancelDataRequest(): void {
    if (this.#dataRequest) {
      this.#dataRequest.abort();
      this.#dataRequest = null;
      this.busy = false;
    }
  }

  /**
   * Asks `loadData` for the rows in a microtask, so the changes of one task (a sort and the return to the first page, or the page size the paginator is adopted
   * with) make one call.
   */
  #requestData(): void {
    if (!this.loadData || this.#dataRequestQueued) {
      return;
    }
    this.#dataRequestQueued = true;
    queueMicrotask(() => {
      this.#dataRequestQueued = false;
      void this.#loadData();
    });
  }

  async #loadData(): Promise<void> {
    const { loadData } = this;
    if (!loadData || !this.isConnected) {
      return;
    }

    this.#dataRequest?.abort();
    const request = new AbortController();
    this.#dataRequest = request;
    this.busy = true;

    let result: LoadDataResult<TData>;
    try {
      result = await loadData({
        sorting: this._sorting,
        columnFilters: this._columnFilters,
        globalFilter: this.#globalFiltering.value ?? '',
        pagination: this._pagination,
        signal: request.signal
      });
    } catch (error) {
      if (!request.signal.aborted) {
        this.#dataRequest = null;
        this.busy = false;
        this.dispatchEvent(new CustomEvent(LOAD_ERROR_EVENT, { detail: error, bubbles: true, composed: true }));
      }
      return;
    }

    if (request.signal.aborted) {
      return;
    }
    this.#dataRequest = null;
    this.#applyLoadResult(result);
    this.busy = false;
  }

  #applyLoadResult(result: LoadDataResult<TData>): void {
    this.data = result.data;
    if ('rowCount' in result) {
      this.rowCount = result.rowCount;
    }
    if ('aggregates' in result) {
      this.aggregates = result.aggregates;
    }
    if ('facetSource' in result) {
      this.facetSource = result.facetSource;
    }
  }

  /**
   * TanStack only returns to the first page by itself when it paginates, so a manual table does it when what the rows are made from changes.
   */
  #resetPageIndex(): void {
    if (this.paginate && this.#isManual) {
      this.#onPagination(pagination => ({ ...pagination, pageIndex: 0 }));
    }
  }

  #onExpandedChange(updaterOrValue: Updater<ExpandedState>): void {
    const next = typeof updaterOrValue === 'function' ? updaterOrValue(this._expanded) : updaterOrValue;
    if (isSameExpandedState(this._expanded, next)) {
      return;
    }
    this._expanded = next;
    this.dispatchEvent(new CustomEvent(EXPAND_EVENT, { detail: this._expanded, bubbles: true, composed: true }));
  }

  #onRowPinningChange(updaterOrValue: Updater<RowPinningState>): void {
    const next = normalizeRowPinning(typeof updaterOrValue === 'function' ? updaterOrValue(this._rowPinning) : updaterOrValue);
    if (isSameRowPinning(this._rowPinning, next)) {
      return;
    }
    this._rowPinning = next;
    this.dispatchEvent(new CustomEvent(ROW_PINNING_EVENT, { detail: this._rowPinning, bubbles: true, composed: true }));
  }

  #onRowSelect(updaterOrValue: Updater<RowSelectionState>): void {
    this._rowSelection = typeof updaterOrValue === 'function' ? updaterOrValue(this._rowSelection) : updaterOrValue;
    this.dispatchEvent(new CustomEvent('forge-data-table-row-select', { detail: this._rowSelection, bubbles: true, composed: true }));
  }

  #onColumnVisibilityChange(updaterOrValue: Updater<ColumnVisibilityState>): void {
    const nextState = typeof updaterOrValue === 'function' ? updaterOrValue(this.columnVisibility) : updaterOrValue;
    this.#columnVisibilityController.setVisibilityState(nextState);
  }

  #onColumnSizingChange(updaterOrValue: Updater<ColumnSizingState>): void {
    this._columnSizing = typeof updaterOrValue === 'function' ? updaterOrValue(this._columnSizing) : updaterOrValue;
  }

  #onColumnResizingChange(updaterOrValue: Updater<ColumnResizingState>): void {
    this._columnResizing = typeof updaterOrValue === 'function' ? updaterOrValue(this._columnResizing) : updaterOrValue;
  }

  #onColumnPinningChange(updaterOrValue: Updater<ColumnPinningState>): void {
    const nextState = typeof updaterOrValue === 'function' ? updaterOrValue(this._columnPinning) : updaterOrValue;
    this._columnPinning = pinSelectColumn(nextState, this.rowSelection !== 'off', this.singleGroupColumn, this.#expanderColumnVisible);
  }

  #emitColumnVisibilityChange(nextState: ColumnVisibilityState): void {
    this.dispatchEvent(new CustomEvent('forge-data-table-column-visibility', { detail: nextState, bubbles: true, composed: true }));
  }

  #onColumnOrderChange(updaterOrValue: Updater<ColumnOrderState>): void {
    this.columnOrder = typeof updaterOrValue === 'function' ? updaterOrValue(this.columnOrder) : updaterOrValue;
    this.dispatchEvent(new CustomEvent('forge-data-table-column-order', { detail: this.columnOrder, bubbles: true, composed: true }));
  }

  /**
   * Hides a column by ID.
   * @param {string} columnId - The ID of the column to hide.
   */
  public hideColumn(columnId: string): void {
    this.#columnVisibilityController.hideColumn(columnId);
  }

  /**
   * Shows a previously hidden column by ID.
   * @param {string} columnId - The ID of the column to show.
   */
  public showColumn(columnId: string): void {
    this.#columnVisibilityController.showColumn(columnId);
  }

  /**
   * Sets the order of the columns, by ID. Emits `forge-data-table-column-order`.
   *
   * Works whether or not `reorderable` is on. Setting `columns` resets the order.
   * @param {string[]} columnOrder - The IDs of the columns, in display order.
   * @internal
   */
  public setColumnOrder(columnOrder: ColumnOrderState): void {
    this.#onColumnOrderChange(columnOrder);
  }

  /**
   * The columns the table is sorted by, in order of priority.
   */
  public get sorting(): SortingState {
    return this._sorting;
  }

  /**
   * The ids of the rows pinned to the top and to the bottom of the table, in the order they were pinned.
   * @internal
   */
  public get rowPinning(): RowPinningState {
    return this._rowPinning;
  }

  /**
   * Pins a row to the top or bottom of the table, or moves it from one to the other. A pinned row stays in view while the other rows scroll, and shows
   * in the order it was pinned, whatever the sorting. Emits `forge-data-table-row-pinning`.
   *
   * Does nothing when the row does not exist (once the table has rendered), is a group row, or `getRowCanPin` returns `false` for it. Pinned rows are kept
   * by id (see `getRowId`: without it the id is the row's index in `data`).
   * @param {string} rowId - The id of the row.
   * @param {RowPinPosition} position - Where to pin the row.
   * @internal
   */
  public pinRow(rowId: string, position: RowPinPosition): void {
    if (this.#table) {
      const row = this.getRow(rowId);
      if (!row || !canPinRow(this, row)) {
        return;
      }
    }
    this.#onRowPinningChange(current => pinRowInState(current, rowId, position));
  }

  /**
   * Unpins a row, which returns to its place among the other rows. Emits `forge-data-table-row-pinning` when it was pinned.
   * @param {string} rowId - The id of the row.
   * @internal
   */
  public unpinRow(rowId: string): void {
    this.#onRowPinningChange(current => unpinRowInState(current, rowId));
  }

  /**
   * Sets the pinned rows, by row id. Emits `forge-data-table-row-pinning` when it changes. Ids are not validated: an id that matches no row is kept and
   * shows once a row with that id is loaded. An id in both lists is pinned to the top.
   * @param {RowPinningState} rowPinning - The ids of the rows to pin to the `top` and to the `bottom`.
   * @internal
   */
  public setRowPinning(rowPinning: RowPinningState): void {
    this.#onRowPinningChange(rowPinning);
  }

  /**
   * The rows that are expanded, by row id (see `getRowId`), or `true` when every row is. Group rows are included.
   * @internal
   */
  public get expanded(): ExpandedState {
    return this._expanded;
  }

  /**
   * The column filters, in the order they were applied (see `manual`).
   */
  public get columnFilters(): ColumnFiltersState {
    return this._columnFilters;
  }

  /**
   * The page the table is on and the number of rows in a page.
   */
  public get pagination(): PaginationState {
    return this._pagination;
  }

  /**
   * Sets the columns the table is sorted by, in order of priority. Emits `forge-data-table-sort`.
   *
   * Unlike the column headers and the column menu, it does not check `maxMultiSortColCount` or whether the columns can be sorted.
   * @param {SortingState} sorting - The sort of each column, by ID, with `desc` for a descending sort.
   */
  public setSorting(sorting: SortingState): void {
    this.#onSort(sorting);
  }

  /**
   * Toggles the visibility of a column by ID.
   * @param {string} columnId - The ID of the column to toggle.
   */
  public toggleColumnVisibility(columnId: string): void {
    this.#columnVisibilityController.toggleColumnVisibility(columnId);
  }

  /**
   * Selects a rectangle of cells, given by its two corners as row and column ids.
   *
   * By default the range replaces the current selection. Pass `{ mode: 'include' }` to add it alongside the existing ranges, or
   * `{ mode: 'exclude' }` to subtract it from them. Emits `forge-data-table-cell-select`.
   *
   * Does nothing unless `cellSelection` is on and the table has rendered. Ids are not validated, and the selection is cleared when the
   * rows change, so call this after the rows have loaded.
   * @param {CellSelectionRange} range - The corners of the range: `anchorRowId`, `anchorColumnId`, `focusRowId` and `focusColumnId`.
   * @param {SelectCellRangeOptions} options - How the range combines with the current selection.
   * @internal
   */
  public selectCellRange(range: CellSelectionRange, options?: SelectCellRangeOptions): void {
    if (!this.#table || !this.cellSelection) {
      return;
    }
    this.#table.selectCellRange(range, options);
  }

  /**
   * Returns the values of the selected cells, one entry per selected region.
   *
   * Each region is a row-major grid indexed as `[regionIndex][rowIndex][columnIndex]`, in the order the rows and columns are currently
   * displayed (so it follows sorting, filtering, column order and pinning). Values are the cells' accessor values, so a column with
   * a `format` yields its formatted text. Overlapping ranges are merged into disjoint regions and excluded cells are left out.
   *
   * Reflects the latest selection even when called straight after it changes, such as from a `forge-data-table-cell-select` listener.
   * Returns an empty array when nothing is selected, `cellSelection` is off or the table has not rendered.
   * @internal
   */
  public getSelectedCellRangesData(): unknown[][][] {
    // The table only sees the new selection after a render, so finish a pending one first
    if (this.hasUpdated && this.isUpdatePending) {
      void this.performUpdate();
    }
    return this.#featureSet.has('cellSelection') ? (this.#table?.getSelectedCellRangesData() ?? []) : [];
  }

  /**
   * Downloads the table's data as a CSV file.
   *
   * The file contains the visible columns and the rows as currently displayed, so it reflects the column order, hidden columns,
   * column renames, sorting and filtering. It only covers the loaded rows, so with `manual` it holds just the rows the app
   * has supplied, such as the current page.
   * @param {string} filename - The name of the downloaded file.
   */
  public exportToCsv(filename = DEFAULT_CSV_FILENAME): void {
    if (!this.#table) {
      return;
    }
    downloadCsv(buildCsv(this.#table), filename);
  }

  /**
   * Opens the browser's print dialog for the table's data.
   *
   * The printout contains the visible columns and every row as currently displayed (not only the rows scrolled into view), so it reflects
   * the column order, hidden columns, column renames, sorting and filtering. It only covers the loaded rows, so with `manual`
   * it holds just the rows the app has supplied, such as the current page.
   * @param {string} title - An optional heading printed above the table, also used as the document title.
   * @internal
   */
  public print(title = ''): void {
    if (!this.#table) {
      return;
    }
    printDocument(buildPrintDocument(this.#table, title));
  }

  /**
   * The facets of a column: the rows that the filters leave, apart from the facet values chosen for the column (its own filter function applies), and
   * its unique values (what its `getUniqueValues` returns) with their counts. They are TanStack's faceted row model and unique values, or what
   * `facetSource` supplies. Works for any column, whether or not it has a `facet` (which only shows them in the filter menu).
   *
   * Returns `undefined` before the first render, for a column that does not exist, and while the table has nothing that filters (it is not `filterable`, has no `filter`, `facetSource`
   * or global filter text, and no column sets `filter`, `facet` or `getUniqueValues`), because the table then has no faceting.
   * @param {string} columnId - The id of the column.
   * @internal
   */
  public getColumnFacets(columnId: string): ColumnFacets<TData> | undefined {
    if (!this.#featureSet.has('filtering')) {
      return undefined;
    }
    const column = this.#table?.getColumn(columnId);
    return column && getColumnFacets(column);
  }

  /**
   * The facets across every column that takes part in global filtering, with the column filters applied and the global filter left out.
   *
   * Returns `undefined` before the first render and while the table has nothing that filters (see `getColumnFacets()`).
   * @internal
   */
  public getGlobalFacets(): ColumnFacets<TData> | undefined {
    return this.#table && this.#featureSet.has('filtering') ? getGlobalFacets(this.#table) : undefined;
  }

  /**
   * Every column of the table, including column groups, as TanStack's `Column`s. Nested columns are under their group's `columns`.
   *
   * It is the table's own list, so it also has the columns the table adds: the row selection, expander and groups columns (`SELECT_COLUMN_ID`, ...). Columns that
   * are hidden are included. Like the other column, row and header getters, it reflects the latest render, so `await element.updateComplete` after changing the
   * table, and it is empty before the first render.
   */
  public getAllColumns(): DataTableColumn<TData>[] {
    return this.#table?.getAllColumns() ?? [];
  }

  /**
   * Every column of the table, groups and the columns inside them as one flat list, with hidden columns included. See `getAllColumns()`.
   */
  public getAllFlatColumns(): DataTableColumn<TData>[] {
    return this.#table?.getAllFlatColumns() ?? [];
  }

  /**
   * Every column that is not a group, in definition order, with hidden columns included. See `getAllColumns()`.
   */
  public getAllLeafColumns(): DataTableColumn<TData>[] {
    return this.#table?.getAllLeafColumns() ?? [];
  }

  /**
   * The columns that are shown, without groups, in the order they are displayed: the ones pinned to the start, the others, then the ones pinned to the end.
   * Hidden columns are left out, and so are the columns that grouping removes with `singleGroupColumn`. See `getAllColumns()`.
   */
  public getVisibleLeafColumns(): DataTableColumn<TData>[] {
    return this.#table ? getDisplayedLeafColumns(this.#table) : [];
  }

  /**
   * A column by its id (see `ColumnDef.id`), including column groups and hidden columns, or `undefined` for an id that does not exist or before the first render.
   * @param {string} columnId - The id of the column.
   */
  public getColumn(columnId: string): DataTableColumn<TData> | undefined {
    return this.#table?.getColumn(columnId);
  }

  /**
   * The rows the table displays, after sorting, filtering, grouping, expanding and pagination (TanStack's row model). Group rows are included, and so are the
   * rows of expanded rows and groups, as the table shows them. Its `rows` are the top level rows, `flatRows` has every row and `rowsById` finds one.
   *
   * Each row is TanStack's `Row`, not the original row, which is its `original`. Group rows have no meaningful `original` (see `getRow()`).
   * Returns `undefined` before the first render. Reflects the latest render: see `getAllColumns()`.
   */
  public getRowModel(): DataTableRowModel<TData> | undefined {
    return this.#table?.getRowModel();
  }

  /**
   * Every row of `data`, before any sorting, filtering, grouping or pagination (TanStack's core row model). Sub rows from `getSubRows` are in `flatRows`
   * and `rowsById`. It is the same whatever the table is showing, so it is where to look for a row that is filtered out or on another page.
   *
   * Returns `undefined` before the first render. Reflects the latest render: see `getAllColumns()`.
   */
  public getCoreRowModel(): DataTableRowModel<TData> | undefined {
    return this.#table?.getCoreRowModel();
  }

  /**
   * A row by its id (see `getRowId`: without it the id is the row's index in `data`). It looks at the displayed rows first, then at every row of `data`,
   * so a row that is filtered out or on another page is found too. Returns `undefined` for an id that does not exist, which TanStack's own `getRow` throws for.
   * @param {string} rowId - The id of the row.
   */
  public getRow(rowId: string): DataTableRow<TData> | undefined {
    const table = this.#table;
    return table ? (table.getRowModel().rowsById[rowId] ?? table.getCoreRowModel().rowsById[rowId]) : undefined;
  }

  /**
   * The header rows of the table, one `HeaderGroup` per level of column groups, with the headers of the visible columns in display order. A table without column groups
   * has one. It is what the table renders in its `thead`, so it follows column visibility, order and pinning. Empty before the first render.
   * Reflects the latest render: see `getAllColumns()`.
   */
  public getHeaderGroups(): DataTableHeaderGroup<TData>[] {
    return this.#table?.getHeaderGroups() ?? [];
  }

  /**
   * The footer rows of the table, in the same shape as `getHeaderGroups()` but in the reverse order, so the first group is the one at the bottom of the
   * header. Empty before the first render.
   */
  public getFooterGroups(): DataTableHeaderGroup<TData>[] {
    return this.#table?.getFooterGroups() ?? [];
  }

  /**
   * Every header of every header group as one flat list, including the headers of column groups and placeholders. Empty before the first render.
   */
  public getFlatHeaders(): DataTableHeader<TData>[] {
    return this.#table?.getFlatHeaders() ?? [];
  }

  /**
   * TanStack's leaf headers of the header tree. Without column groups that is the header of each visible column in display order. With column groups it also has the
   * placeholder headers and the headers of the groups, so filter on `header.column.columns.length === 0` and `!header.isPlaceholder` for the leaf columns. Empty before the first render.
   */
  public getLeafHeaders(): DataTableHeader<TData>[] {
    return this.#table?.getLeafHeaders() ?? [];
  }

  /**
   * Asks `loadData` for the rows again with the current sorting, filters and page, such as after the data changed on the server. Does nothing without `loadData`.
   */
  public reload(): void {
    this.#requestData();
  }

  /**
   * The index, in `filter`, of the function the global filter matches with. `0` when `filter` has no functions.
   * @internal
   */
  public get globalFilterFnIndex(): number {
    return this.#globalFiltering.activeIndex;
  }

  /**
   * Chooses which of the functions in `filter` the global filter matches with, and filters the rows again with it. Does nothing when `filter` has
   * no function at `index`. Emits `forge-data-table-global-filter-fn-change`.
   * @param {number} index - The position of the function in `filter`.
   * @internal
   */
  public setGlobalFilterFn(index: number): void {
    this.#globalFiltering.select(index);
  }

  /**
   * Filters the table's rows by text matched against the text and number columns (case-insensitively, unless `filter` sets another function). A row is kept
   * when any of those columns matches, and the filter combines with the column filters.
   *
   * Pass an empty string to remove the filter. Works whether or not `filterable` is on, and before the table has rendered. Emits
   * `forge-data-table-global-filter` when the text changes. With `manual` the rows are not filtered; use the event to filter them.
   * @param {string} value - The text to filter by.
   */
  public globalFilter(value: string): void {
    this.#globalFiltering.set(value);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'forge-data-table': DataTableElement<any>;
  }

  interface HTMLElementEventMap {
    'forge-data-table-sort': CustomEvent<SortingState>;
    'forge-data-table-sort-config-change': CustomEvent<void>;
    'forge-data-table-filter': CustomEvent<ColumnFiltersState>;
    'forge-data-table-pagination': CustomEvent<PaginationState>;
    /** @internal */
    'forge-data-table-expand': CustomEvent<ExpandedState>;
    /** @internal */
    'forge-data-table-row-pinning': CustomEvent<RowPinningState>;
    'forge-data-table-load-error': CustomEvent<unknown>;
    'forge-data-table-global-filter': CustomEvent<string>;
    /** @internal */
    'forge-data-table-global-filter-fn-change': CustomEvent<GlobalFilterFnChangeEventDetail<any>>;
    /** @internal */
    'forge-data-table-filter-fn-change': CustomEvent<FilterFnChangeEventDetail<any>>;
    'forge-data-table-row-select': CustomEvent<RowSelectionState>;
    /** @internal */
    'forge-data-table-cell-select': CustomEvent<CellSelectionState>;
    'forge-data-table-column-visibility': CustomEvent<ColumnVisibilityState>;
    /** @internal */
    'forge-data-table-column-order': CustomEvent<ColumnOrderState>;
    'forge-data-table-columns-change': CustomEvent<void>;
    /** @internal */
    'forge-data-table-column-rename': CustomEvent<{ columnId: string; header: string }>;
    'forge-data-table-row-click': CustomEvent<{ data: unknown; index: number }>;
  }
}
