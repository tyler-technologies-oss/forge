import type {
  AggregationFnDef,
  Cell,
  CellContext,
  Column,
  ColumnFiltersState,
  ColSpanContext,
  ColumnOrderState,
  ColumnVisibilityState,
  FilterFn,
  Header,
  HeaderContext,
  HeaderGroup,
  LitRenderable,
  PaginationState,
  RowData,
  RowModel,
  RowSpanContext,
  Row as TanstackRow,
  SortFn,
  SortingState
} from '@tanstack/lit-table';
import type { Formatter } from '@tylertech/forge-core';
import type { BuiltInColumnAggregation } from './features/aggregation.js';
import type { ColumnFacetOption, FacetSort, FacetSource, ResolvedColumnFacet } from './features/faceting.js';
import type { DataTableFeatures } from './table-features.js';
import type { CellEditablePredicate } from './templates/input-cell.js';

/**
 * The horizontal alignment of a column's content: `start` and `end` follow the writing direction.
 */
export type ColumnAlign = 'start' | 'center' | 'end';

/**
 * The side of the table a column is pinned (made sticky) to: `start` or `end` of the inline axis.
 */
export type ColumnPin = 'start' | 'end';

/**
 * The kind of values a column holds. It picks the field that filters the column (a text input, number mask, date picker or time input).
 */
export type DataType = 'string' | 'number' | 'date' | 'time' | 'boolean' | 'array';

/**
 * The data the table keeps on each TanStack column definition (`columnDef.meta`), mapped from a `ColumnDef` by the table. Templates and
 * features read it instead of the original `ColumnDef`. It is internal to the table and not meant to be set by consumers.
 */
export interface ColumnDefMeta {
  /**
   * The data type of the column, which decides the filter field it renders.
   */
  dataType?: DataType;
  /**
   * The resolved filters of the column. The first is the default, and the filter function menu only shows when there is more than one.
   */
  filters?: ResolvedColumnFilter<any>[];
  /**
   * The resolved faceting options of the column. Its presence makes the column's filter menu list facets.
   */
  facet?: ResolvedColumnFacet;
  /**
   * The order of the column's facets.
   */
  facetSort?: FacetSort;
  /**
   * Whether the column renders its cells through a slot (`ColumnDef.useTemplateSlot`).
   */
  cellSlot?: boolean;
  /**
   * Whether clicks on the column's cells are kept from reaching the row click handler.
   */
  stopRowClickPropagation?: boolean;
  /**
   * Whether the column can be reordered.
   */
  reorderable?: boolean;
  /**
   * Whether the column's header can be renamed.
   */
  renamable?: boolean;
  /**
   * Whether the column menu offers to hide the column, as set on the column. `undefined` follows the table.
   */
  hideable?: boolean;
  /**
   * Whether the column menu offers to pin the column, as set on the column. `undefined` follows the table.
   */
  pinnable?: boolean;
  /**
   * Whether the column can be resized, as set on the column. `undefined` follows the table.
   */
  resizable?: boolean;
  /**
   * Whether the column menu offers to group by the column, as set on the column. `undefined` follows the table.
   */
  groupable?: boolean;
  /**
   * Whether the column's body cells render as row headers (`<th scope="row">`).
   */
  headerColumn?: boolean;
  /**
   * The alignment of the column's content.
   */
  align?: ColumnAlign;
  /**
   * The attribute that carries the column's format, set on its cells so they can be styled by it.
   */
  formatAttribute?: string;
  /**
   * Whether the footer cell shows the column's aggregate (the column has an `aggregate` and its footer is not a string).
   */
  aggregated?: boolean;
  /**
   * The aggregation of the column.
   */
  aggregate?: ColumnAggregation<any>;
  /**
   * The formatter run over the column's aggregate (each end of an `extent` range) before it is shown in a group row: the `aggregatedCell`'s, else the `cell`'s.
   */
  aggregateFormatter?: Formatter<unknown, unknown>;
  /**
   * Reads the column's raw value from a row: the `accessor`, before a `Formatter` `cell`. `undefined` for a column without one.
   */
  getRawValue?: ColumnAccessorFn<any>;
  /**
   * Decides whether a cell of the column is editable.
   */
  canEdit?: CellEditablePredicate;
  /**
   * Whether the column's cells can be selected, or a function that decides per cell. When set it wins over the table's setting.
   */
  enableCellSelection?: boolean | EnableCellSelectionFn<any, any>;
  /**
   * The callback run after each of the column's body cells renders.
   */
  onCellRender?: CellRenderFn<any, any>;
}

/**
 * The shape of a row of data. Any object, as in TanStack's `RowData`.
 */
export type Row = RowData;

/**
 * TanStack's column, as the table's `getColumn()`, `getAllColumns()` and the other column getters return it.
 */
export type DataTableColumn<TData extends Row = Row> = Column<DataTableFeatures, TData>;

/**
 * TanStack's row, as the table's `getRow()` and `getRowModel()` return it. It is not the original row of `data`: that is its `original`.
 */
export type DataTableRow<TData extends Row = Row> = TanstackRow<DataTableFeatures, TData>;

/**
 * TanStack's row model: the `rows`, `flatRows` and `rowsById` the table has at one stage of processing.
 */
export type DataTableRowModel<TData extends Row = Row> = RowModel<DataTableFeatures, TData>;

/**
 * TanStack's header: the cell of a column in a header or footer row.
 */
export type DataTableHeader<TData extends Row = Row> = Header<DataTableFeatures, TData>;

/**
 * TanStack's header group: one row of headers (or footers).
 */
export type DataTableHeaderGroup<TData extends Row = Row> = HeaderGroup<DataTableFeatures, TData>;

/**
 * How rows can be selected: `off` disables selection, `single` allows one row, and `multiple` allows any number.
 */
export type RowSelectionType = 'off' | 'single' | 'multiple';

/**
 * How a column's values are aggregated for its footer and group rows: the name of a built-in aggregation (such as `sum`) or a TanStack
 * aggregation function definition.
 */
export type ColumnAggregation<TData extends Row = Row> = BuiltInColumnAggregation | AggregationFnDef<DataTableFeatures, TData>;

/**
 * The kinds of field a filter can render in the column header.
 */
export type FilterFieldType = 'text' | 'select' | 'range';

/**
 * An option of a `select` filter field.
 */
export interface FilterFieldOption {
  /**
   * The value the filter receives when the option is chosen.
   */
  value: unknown;
  /**
   * The text shown for the option.
   */
  label: string;
}

/**
 * The field a filter function renders in the column header. `text` and `range` render inputs that follow the column's `dataType`
 * (text, number mask, date picker or time input). A `range` field produces a `[min, max]` filter value, and a `multiple` `select`
 * an array of the chosen option values.
 */
export interface FilterFieldConfig {
  /**
   * The kind of field. When omitted, it is the default of the filter function (`range` for `between`, a `multiple` `select` for
   * `arrIncludes`, ...), else `text`. Inputs follow the column's `dataType`.
   */
  type?: FilterFieldType;
  /**
   * The options of a `select` field. Without any, they are the distinct values of the column (the items of array values).
   */
  options?: FilterFieldOption[];
  /**
   * Whether a `select` field allows choosing more than one option.
   */
  multiple?: boolean;
  /**
   * The inline size of the field as any CSS size value, such as `120px` or `10rem`.
   */
  size?: string;
}

/**
 * A TanStack filter function: a built-in `filterFn_*` or a custom one that follows the same API.
 */
export type ColumnFilterFn<TData extends Row = Row> = FilterFn<DataTableFeatures, TData>;

/**
 * A way to filter a column. A `label` names it in the filter function menu; without one, the name its function was registered
 * under is used. A `field` configures the field that filters with it. Its `type` can be left out to use the default of the filter function (the built-in
 * range and array functions exported by this package have their own), else `text`.
 */
export interface ColumnFilter<TData extends Row = Row> {
  /**
   * The filter function, or the name it was registered under with `registerFilterFns`.
   */
  filterFn: ColumnFilterFn<TData> | string;
  /**
   * The name of the filter in the filter function menu.
   */
  label?: string;
  /**
   * The configuration of the field that filters with this function.
   */
  field?: FilterFieldConfig;
}

/**
 * A `ColumnFilter`, or just its filter function (or the registered name of one), in which case the label and field are inferred.
 */
export type ColumnFilterOption<TData extends Row = Row> = ColumnFilter<TData> | ColumnFilterFn<TData> | string;

/**
 * A TanStack sort function: a built-in `sortFn_*` or a custom one that follows the same API.
 */
export type ColumnSortFn<TData extends Row = Row> = SortFn<DataTableFeatures, TData>;

/**
 * What a column's `spanRows` function is given for each row that could join the run of merged rows that starts at `anchorRow`.
 */
export type ColumnSpanRowsContext<TData extends Row = Row, TValue = unknown> = RowSpanContext<DataTableFeatures, TData, TValue>;

/**
 * What a column's `spanColumns` function is given for each row.
 */
export type ColumnSpanColumnsContext<TData extends Row = Row, TValue = unknown> = ColSpanContext<DataTableFeatures, TData, TValue>;

/**
 * A `ColumnFilter` whose `filterFn` has been resolved from a registered name to the function itself.
 */
export type ResolvedColumnFilter<TData extends Row = Row> = ColumnFilter<TData> & { filterFn: ColumnFilterFn<TData> };

/**
 * The detail of the `forge-data-table-filter-fn-change` event, dispatched when a filter function is chosen for a column.
 */
export interface FilterFnChangeEventDetail<TData extends Row = Row> {
  /**
   * The id of the column whose filter function changed.
   */
  columnId: string;
  /**
   * The filter function that was chosen.
   */
  filterFn: ColumnFilterFn<TData>;
  /**
   * The index of the chosen filter function in the column's list of filters.
   */
  index: number;
}

/**
 * The detail of the `forge-data-table-global-filter-fn-change` event, dispatched when the global filter's function is chosen or its list is set.
 */
export interface GlobalFilterFnChangeEventDetail<TData extends Row = Row> {
  /**
   * The filter function now used by the global filter, or `undefined` when the table's `filter` has none and the default applies.
   */
  filterFn: ColumnFilterFn<TData> | undefined;
  /**
   * The index of the filter function in the table's list of filters.
   */
  index: number;
}

type AccessorPathKey<T> = T extends readonly unknown[] ? (number extends T['length'] ? `${number}` : Extract<keyof T, `${number}`>) : keyof T & string;

type AccessorPathValue<T, K> = T extends readonly (infer TItem)[]
  ? number extends T['length']
    ? TItem
    : K extends keyof T
      ? T[K]
      : never
  : K extends keyof T
    ? T[K]
    : never;

/**
 * Every path into a row that a column's `accessor` can take: a key (`'name'`), a deep key (`'address.city'`) or an array index (`'tags.0'`, or `'0'` for a
 * tuple), up to five levels deep. A row type that is not known (`any`) accepts any string.
 */
export type ColumnAccessorPath<T, TDepth extends unknown[] = []> = TDepth['length'] extends 5
  ? never
  : unknown extends T
    ? string
    : T extends Date | ((...args: never[]) => unknown)
      ? never
      : T extends object
        ? { [K in AccessorPathKey<T>]: K | `${K}.${ColumnAccessorPath<AccessorPathValue<T, K>, [...TDepth, 0]>}` }[AccessorPathKey<T>]
        : never;

/**
 * Reads a column's value from its row.
 * @param row The row's data.
 * @param index The index of the row.
 * @returns The column's value for the row.
 */
export type ColumnAccessorFn<TData extends Row = Row> = (row: TData, index: number) => unknown;

/**
 * What a column's `cell` functions are given, as in TanStack: the `table`, `column`, `row` and `cell`, plus `getValue()` and `renderValue()`.
 * `getValue()` is the value that sorting and filtering use, formatted by the column's `format` or `cell` formatter, and `getRawValue()` is the value of the
 * `accessor` as it is.
 */
export type ColumnCellContext<TData extends Row = Row, TValue = unknown> = CellContext<DataTableFeatures, TData, TValue> & { getRawValue: () => unknown };

/**
 * What a column's `header` and `footer` functions are given, as in TanStack: the `table`, `column` and `header`.
 */
export type ColumnHeaderContext<TData extends Row = Row, TValue = unknown> = HeaderContext<DataTableFeatures, TData, TValue>;

/**
 * Builds the content of a body cell (`ColumnDef.cell`). It can return anything Lit renders: text, an element or a Lit template. With `useTemplateSlot` it is rendered into the light DOM, where a string is markup.
 * @param context The TanStack cell context.
 * @returns The cell's content.
 */
export type ColumnCellFn<TData extends Row = Row, TValue = unknown> = (context: ColumnCellContext<TData, TValue>) => LitRenderable;

/**
 * Builds the content of a header cell (`ColumnDef.header`) or footer cell (`ColumnDef.footer`).
 * @param context The TanStack header context.
 * @returns The cell's content, anything Lit renders.
 */
export type ColumnHeaderFn<TData extends Row = Row, TValue = unknown> = (context: ColumnHeaderContext<TData, TValue>) => LitRenderable;

/**
 * Called after a body cell renders, with the context of a `ColumnCellFn` plus the cell's `<td>` as `element`, to modify the cell's DOM in
 * place. It runs after every render of the table, so it must be idempotent. It is not called for group rows or the selection,
 * expander and groups columns.
 */
export type CellRenderFn<TData extends Row = Row, TValue = unknown> = (props: ColumnCellContext<TData, TValue> & { element: HTMLElement }) => void;

/**
 * Decides whether a cell can be selected, when cell selection is on.
 * @param cell The TanStack cell.
 * @returns Whether the cell is selectable.
 */
export type EnableCellSelectionFn<TData extends Row = Row, TValue = unknown> = (cell: Cell<DataTableFeatures, TData, TValue>) => boolean;

/**
 * The definition of a column (or of a column group, when it has `columns`).
 */
export interface ColumnDef<TData extends Row = Row> {
  /**
   * The unique id of the column.
   */
  id?: string;
  /**
   * The content of the column's header, like TanStack's `header`: a string, or a function that builds it from the header context. A string names the column in
   * the column menus and exports (a column with a function is named by its id).
   */
  header?: string | ColumnHeaderFn<TData>;
  /**
   * The content of the column's footer: a string, or a function that builds it from the header context like TanStack's `footer`.
   */
  footer?: string | Formatter<unknown, unknown> | ColumnHeaderFn<TData>;
  /**
   * How the column's values are aggregated, for its footer and for group rows: a built-in name such as `'sum'`, or a TanStack aggregation function.
   * @internal
   */
  aggregate?: ColumnAggregation<TData>;
  /**
   * Whether the column can be grouped by from its menu. It takes the table's `groupable` when not set. `true` adds a "Group" action to this column's menu even when
   * the table does not, and `false` leaves it out. Setting `grouping` groups the rows either way.
   * @internal
   */
  groupable?: boolean;
  /**
   * Whether the column takes part in global filtering (`DataTableElement.globalFilter()`). Set it to `false` to leave the column out. By default a column
   * takes part when its first non-empty value is a string or a number; `true` also includes a column with other values, such as an array.
   */
  canGlobalFilter?: boolean;
  /**
   * Where the column's value comes from. A string is a path into the row: an object key (`'name'`), a deep key (`'address.city'`) or an array index
   * (`'tags.0'`, or `'0'` for a row that is an array), the same paths as TanStack's `accessorKey`. A function reads the value from the row, like
   * TanStack's `accessorFn`. Without an `id`, a string also names the column (with `.` replaced by `_`).
   */
  accessor?: ColumnAccessorPath<TData> | ColumnAccessorFn<TData>;
  /**
   * A Forge `Formatter` that formats the `accessor`'s value. What it returns is the value of the column: it is what sorting and filtering use,
   * what the cell shows when there is no `cell`, and what `getValue()` gives a `cell` function. The unformatted value stays available as `getRawValue()` on the
   * context of `cell`.
   */
  format?: Formatter<unknown, unknown>;
  /**
   * Whether the column is hidden.
   */
  hidden?: boolean;
  /**
   * Whether the column menu offers to hide the column. It takes the table's `hideable` when not set. `true` offers it for this column even when the table does not,
   * and `false` keeps the column always visible, which also leaves it out of the toolbar's columns menu.
   */
  hideable?: boolean;
  /**
   * Whether the column menu offers to pin the column. It takes the table's `pinnable` when not set. `true` offers it for this column even when the table does not,
   * and `false` leaves it out. A column that sets `pin` is pinned either way.
   */
  pinnable?: boolean;
  /**
   * Whether the user can resize the column. It takes the table's `resizable` when not set. `true` makes this column resizable even when the table is not,
   * and `false` keeps its width fixed.
   * @internal
   */
  resizable?: boolean;
  /**
   * Whether the user can reorder the column.
   * @internal
   */
  reorderable?: boolean;
  /**
   * Whether the user can rename the column's header (it needs a string `header`). It takes the table's `renamable` when not set. `true` makes this column
   * renamable even when the table is not, and `false` keeps its header fixed.
   * @internal
   */
  renamable?: boolean;
  /**
   * Renders the column's body cells as row headers (`<th scope="row">`) that name their row, instead of data cells.
   */
  headerColumn?: boolean;
  /**
   * The initial width of the column, in pixels.
   */
  width?: number;
  /**
   * What the column's body cells show, like TanStack's `cell`: a string of static text, or a function that builds the content from the cell context. It can
   * also be a Forge `Formatter`. Without a `format` it formats the `accessor`'s value like `format` does, so sorting and filtering see the formatted
   * value. With a `format`, it formats the raw value for display only, and `format` decides what is sorted and filtered. Without a `cell` the cells show the value.
   */
  cell?: string | Formatter<unknown, unknown> | ColumnCellFn<TData>;
  /**
   * What the cells of a group row show for the column's aggregate, like TanStack's `aggregatedCell`: a string, a function that builds it from the cell
   * context (`getValue()` is the aggregate), or a `Formatter` that formats it. Without it the aggregate is shown, formatted by the column's `cell` when that
   * is a `Formatter`. Needs `aggregate` to show the aggregate; a function can also be used without it.
   * @internal
   */
  aggregatedCell?: string | Formatter<unknown, unknown> | ColumnCellFn<TData>;
  /**
   * Renders the content of `cell` in the light DOM, projected into the cell through a named slot, instead of in the shadow DOM.
   */
  useTemplateSlot?: boolean;
  /**
   * The kind of values the column holds, which picks its filter field. Without it, it is inferred from the first non-empty value of the column.
   */
  dataType?: DataType;
  // /**
  //  * The ways to filter the column. With more than one the first is the default, and a menu lets the user choose between them.
  //  * @internal
  //  */
  // filter?: ColumnFilterOption<TData> | ColumnFilterOption<TData>[];
  /**
   * How the column is filtered, when the table is `filterable`. A filter function (a built-in `filterFn_*` or a custom one) filters the column with it
   * instead of the default one, which is picked from the column's values. `true` filters with the default filter function, and `false` turns filtering off
   * for the column.
   */
  filter?: ColumnFilterFn<TData> | boolean;
  /**
   * Returns the values that a row counts for, like TanStack's `getUniqueValues` column option, which it is passed to. They are what the column's facets
   * list and count (compared with `===`, so return primitives, and each value at most once per row), and what a row is grouped by: a grouped row goes
   * into the group of the first value, and a row without any has the empty group. Bucketing is just returning the bucket, such as the date range
   * that a date falls in. By default the facets use the column's value (each item of an array, dates as their time), without empty ones, and
   * grouping uses the column's value.
   * @internal
   */
  getUniqueValues?: (row: TData, index: number) => unknown[];
  /**
   * Shows the column's facets in the filter menu, under the filter functions: its unique values (see `getUniqueValues`) with the number of rows that
   * have each, counted over the rows that the other filters, and the column's own filter function, leave. Choosing values keeps the rows that have
   * any of them, together with the filter function. `true` uses the defaults and an object configures them. Needs `filterable`.
   * @internal
   */
  facet?: ColumnFacetOption;
  /**
   * The order of the column's facets: `'count'` (the default) lists the values that most rows have first, `'name'` sorts them by name (numbers and dates by
   * their value, everything else by its text), and a function compares two facet values (`{ value, label, count }`) like the one of `Array.prototype.sort`.
   * Values that compare equal, by count or with a comparator that returns 0, are ordered by name or the order they were first seen in.
   * @internal
   */
  facetSort?: FacetSort;
  /**
   * The function that sorts the column, instead of the one TanStack picks from its values. Passed straight to TanStack, so it needs no registration.
   */
  sortFn?: ColumnSortFn<TData>;
  /**
   * Reverses the sort direction of the column, so ascending shows the highest values first. Useful when a lower value is better, such as a ranking.
   */
  invertSorting?: boolean;
  /**
   * Where rows with an `undefined` value go when sorting the column. `1` (the default) sorts them as the lowest priority and `-1` as the highest, so the
   * direction of the sort flips them. `'first'` and `'last'` keep them at the start or end whatever the direction. `false` passes them to the sort
   * function like any other value.
   */
  sortUndefined?: false | -1 | 1 | 'first' | 'last';
  /**
   * Sorts the column in descending order first (`true`) or ascending first (`false`) when its header is clicked. Defaults to the table's `sortDescFirst`,
   * and when that is unset to the column's values: numbers and dates descending first, everything else ascending.
   */
  sortDescFirst?: boolean;
  /**
   * Keeps clicks on the column's cells from triggering the row click, such as when the cells hold interactive content.
   */
  stopRowClickPropagation?: boolean;
  /**
   * The child columns of a column group. A column with `columns` is a group: it only renders a header over its children.
   * @internal
   */
  columns?: ColumnDef<TData>[];
  /**
   * The alignment of the column's content.
   */
  align?: ColumnAlign;
  /**
   * Pins the column to the `start` or `end` of the table so it stays in view while scrolling. On a column group, it applies to its children.
   */
  pin?: ColumnPin;
  /**
   * Renders an input in the column's cells. A function decides per row, from the row's data, whether its cell is editable.
   * @internal
   */
  editable?: boolean | ((row: TData) => boolean);
  /**
   * Merges adjacent rows of the column into one cell that spans them. `true` merges rows whose values for the column are the same (`Object.is`, and a
   * `null` or `undefined` value never merges); a function decides whether `row` joins the run that starts at `anchorRow`, and may merge empty values. Spans
   * follow the rows that are displayed, so sort the column (or order the data) to put equal values next to each other; a run never crosses a page, a pinned
   * row boundary, a group row or a row that has a detail row open.
   *
   * It has no effect while `virtualized` is on, because the rows of a virtualized body are positioned one by one: the table logs one error naming the column.
   * @internal
   */
  spanRows?: boolean | ((context: ColumnSpanRowsContext<TData>) => boolean);
  /**
   * The number of columns the column's cell spans in a row, counted in the order the columns are displayed (hidden columns are not counted). Use a function to
   * decide per row, and `Infinity` for the rest of the columns before the next pinned region. A span never crosses the boundary of pinned columns, and
   * the cells it covers are not rendered. Group rows are not spanned.
   * @internal
   */
  spanColumns?: number | ((context: ColumnSpanColumnsContext<TData>) => number);
  /**
   * Turns cell spanning off for the column, even when its `spanRows` or `spanColumns` is set or another column's span would cover it.
   * @internal
   */
  enableCellSpanning?: boolean;
  /**
   * Whether the column's cells can be selected (a function decides per cell), when cell selection is on. It wins over the table's `enableCellSelection`.
   * @internal
   */
  enableCellSelection?: boolean | EnableCellSelectionFn<TData>;
  /**
   * Called after each of the column's body cells renders, to modify the cell's DOM in place. Takes precedence over the table's `onCellRender`.
   * @internal
   */
  onCellRender?: CellRenderFn<TData>;
}

/**
 * The modifier key that, held while clicking a column header, adds the column to the sort instead of replacing it.
 */
export type MultiSortKey = 'shift' | 'ctrl' | 'meta' | 'alt';

/**
 * What the table is asked for: the sorting, filters and page the user chose.
 */
export interface LoadDataQuery {
  /** The columns the table is sorted by, in order of priority. */
  sorting: SortingState;
  /** The column filters. */
  columnFilters: ColumnFiltersState;
  /** The text of the global filter, `''` when there is none. */
  globalFilter: string;
  /** The page the table is on and the number of rows in a page. */
  pagination: PaginationState;
  /** Aborted when a newer request replaces this one, `loadData` is replaced or removed, or the table is disconnected. Pass it to `fetch`. */
  signal: AbortSignal;
}

/**
 * What `loadData` returns: the rows to display, and optionally the values that only the server knows. A property that is not in the result keeps its value.
 */
export interface LoadDataResult<TData extends Row = Row> {
  /** The rows to display, which becomes `data`. */
  data: TData[];
  /** The total number of rows across every page, which becomes `rowCount`. */
  rowCount?: number;
  /**
   * The aggregate of each column that sets `aggregate`, by column id, which becomes `aggregates`.
   * @internal
   */
  aggregates?: Readonly<Record<string, unknown>>;
  /**
   * The facets the server counted, which becomes `facetSource`.
   * @internal
   */
  facetSource?: FacetSource;
}

/**
 * Loads the rows for a query, such as from a server. It may be asynchronous.
 */
export type LoadDataFn<TData extends Row = Row> = (query: LoadDataQuery) => LoadDataResult<TData> | Promise<LoadDataResult<TData>>;

/**
 * The complete configuration of a data table. Every field mirrors the property of the same name on the element.
 */
export interface DataTableDef<TData extends Row = Row> {
  /**
   * The rows to display. Assign a new array to change them.
   */
  data?: TData[];
  /**
   * Loads the rows whenever the sorting, filters or page change, and makes the table manual.
   */
  loadData?: LoadDataFn<TData>;
  /**
   * The definitions of the table's columns.
   */
  columns?: ColumnDef<any>[];
  /**
   * The visibility of the columns by id.
   */
  columnVisibility?: ColumnVisibilityState;
  /**
   * The order of the columns, as a list of column ids.
   * @internal
   */
  columnOrder?: ColumnOrderState;
  /**
   * Whether columns can be resized.
   * @internal
   */
  resizable?: boolean;
  /**
   * Whether the column menu offers to hide a column. A column's own `hideable` takes precedence, and `hideable: false` on a column keeps it always visible.
   */
  hideable?: boolean;
  /**
   * Whether the column menu offers to pin a column. A column's own `pinnable` takes precedence. A column that sets `pin` is pinned either way.
   */
  pinnable?: boolean;
  /**
   * Whether the column menu offers to group by a column. A column's own `groupable` takes precedence.
   * @internal
   */
  groupable?: boolean;
  /**
   * Whether the header of a column can be renamed (it needs a string `header`). A column's own `renamable` takes precedence.
   * @internal
   */
  renamable?: boolean;
  /**
   * Whether columns can be sorted.
   */
  sortable?: boolean;
  /**
   * Whether more than one column can be sorted at once.
   * @internal
   */
  multiSort?: boolean;
  /**
   * The maximum number of columns that can be sorted at once.
   * @internal
   */
  maxMultiSortColCount?: number;
  /**
   * Whether a column can be removed from a multi sort.
   * @internal
   */
  multiSortRemove?: boolean;
  /**
   * Whether a column sorts in descending order first when its header is clicked. Unset lets the column's values decide: numbers and dates first
   * descending, everything else ascending.
   */
  sortDescFirst?: boolean;
  /**
   * The modifier key that adds a column to the sort when clicking its header.
   * @internal
   */
  multiSortKey?: MultiSortKey;
  /**
   * Whether columns can be filtered. It shows the filter fields in the column headers.
   */
  filterable?: boolean;
  /**
   * Whether hierarchical rows are filtered by their leaf rows.
   * @internal
   */
  filterFromLeafRows?: boolean;
  /**
   * How many levels of sub rows `filterFromLeafRows` looks at.
   * @internal
   */
  maxLeafRowFilterDepth?: number;
  /**
   * The functions of the global filter (`globalFilter()`), with the same API as `ColumnDef.filter`. The first is the default.
   * @internal
   */
  filter?: ColumnFilterOption<TData> | ColumnFilterOption<TData>[];
  /**
   * Supplies custom facets, such as from a server, in place of the ones the table counts itself.
   * @internal
   */
  facetSource?: FacetSource;
  /**
   * Whether the data is managed by the consumer (server-side). The table does not sort, filter or paginate the rows itself: `data` holds the processed page,
   * and the consumer processes it in response to the sort, filter and pagination events.
   */
  manual?: boolean;
  /**
   * The aggregate of each column that sets `aggregate`, by column id, over every row of the table.
   * @internal
   */
  aggregates?: Readonly<Record<string, unknown>>;
  /**
   * The total number of rows across every page, for a manual table.
   */
  rowCount?: number;
  /**
   * Returns the id of a row. Without it the id is the row's index.
   */
  getRowId?: (row: TData, index: number, parent?: unknown) => string;
  /**
   * Whether alternating rows have a different background.
   * @internal
   */
  striped?: boolean;
  /**
   * Whether rows are highlighted when hovered.
   */
  hover?: boolean;
  /**
   * Whether the table uses the dense, denser row height.
   */
  dense?: boolean;
  /**
   * Whether cells have borders.
   * @internal
   */
  bordered?: boolean;
  /**
   * How rows can be selected.
   */
  rowSelection?: RowSelectionType;
  /**
   * Whether selecting a row also selects its sub rows.
   * @internal
   */
  subRowSelection?: boolean;
  /**
   * Whether cells can be selected, as ranges, independently of row selection.
   * @internal
   */
  cellSelection?: boolean;
  /**
   * Whether the cells of columns with `spanRows` or `spanColumns` are merged. `false` shows every cell on its own.
   * @internal
   */
  enableCellSpanning?: boolean;
  /**
   * Whether cells can be selected (a function decides per cell), while `cellSelection` is on. A column's `enableCellSelection` wins over it.
   * @internal
   */
  enableCellSelection?: boolean | EnableCellSelectionFn<any, any>;
  /**
   * Whether columns can be reordered.
   * @internal
   */
  reorderable?: boolean;
  /**
   * Whether rows react to clicks: selecting, expanding or activating the row's default action.
   */
  allowRowClick?: boolean;
  /**
   * Whether the expander column stays in the table when none of the loaded rows can be expanded.
   * @internal
   */
  alwaysShowExpanderColumn?: boolean;
  /**
   * The ids of the columns the rows are grouped by, in order.
   * @internal
   */
  grouping?: string[];
  /**
   * Whether the grouped columns are shown as a single "Groups" column instead of each in its own column.
   * @internal
   */
  singleGroupColumn?: boolean;
  /**
   * Whether only the rows in view are rendered, to keep large tables fast.
   */
  virtualized?: boolean;
  /**
   * Whether a row that did not change is left alone when the table renders again, to keep large tables fast.
   */
  memoizeRows?: boolean;
  /**
   * Whether a virtualized table measures its rows, so they can have different heights and show detail rows.
   * @internal
   */
  variableRowHeight?: boolean;
  /**
   * Whether only the columns in view are rendered, to keep tables with many columns fast.
   * @internal
   */
  virtualizedColumns?: boolean;
  /**
   * Whether rows are split into pages, which a `forge-paginator` in the `paginator` slot controls.
   */
  paginate?: boolean;
  /**
   * Whether expanded sub rows count toward the page size.
   * @internal
   */
  paginateExpandedRows?: boolean;
  /**
   * Whether pinned rows stay in the table when the filters or the page leave them out.
   * @internal
   */
  keepPinnedRows?: boolean;
  /**
   * Whether the table is loading. The body shows placeholder skeleton rows instead of the data.
   */
  busy?: boolean;
  /**
   * Whether the header stays in view while the body scrolls.
   */
  stickyHeader?: boolean;
  /**
   * Whether the footer stays in view while the body scrolls.
   */
  stickyFooter?: boolean;
  /**
   * Returns the accessible name of a row. By default it is `Row N`.
   */
  getRowName?: (row: TData, index: number) => string;
  /**
   * Returns the sub rows of a row, which are shown when the row is expanded. A row with sub rows can be expanded.
   * @internal
   */
  getSubRows?: (row: TData, index: number) => ReadonlyArray<TData> | undefined;
  /**
   * Returns whether a row has detail content. A row with detail content can be expanded to show it.
   * @internal
   */
  getRowHasDetail?: (row: TData, index: number) => boolean;
  /**
   * Returns whether a row can be expanded even though its children are not loaded yet. Expanding it dispatches `forge-data-table-expand`.
   * @internal
   */
  getRowCanExpand?: (row: TData, index: number) => boolean;
  /**
   * Returns whether a row can be pinned to the top or bottom of the table. Rows can be pinned unless this returns `false`.
   * @internal
   */
  getRowCanPin?: (row: TData, index: number) => boolean;
  /**
   * Returns the element shown in a row's detail when it is expanded.
   * @internal
   */
  getRowDetail?: (row: TData, index: number) => HTMLElement;
  /**
   * Turns the selected cell ranges, as a `[region][row][column]` grid of values, into the text copied to the clipboard. By default it is CSV.
   * @internal
   */
  getSelectionClipboardValue?: (data: unknown[][][]) => string;
  /**
   * Called after each body cell renders, to modify the cell's DOM in place. A column's own `onCellRender` takes precedence.
   * @internal
   */
  onCellRender?: CellRenderFn<any, any>;
}
