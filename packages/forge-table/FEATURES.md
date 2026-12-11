# Forge Table: Features and API

Everything `@tylertech/forge-table` supports today, grouped by feature. The table is the `forge-data-table` element (`DataTableElement`), built on TanStack Table v9 with row virtualization from TanStack Virtual. The package also ships companion elements (toolbar, search, caption, tool panel, column menu) and cell helpers.

> The package is `private` and not yet published. Property names are camelCase; where an attribute exists it is kebab-case. Properties marked "no attribute" can only be set through JavaScript.

## Contents

1. [Package contents](#package-contents)
2. [Data and configuration](#data-and-configuration)
3. [Columns](#columns)
4. [Cell rendering](#cell-rendering)
5. [Sorting](#sorting)
6. [Filtering](#filtering)
7. [Faceting](#faceting)
8. [Global filter and search](#global-filter-and-search)
9. [Row selection](#row-selection)
10. [Cell selection and clipboard](#cell-selection-and-clipboard)
11. [Row expansion, detail rows and sub rows](#row-expansion-detail-rows-and-sub-rows)
12. [Row grouping](#row-grouping)
13. [Aggregation and footer](#aggregation-and-footer)
14. [Pagination](#pagination)
15. [Virtualization](#virtualization)
16. [Server-side data](#server-side-data)
17. [Loading, empty and busy states](#loading-empty-and-busy-states)
18. [Row interaction](#row-interaction)
19. [Layout and appearance](#layout-and-appearance)
20. [Export and print](#export-and-print)
21. [Accessibility](#accessibility)
22. [Toolbar](#toolbar-forge-data-table-toolbar)
23. [Search](#search-forge-data-table-search)
24. [Caption](#caption-forge-data-table-caption)
25. [Tool panel](#tool-panel-forge-data-table-tool-panel)
26. [Column menu](#column-menu-forge-data-table-column-menu)
27. [Events reference](#events-reference)
28. [Methods reference](#methods-reference)
29. [Slots, parts and tokens](#slots-parts-and-tokens)
30. [Known limitations](#known-limitations)

---

## Package contents

| Element            | Tag                            | Purpose                                                                                              |
| ------------------ | ------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `DataTableElement` | `forge-data-table`             | The table.                                                                                           |
| Toolbar            | `forge-data-table-toolbar`     | Icon buttons for export, print, reload, select, filter, columns and tools, plus a selection summary. |
| Search             | `forge-data-table-search`      | Text field that drives the table's global filter.                                                    |
| Caption            | `forge-data-table-caption`     | Caption or note that becomes the table's accessible description.                                     |
| Tool panel         | `forge-data-table-tool-panel`  | Side panel with a column tree and a sorting list.                                                    |
| Column menu        | `forge-data-table-column-menu` | Per-column action menu (also the header context menu).                                               |

Importing a module registers its element. Everything is exported from the package root; the optional fuzzy filtering lives in its own entry point (see [Filtering](#fuzzy-filtering)).

Cell helpers (passed as `cell`) exported from the root: `actionCell`, `ratingCell`, `linkCell`, `badgeCell`, `meterCell`. Filter helpers: `registerFilterFns` and the `filterFn_*` functions.

---

## Data and configuration

| Property     | Attribute    | Type                              | Default   | Description                                                                                                                                                                                 |
| ------------ | ------------ | --------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data`       | no attribute | `TData[]`                         | `[]`      | The rows. Assign a new array to change them; mutating in place is not detected.                                                                                                             |
| `columns`    | no attribute | `ColumnDef[]`                     | `[]`      | Column definitions (see [Columns](#columns)).                                                                                                                                               |
| `config`     | no attribute | `DataTableDef`                    |           | Reads or sets every configuration property as one object. The setter merges only the fields present and ignores `undefined`, except for `data` and `maxMultiSortColCount`, which it clears. |
| `getRowId`   | no attribute | `(row, index, parent?) => string` | row index | Id of a row. Keys selection, expansion, cell selection, cell slot names and `data-row-id`.                                                                                                  |
| `getRowName` | no attribute | `(row, index) => string`          | `Row N`   | Accessible name of a row.                                                                                                                                                                   |

- Rows come only from `data`; the table never fetches. `await element.updateComplete` is enough to see new rows.
- A column can also be given its data through slots (see [Cell rendering](#cell-rendering)).

---

## Columns

### Column definition (`ColumnDef`)

| Field                                                       | Type                                                               | Description                                                                                                                                                                                        |
| ----------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                                                        | `string`                                                           | Unique column id.                                                                                                                                                                                  |
| `header`                                                    | `string \| ColumnHeaderFn`                                         | Header content: a string, or a function of the TanStack header context. Only a string can be renamed or names the column in menus and exports.                                                     |
| `accessor`                                                  | `string \| ColumnAccessorFn`                                       | Where the value comes from: a path into the row (an object key, a deep key such as `address.city`, or an array index such as `tags.0`) or a function `(row, index) => value`.                      |
| `footer`                                                    | `string \| Formatter \| ColumnHeaderFn`                            | Footer content: a string, a `Formatter` for the aggregate, or a function of the TanStack header context. Without one, a column with `aggregate` shows its aggregate.                               |
| `columns`                                                   | `ColumnDef[]`                                                      | Makes the column a column group, which only renders a header over its children. Groups can be nested.                                                                                              |
| `hidden`                                                    | `boolean`                                                          | Initially hidden.                                                                                                                                                                                  |
| `hideable`                                                  | `boolean`                                                          | Set to `false` to keep it always visible (hide actions, toolbar items and tool panel selection skip it).                                                                                           |
| `resizable`                                                 | `boolean`                                                          | Whether the user can resize it.                                                                                                                                                                    |
| `reorderable`                                               | `boolean`                                                          | Whether the user can reorder it.                                                                                                                                                                   |
| `renamable`                                                 | `boolean`                                                          | Whether the user can rename the header (needs a string `header`).                                                                                                                                  |
| `width`                                                     | `number`                                                           | Initial width in pixels.                                                                                                                                                                           |
| `align`                                                     | `'start' \| 'center' \| 'end'`                                     | Content alignment.                                                                                                                                                                                 |
| `pin`                                                       | `'start' \| 'end'`                                                 | Pins the column; on a group it applies to its children.                                                                                                                                            |
| `headerColumn`                                              | `boolean`                                                          | Renders the body cells as `<th scope="row">` row headers.                                                                                                                                          |
| `dataType`                                                  | `'string' \| 'number' \| 'date' \| 'time' \| 'boolean' \| 'array'` | Picks the filter field. Inferred from the first non-empty value when omitted.                                                                                                                      |
| `format`                                                    | `Formatter`                                                        | Formats the `accessor`'s value. The result is what is sorted, filtered, faceted and grouped, and what the cell shows without a `cell`.                                                             |
| `cell`                                                      | `string \| Formatter \| ColumnCellFn`                              | What the body cells show: static text, a function of the TanStack cell context, or a `Formatter` (it formats the value like `format`, and with a `format` formats the raw value for display only). |
| `aggregatedCell`                                            | `string \| Formatter \| ColumnCellFn`                              | What a group row's cell shows for the column.                                                                                                                                                      |
| `useTemplateSlot`                                           | `boolean`                                                          | Renders the `cell` function in the light DOM, projected through a named slot.                                                                                                                      |
| `editable`                                                  | `boolean \| (row) => boolean`                                      | Renders an input in the cells, optionally per row.                                                                                                                                                 |
| `stopRowClickPropagation`                                   | `boolean`                                                          | Keeps clicks on the cells from triggering row click.                                                                                                                                               |
| `onCellRender`                                              | `CellRenderFn`                                                     | Post-render hook for the column's cells (wins over the table's).                                                                                                                                   |
| `enableCellSelection`                                       | `boolean \| (cell) => boolean`                                     | Per-column cell selection control (wins over the table's).                                                                                                                                         |
| `sortFn`, `invertSorting`, `sortUndefined`, `sortDescFirst` |                                                                    | See [Sorting](#sorting).                                                                                                                                                                           |
| `filter`, `canGlobalFilter`                                 |                                                                    | See [Filtering](#filtering) and [Global filter](#global-filter-and-search).                                                                                                                        |
| `facet`, `facetSort`, `getUniqueValues`                     |                                                                    | See [Faceting](#faceting).                                                                                                                                                                         |
| `aggregate`                                                 |                                                                    | See [Aggregation](#aggregation-and-footer).                                                                                                                                                        |
| `groupable`                                                 | `boolean`                                                          | Offers "Group" in the column menu. See [Row grouping](#row-grouping).                                                                                                                              |

### Column state and behavior

| Property           | Attribute     | Type                      | Default | Description                                        |
| ------------------ | ------------- | ------------------------- | ------- | -------------------------------------------------- |
| `columnVisibility` | no attribute  | `Record<string, boolean>` | `{}`    | Visibility by column id.                           |
| `columnOrder`      | no attribute  | `string[]`                | `[]`    | Display order by column id.                        |
| `resizable`        | `resizable`   | `boolean`                 | `false` | Whether columns can be resized.                    |
| `reorderable`      | `reorderable` | `boolean`                 | `false` | Whether columns can be reordered by drag and drop. |

Features:

- **Column groups**: nested header groups with `columns`.
- **Show and hide**: `hideColumn()`, `showColumn()`, `toggleColumnVisibility()`, the `columnVisibility` property, the column menu, the toolbar's columns menu and the tool panel. Emits `forge-data-table-column-visibility`.
- **Reorder**: drag and drop in the header (with a drop indicator and drag ghost), `setColumnOrder()`, the column menu's move left/right and the tool panel tree. Emits `forge-data-table-column-order`. Order changes animate (FLIP, skipped when `prefers-reduced-motion: reduce`).
- **Resize**: drag the header edge; "Fit content" in the column menu measures the widest header, body and footer content and sizes the column to it, within its min and max size.
- **Rename**: opt in per column with `renamable`; the column menu action or a double click on the header text swaps in an inline input (Enter or blur commits, Escape cancels). Emits `forge-data-table-column-rename`. Renames are kept separately, so `columns` is never mutated, and they reset when `columns` is set.
- **Pinning**: `pin: 'start' | 'end'` makes columns sticky with offsets computed from column sizes (the table switches to a fixed layout). The row selection column is pinned ahead of start-pinned columns. Pin and unpin also from the column menu.
- **Row header column**: `headerColumn` renders `<th scope="row">`.
- **Adaptive columns**: the table adds internal columns when needed: a row selection column, an expander column and a "Groups" column.

---

## Cell rendering

Ways to control what a body cell shows, in order of precedence: slotted content, `useTemplateSlot`, `cell` (a string or a function), the value (the `accessor`'s value, formatted by `format`).

- **`cell`** (mirrors TanStack's `cell`): a function of the TanStack cell context `({ table, column, row, cell, getValue(), getRawValue(), renderValue() }) => content` (`row.original` is the data, `getValue()` is the value that is sorted and filtered, and `getRawValue()` the `accessor`'s value before `format`), a string of static text, or a Forge `Formatter`. A function can return a string, an element or any Lit renderable. A `Formatter` `cell` alone formats the value like `format`; with a `format` it formats the raw value for display only.
- **`format`**: a Forge `Formatter` (for example date or number formatters from `@tylertech/forge-core`) that formats the `accessor`'s value. What it returns is the value of the column, which sorting, filtering, faceting and grouping use and the cell shows without a `cell`. A format attribute is set on the cells of a `Formatter` column so it can be styled. To build a value from the whole row, use a function `accessor` `(row, index) => value`.
- **`header`**: a string, or a function of the TanStack header context `({ table, header, column }) => content`. Only string headers can be renamed and name the column in menus, the tool panel and exports (a function header falls back to the column id).
- **`footer`**: a string, a `Formatter` that formats the column's `aggregate`, or a function `({ column, table, header }) => content`. See [Aggregation and footer](#aggregation-and-footer).
- **`aggregatedCell`**: what a group row's cell shows for the column: a string, a `Formatter` for the aggregate, or a function of the cell context where `getValue()` is the aggregate. Without it, group rows show the aggregate formatted by the column's `format` (or a `Formatter` `cell`). Cells of columns with neither `aggregate` nor `aggregatedCell` stay empty.
- **`useTemplateSlot`**: renders the `cell` function into the light DOM so it can be styled and queried from outside the shadow root. Generated elements have `data-custom-cell` and slot names `col-<columnId>:row-<rowId>`.
- **Slotted cell content**: consumers can slot their own element into a cell with a `slot="col-<columnId>:row-<rowId>"` attribute; it wins over `cell` and the value. Group rows ignore it.
- **`onCellRender`** (table and column): called after each body cell renders with the cell context plus the `<td>` as `element`, to adjust the DOM in place. Must be idempotent. Skipped for group rows and the selection, expander and groups columns. Errors are reported and do not stop other callbacks.
- **Editable cells**: `editable` renders an input in the cell, optionally decided per row.

### Built-in cell helpers

| Helper                 | Renders                                                                                                                                                                                                                           |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `actionCell(config[])` | Buttons or icon buttons with tooltips. Each item has `text` (string or function of the row), `icon`, `type` (`'button'` or `'icon'`), `defaultAction`, and `onClick(row)`. The first `defaultAction` gets `forge-default-action`. |
| `ratingCell(options?)` | A rating with `min`, `max` and `steps`.                                                                                                                                                                                           |
| `linkCell(options?)`   | A link. `type` is `url`, `email`, `phone`, `data` or `blob`; also `text` (string or function), `target`, `rel`, `referrerPolicy` and `download`.                                                                                  |
| `badgeCell(options?)`  | One or more badges from `badges(props)` returning `{ text, icon?, theme?, strong? }` entries.                                                                                                                                     |
| `meterCell(options?)`  | A `forge-meter` with a tooltip. Options: `min`, `max`, `low`, `high`, `optimum`, `tickmarks`, `valueMode`, `direction`, `shape`, `innerShape`, `theme`, `muted`.                                                                  |

---

## Sorting

| Property               | Attribute                  | Type                                   | Default   | Description                                                                                                                     |
| ---------------------- | -------------------------- | -------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `sortable`             | `sortable`                 | `boolean`                              | `false`   | Enables sorting by clicking headers.                                                                                            |
| `multiSort`            | `multi-sort`               | `boolean`                              | `true`    | Allows sorting by several columns.                                                                                              |
| `maxMultiSortColCount` | `max-multi-sort-col-count` | `number`                               | unlimited | Maximum columns sorted at once.                                                                                                 |
| `multiSortRemove`      | `multi-sort-remove`        | `boolean`                              | `true`    | Whether cycling a header can remove it from the sort.                                                                           |
| `multiSortKey`         | `multi-sort-key`           | `'shift' \| 'ctrl' \| 'meta' \| 'alt'` | `'shift'` | Modifier that adds a column to the sort.                                                                                        |
| `sortDescFirst`        | `sort-desc-first`          | `boolean`                              | unset     | `true`: columns sort descending first; `false`: ascending first. Unset: numbers and dates descending first, the rest ascending. |
| `sorting`              | getter                     | `SortingState`                         |           | Current sort, in priority order.                                                                                                |

Per column: `sortFn` (custom TanStack sort function, no registration needed), `invertSorting` (ascending shows highest first) and `sortUndefined` (`1` default, `-1`, `'first'`, `'last'` or `false`) and `sortDescFirst` (overrides the table's).

Features:

- Click a header to cycle ascending, descending and unsorted; hold the multi sort key to add columns. Sort index is shown for multi sorts.
- Sort actions in the column menu (ascending and descending radio items, unsort) and in the tool panel's sorting list.
- `setSorting(sorting)` sets the sort programmatically (no validation against `maxMultiSortColCount` or sortability).
- Keyboard: sortable headers get `role="button"`, `tabindex="0"` and `aria-sort`; Enter or Space toggles, and the multi sort key modifies it the same way as a click.
- Emits `forge-data-table-sort` on every change, with or without `manual`.

---

## Filtering

| Property                | Attribute                   | Type                 | Default     | Description                                                                                        |
| ----------------------- | --------------------------- | -------------------- | ----------- | -------------------------------------------------------------------------------------------------- |
| `filterable`            | `filterable`                | `boolean`            | `false`     | Shows filter fields in the column headers.                                                         |
| `filterFromLeafRows`    | `filter-from-leaf-rows`     | `boolean`            | `false`     | Filters hierarchical rows (`getSubRows`) by their leaf rows: a parent stays when a sub row passes. |
| `maxLeafRowFilterDepth` | `max-leaf-row-filter-depth` | `number`             | every level | How many levels of sub rows `filterFromLeafRows` looks at.                                         |
| `columnFilters`         | getter                      | `ColumnFiltersState` |             | Current column filters, including facet selections.                                                |

### Column filter definition

`ColumnDef.filter` accepts a filter function, a registered name, a `ColumnFilter` (`{ filterFn, label?, field? }`), or an array of these. The first entry is the default, and with more than one a filter function menu appears beside the field.

- **Filter field types** (`FilterFieldConfig`): `text`, `select` and `range`, with `options` (`{ value, label }[]`), `multiple` and `size`. A `select` without options uses the column's distinct values (array items flattened).
- **Input follows `dataType`**: `string` is a text input, `number` a number-masked input, `date` a `forge-date-picker`, `time` a time input. A `range` renders two inputs and produces `[min, max]`.
- **Data type inference**: `dataType` is inferred from the first non-empty value of the unfiltered rows (number, boolean, string, `Date`, array) and remembered once known so the field does not change type when a filter hides all rows.
- **Filter function menu**: chooses between a column's filters, keeps the filter value when the new function's field produces the same value shape, and ends with a **Clear** item that removes the filter function value and facet values. Emits `forge-data-table-filter-fn-change` before the filter event.
- **Empty state** has a **Clear filters** button that clears column and global filters.

### Built-in filter functions

`registerFilterFns({ name: fn })` adds named functions (used for string `filterFn`, `'auto'` and menu labels). Only `includesString` is registered by default. Exports (unused ones are tree-shaken):

- Text: `filterFn_includesString`, `filterFn_includesStringSensitive`, `filterFn_equalsString`, `filterFn_equalsStringSensitive`, `filterFn_startsWith`, `filterFn_endsWith`
- Comparison: `filterFn_equals`, `filterFn_weakEquals`, `filterFn_greaterThan`, `filterFn_greaterThanOrEqualTo`, `filterFn_lessThan`, `filterFn_lessThanOrEqualTo`
- Range (default `range` field): `filterFn_between`, `filterFn_betweenInclusive`, `filterFn_inNumberRange`, `filterFn_inDateRange`
- Array (default multiple `select` field): `filterFn_arrHas`, `filterFn_arrIncludes`, `filterFn_arrIncludesAll`, `filterFn_arrIncludesSome`
- Emptiness: `filterFn_empty`, `filterFn_notEmpty`
- `constructFilterFn` to build custom functions

### Fuzzy filtering

Opt-in and tree-shakable from `@tylertech/forge-table/data-table/features/fuzzy`:

- `fuzzyFilter`: ranks the cell value against the filter text with `@tanstack/match-sorter-utils`; works as a column filter or a global filter function.
- `fuzzySort`: a `sortFn` that orders by rank (best match first), falling back to alphanumeric.
- `@tanstack/match-sorter-utils` is an optional peer dependency. Client mode only.

### Filter events

`forge-data-table-filter` (detail: `ColumnFiltersState`) fires with `manual`; `forge-data-table-filter-fn-change` reports which function was chosen.

---

## Faceting

Facets list a column's unique values with row counts in the filter menu, below the filter functions.

| Field                                   | Description                                                                                                                                               |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ColumnDef.facet`                       | `true` or `{ label, limit }`. Needs `filterable`. Shows the facet menu items as checkboxes with counts in badges and "N more". Empty values are excluded. |
| `ColumnDef.facetSort`                   | `'count'` (default), `'name'` or a comparator over `{ value, label, count }`. Stable.                                                                     |
| `ColumnDef.getUniqueValues(row, index)` | Values a row counts for (compare with `===`). Also the bucketing mechanism and the grouping value. The default reads each array item and `Date` by time.  |

Behavior:

- Choosing values keeps rows that have any of them; combines with the filter function and other columns' facets (OR within a column, AND across).
- A column's facet counts are narrowed by its own filter function and other columns' selections, but not its own facet selections.
- Selections that no longer match any row stay listed with a count of 0 so they can be unchosen.
- Chosen values live in `columnFilters` as an entry with id `__facet__:<columnId>`.
- `getColumnFacets(columnId)` and `getGlobalFacets()` return `{ rows, values: { value, label, count }[], minMax? }` for any column. `minMax` is `[min, max]` of the column's numeric values (dates as times) among `rows`, for range filters, and `undefined` when there are none.
- `facetSource` (`{ uniqueValues(columnId) => [value, count][] | undefined, minMax?(columnId) => [min, max] | undefined }`, `__global__` for global facets) supplies server-side facets. In server mode `minMax` is `undefined` unless the source supplies it.

---

## Global filter and search

| API                                        | Description                                                                                                                                               |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `globalFilter(value)`                      | Filters rows by text across searchable columns; `''` clears. Works with `filterable` off and before the first render.                                     |
| `filter`                                   | Global filter functions (same forms as `ColumnDef.filter`; `field` ignored). First is default. Default is case-insensitive `includesString`.              |
| `setGlobalFilterFn(index)`                 | Chooses a function from `filter`.                                                                                                                         |
| `globalFilterFnIndex`                      | Getter for the chosen function.                                                                                                                           |
| `ColumnDef.canGlobalFilter`                | `false` excludes a column; `true` includes one with non-text values. By default a column takes part when its first non-empty value is a string or number. |
| `forge-data-table-global-filter`           | Detail is the text (`''` when cleared).                                                                                                                   |
| `forge-data-table-global-filter-fn-change` | Detail `{ filterFn, index }`.                                                                                                                             |

The global filter combines with column filters (a row must pass both). Add `forge-data-table-search` for a UI.

---

## Row selection

| Property          | Attribute           | Type                              | Default | Description                                                                                         |
| ----------------- | ------------------- | --------------------------------- | ------- | --------------------------------------------------------------------------------------------------- |
| `rowSelection`    | `row-selection`     | `'off' \| 'single' \| 'multiple'` | `'off'` | Selection mode.                                                                                     |
| `subRowSelection` | `sub-row-selection` | `boolean`                         | `true`  | Whether selecting a row also selects its sub rows (`getSubRows`). Set `false` through the property. |

- A selection column with checkboxes (header select-all in `multiple` mode, which selects every filtered row, not only the page).
- Selection is by row id (`getRowId`), so ids on other pages stay selected in server mode.
- Group rows get a tri-state checkbox over their data rows in `multiple` mode.
- Emits `forge-data-table-row-select` (detail: `RowSelectionState`).
- With `allowRowClick`, clicking a row toggles its selection.
- The toolbar's `select` toggle switches between `multiple` and `off` and shows an "N selected" summary with a `selection-actions` slot.

### Row pinning

Pins rows to the top or bottom of the table so they stay in view while the other rows scroll. Registered by the `row-pinning` feature entry point (`@tylertech/forge-table/features/row-pinning`), which a table needs once a row is pinned or `getRowCanPin` is set.

| Property / method               | Attribute          | Type                                  | Default | Description                                                                                                    |
| ------------------------------- | ------------------ | ------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------- |
| `rowPinning`                    | getter             | `{ top: string[]; bottom: string[] }` |         | The ids of the pinned rows, in the order they were pinned.                                                     |
| `pinRow(id, 'top' \| 'bottom')` |                    |                                       |         | Pins a row, or moves it between regions. Ignored for unknown rows, group rows and rows `getRowCanPin` rejects. |
| `unpinRow(id)`                  |                    |                                       |         | Unpins a row.                                                                                                  |
| `setRowPinning(state)`          |                    |                                       |         | Sets both lists. Ids are not validated; an id in both lists is pinned to the top.                              |
| `getRowCanPin`                  | no attribute       | `(row, index) => boolean`             |         | Which rows `pinRow()` accepts. Group rows never can be pinned.                                                 |
| `keepPinnedRows`                | `keep-pinned-rows` | `boolean`                             | `true`  | Keeps a pinned row when the filters or the page leave it out. Set `false` through the property.                |

- Pinned rows are rendered in a `tbody` of their own (`tbody.pinned-top-tbody`, `tbody.pinned-bottom-tbody`, part `pinned-tbody`; each row has the `pinned-tr` part, the `pinned-row` class and `data-pinned`) that sticks to the edge of `.table-container`. With `stickyHeader` or `stickyFooter` they stick below the header and above the footer (the element measures them). The background is the `--forge-data-table-pinned-row-background` token.
- They are outside the sorting, grouping and page: sorting leaves them in pin order, and a pinned row is not in the page or virtualized rows it came from. With `keepPinnedRows` a row that is filtered out or on another page stays; without it a pinned row shows only while it is in the current page.
- Emits `forge-data-table-row-pinning` (detail: `{ top, bottom }`) when the state changes. Pinned ids are kept across new `data`, like selection; with `manual` a pinned row shows only while it is in the loaded `data`.
- Pinned rows select, click and expand like other rows, but have no detail row and their cells cannot be part of a cell selection. Their sub rows stay among the other rows.
- `aria-rowindex` numbers the rows pinned to the top first, then the rows of the table, then the ones pinned to the bottom, and `aria-rowcount` counts them (a pinned row that also passes the filters is counted twice in a paginated table, so the count can be higher than the rows there are).
- CSV export and print list the rows pinned to the top first and the ones pinned to the bottom last.
- The table has no pin control of its own: use `pinRow()` and `unpinRow()` from an action cell or a row menu.

---

## Cell selection and clipboard

| Property                     | Attribute        | Type                              | Default | Description                                                         |
| ---------------------------- | ---------------- | --------------------------------- | ------- | ------------------------------------------------------------------- |
| `cellSelection`              | `cell-selection` | `boolean`                         | `false` | Enables cell selection, independent of row selection.               |
| `enableCellSelection`        | no attribute     | `boolean \| (cell) => boolean`    | `true`  | Which cells can be selected. A column's `enableCellSelection` wins. |
| `getSelectionClipboardValue` | no attribute     | `(data: unknown[][][]) => string` | CSV     | Converts selected cells to clipboard text.                          |

- Click to select, Shift+click or drag to select a range, Ctrl/Cmd to add or remove ranges.
- Keyboard: arrows move, Shift+arrows extend, Ctrl/Cmd+A selects all, Escape clears, Ctrl/Cmd+C copies. Roving `tabindex`.
- Dragging past an edge auto-scrolls `.table-container`.
- Editable columns, `stopRowClickPropagation` columns, the selection column and the expander column are unselectable unless the column opts in.
- The `<table>` becomes `role="grid"` with `aria-multiselectable`, and cells get `aria-selected`.
- Methods: `selectCellRange(range, { mode?: 'replace' | 'include' | 'exclude' })` and `getSelectedCellRangesData()` (`[region][row][column]` of accessor values in display order).
- Emits `forge-data-table-cell-select`. The selection clears when the rows change.

### Cell spanning

Merges cells: adjacent rows of a column that have the same value become one cell (`spanRows`), and a cell can take the place of the cells after it in its row (`spanColumns`). Registered by the `cell-spanning` feature entry point (`@tylertech/forge-table/features/cell-spanning`), which a table needs once a column sets `spanRows` or `spanColumns`.

| Option               | On                             | Type                              | Description                                                                                                                                                                                     |
| -------------------- | ------------------------------ | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `spanRows`           | `ColumnDef`                    | `boolean \| (context) => boolean` | `true` merges adjacent rows with the same value (`Object.is`, empty values never merge). A function decides whether `row` joins the run that starts at `anchorRow` (it may merge empty values). |
| `spanColumns`        | `ColumnDef`                    | `number \| (context) => number`   | How many columns the cell spans in a row, in display order. `Infinity` is the rest of the columns before the next pinned region.                                                                |
| `enableCellSpanning` | `ColumnDef`                    | `boolean`                         | `false` keeps the column out of spanning, whatever its options and the other columns say.                                                                                                       |
| `enableCellSpanning` | table (`enable-cell-spanning`) | `boolean` (default `true`)        | `false` shows every cell on its own.                                                                                                                                                            |

- Spans follow the rows that are displayed, so sorting, filtering and paging only change which rows are next to each other. Sort by the column (or order the data) to put equal values together. A run never crosses a page, the boundary of pinned rows, a group row or a change of depth in sub rows, and a column that is grouped does not merge.
- A span never crosses the boundary of the pinned columns. The cells it covers are not rendered; the merged cell carries `rowspan` and `colspan`. Group rows are never spanned.
- A run with a detail row open inside it (not after its last row) is not merged until the row is collapsed, because the detail row is one cell as wide as the table and cannot go around a merged cell.
- Cell selection: ranges grow to include whole merged cells, arrow keys move across a merged cell in one step, and a merged cell is selected as one cell. Clipboard text and CSV export keep the real value of every cell, merged or not, so nothing is blank.
- While `virtualized` is on, `spanRows` is ignored (rows are positioned one by one, and a cell cannot reach into another row) and the table logs one error naming each column; `spanColumns` works, with `aria-colspan`. With `virtualizedColumns`, a spanning cell is rendered when any column it covers is in view, even if its own column is not, and covers the columns of it that are rendered.

---

## Row expansion, detail rows and sub rows

A row is expandable when it has sub rows, a detail, or slotted content. There is no `expandable` property.

| Property                                                   | Type                   | Description                                                                           |
| ---------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------- |
| `getSubRows(row, index)`                                   | `TData[] \| undefined` | Child rows, shown as ordinary rows when expanded (no tree indentation yet).           |
| `getRowHasDetail(row, index)`                              | `boolean`              | The row has a detail row.                                                             |
| `getRowDetail(row, index)`                                 | `HTMLElement`          | The detail element. Without it, content slotted in `expanded:row-<rowId>` is used.    |
| `getRowCanExpand(row, index)`                              | `boolean`              | The row can expand although its children or detail are not loaded yet (lazy loading). |
| `alwaysShowExpanderColumn` / `always-show-expander-column` | `boolean`              | Keep the expander column when no loaded row can expand.                               |
| `expanded`                                                 | getter                 | `ExpandedState`: row ids to `true`, group rows included.                              |

- A leading expander column with a toggle button appears automatically.
- Double click on a group row or an expandable data row toggles it (ignored on interactive content).
- Detail rows render a full-width `<tr part="body-tr tr detail-tr">` that is created once per expansion and preserved across renders. Not rendered when `virtualized`, unless `variableRowHeight` is on.
- Emits `forge-data-table-expand` on changes. In server mode, expansion survives new `data` (by row id); in client mode TanStack resets it when rows recompute.

---

## Row grouping

| Property            | Attribute             | Type       | Default | Description                                  |
| ------------------- | --------------------- | ---------- | ------- | -------------------------------------------- |
| `grouping`          | no attribute          | `string[]` | `[]`    | Column ids to group by, outermost first.     |
| `singleGroupColumn` | `single-group-column` | `boolean`  | `false` | Show grouped columns as one "Groups" column. |

- `ColumnDef.groupable` adds a "Group" checkbox to the column menu; setting `grouping` groups regardless.
- Group rows are collapsed until expanded, show the label, row count and toggle, and show the aggregate in columns with `aggregate`.
- Grouped columns move to the start (after the selection column) by default. With `singleGroupColumn` they are replaced by one column, indented by depth, shown only while grouped.
- Groups can be nested; `getUniqueValues` can bucket values (rows group by the first value, with an empty group when none).
- Group rows are not clickable, have `aria-label` of `{column header}: {label}`, and have a `group-tr` part.
- Emits `forge-data-table-grouping` when grouping changes through the column menu.
- Grouping covers loaded rows only (client feature). CSV export and print still include each grouped row.

---

## Aggregation and footer

- `ColumnDef.footer`: a string, a `Formatter` for the aggregate, or a function `({ column, table, header }) => content`. Use `column.getAggregationValue()` for the aggregate, `column.id` for the column id and `table.getFilteredRowModel().rows` for the rows (`row.original` is the data).
- `ColumnDef.aggregate`: `'count' | 'extent' | 'first' | 'last' | 'max' | 'mean' | 'median' | 'min' | 'sum' | 'unique' | 'uniqueCount'` or a TanStack aggregation function.
- The aggregate is computed over filtered rows, ignoring pagination, and is the footer unless `footer` is a string or function. Aggregating columns right-align and use the column's format attribute.
- Columns with a `format` (or a `Formatter` `cell`) aggregate raw values, then format the result (each end of an `extent` range). `count`, `uniqueCount` and custom functions are not formatted.
- Group rows show the group's aggregate in the same column, formatted by the `aggregatedCell` `Formatter`, or the `format` (or `Formatter` `cell`). An `aggregatedCell` string or function replaces it, and a function also works on a column without `aggregate`.
- `aggregates` (by column id, raw values) supplies totals the table cannot compute from one page. With `manual`, a column without a supplied value has an empty footer.
- `stickyFooter` / `sticky-footer` keeps the footer in view.

---

## Pagination

| Property               | Attribute                | Type                      | Default      | Description                                                                                                                                                  |
| ---------------------- | ------------------------ | ------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `paginate`             | `paginate`               | `boolean`                 | `false`      | Shows rows one page at a time.                                                                                                                               |
| `paginateExpandedRows` | `paginate-expanded-rows` | `boolean`                 | `true`       | `false`: expanded sub rows do not count toward the page size, so a page is the top level rows plus the sub rows of the expanded ones. Ignored with `manual`. |
| `rowCount`             | `row-count`              | `number`                  | loaded rows  | Total rows across all pages (manual mode).                                                                                                                   |
| `pagination`           | getter                   | `{ pageIndex, pageSize }` | page size 25 | Current page state.                                                                                                                                          |

- Add a `forge-paginator` as a direct child with `slot="paginator"`. The table adopts its `page-size`, then keeps `total`, `page-index` and `page-size` in sync. The table does not import `forge-paginator`; the app does.
- Pages are cut from sorted, filtered, grouped and expanded rows, so group rows and expanded rows count toward the page size.
- Returns to the first page when rows, filters or sort change.
- A short last page is padded with a blank row so the table height stays constant (not for empty, full or virtualized tables).
- Emits `forge-data-table-pagination` on every actual change.
- CSV export, print and aggregates ignore pagination.
- `aria-rowcount` and `aria-rowindex` reflect the full table.

---

## Virtualization

| Property             | Attribute             | Type      | Default |
| -------------------- | --------------------- | --------- | ------- |
| `virtualized`        | `virtualized`         | `boolean` | `false` |
| `variableRowHeight`  | `variable-row-height` | `boolean` | `false` |
| `virtualizedColumns` | `virtualized-columns` | `boolean` | `false` |

- Only rows in view are rendered, using TanStack Virtual with an overscan of 5. The row count follows the row model, so grouping and expansion are supported.
- A focused row stays rendered when scrolled out of view.
- The table container needs a constrained height to scroll.
- Rows have the fixed height of a normal or dense row, so detail rows are not rendered, unless `variableRowHeight` is on. `aria-rowcount` and `aria-rowindex` are set.
- Cell selection scrolls the target row into view.
- `variableRowHeight` measures the rendered rows, so a row is as tall as its content (a normal or dense row is the least) and rows can have different heights. A row that grows or shrinks later (content loads, a column is resized) moves the rows below it, and the size measured for a row stays with it through sorting, filtering and expanding. It also renders the detail rows of expanded rows (`getRowDetail`, or `expanded:row-<id>` slot content), each measured apart from its row, and the sub rows and group rows of expanded rows are measured like any other row. The height of the body is an estimate (the height of a normal or dense row) for rows that have not been rendered yet.
- Cells of a virtualized row size to their content, so content only wraps in a column that has a width: a `resizable` or pinned column.
- `virtualizedColumns` renders only the columns in view (and two either side), for tables with many columns. It works with or without `virtualized` rows. Every column then has a fixed width (its `width`, 172px by default, or its resized size), because the table has to know where the columns it does not render are; a spacer cell of their combined width stands in for each run of them. Pinned columns, the row selection, expander and groups columns, the column with focus and the column of the cell selection's tab stop are always rendered. `aria-colcount` and `aria-colindex` are set. Column group headers are clipped to the columns in view. The table container needs a constrained width to scroll.
- Cell selection keyboard navigation scrolls to a column that is not rendered, and a range can cover columns that are not rendered. `exportToCsv()`, `print()`, `getVisibleLeafColumns()` and the column tool panel use every column. Fit content measures only the cells that are rendered. Cells of a `useTemplateSlot` column that scroll out of view remove their light DOM content, which is created again when they come back.

---

## Server-side data

Client mode (default) takes every row and sorts, filters, groups and paginates itself. Server mode has the app supply the processed page and own sorting, filtering and pagination (`manual`).

| Property          | Description                                         |
| ----------------- | --------------------------------------------------- |
| `manual`          | Bypass the client sort, filter and pagination.      |
| `rowCount`        | Total rows for the paginator and `aria-rowcount`.   |
| `getRowId`        | Needed so selection and expansion survive new data. |
| `aggregates`      | Server-computed footer values.                      |
| `facetSource`     | Server-computed facets and `select` filter options. |
| `busy`            | Shows skeleton rows while loading.                  |
| `loadData(query)` | Callback alternative to wiring the events (below).  |

### `loadData`

`(query: LoadDataQuery) => LoadDataResult | Promise<LoadDataResult>`

- **Query**: `{ sorting, columnFilters, globalFilter, pagination, signal }`. `signal` is an `AbortSignal` aborted when a newer request replaces it, `loadData` is replaced or removed, or the table disconnects.
- **Result**: `{ data, rowCount?, aggregates?, facetSource? }`. Optional keys not present keep their value; present keys (even `undefined`) overwrite.
- Called on first connect, sort, filter, global filter and pagination changes (coalesced to one call per microtask), reconnect and `reload()`.
- Sets `busy` while loading, drops stale results, and on a throw dispatches `forge-data-table-load-error` (detail: the error) and keeps the rows.
- Setting `loadData` makes the table manual; events are still dispatched. Removing it aborts a pending request and clears `busy`.
- With `manual`, sort, filter and global filter changes send the table back to page 0 (one `forge-data-table-pagination` event, only if the page changed).
- Grouping, select-all, Ctrl/Cmd+A, virtualization, `exportToCsv()` and `print()` only cover loaded rows. Server-side grouping is out of scope. `fuzzyFilter` and `fuzzySort` are client only.

---

## Loading, empty and busy states

| Property | Attribute | Description                                                                                                                                                                                                                                 |
| -------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `busy`   | `busy`    | Replaces rows with 10 skeleton rows (select and expander columns stay empty), sets `aria-busy` on the table, hides the empty state. The header, footer, column widths and pinning stay. Announces "Table finished loading" when turned off. |

- **Empty state**: "There are no rows to display", or "No rows match your filter" with a **Clear filters** button when a filter is active.
- Skeleton widths vary where the browser supports CSS `random()`.

---

## Row interaction

| Property        | Attribute         | Description                                                                                            |
| --------------- | ----------------- | ------------------------------------------------------------------------------------------------------ |
| `allowRowClick` | `allow-row-click` | Enables clicking rows that have a `forge-default-action` element, can be selected, or can be expanded. |

- Clicking dispatches `forge-data-table-row-click` (detail `{ data, index }`), then clicks the default action element, else toggles selection, else toggles expansion.
- Clicks on interactive content (buttons, checkboxes) are ignored; so are columns with `stopRowClickPropagation`.
- Clickable rows get pointer cursor and a Forge state layer. Rows have no role and are not focusable, so keyboard users use the default action element, checkbox or expander.

---

## Layout and appearance

| Property       | Attribute       | Type      | Default | Description                         |
| -------------- | --------------- | --------- | ------- | ----------------------------------- |
| `striped`      | `striped`       | `boolean` | `false` | Alternating row backgrounds.        |
| `hover`        | `hover`         | `boolean` | `false` | Highlight rows on hover.            |
| `dense`        | `dense`         | `boolean` | `false` | Denser rows (32px instead of 48px). |
| `bordered`     | `bordered`      | `boolean` | `false` | Cell borders.                       |
| `stickyHeader` | `sticky-header` | `boolean` | `false` | Header stays in view.               |
| `stickyFooter` | `sticky-footer` | `boolean` | `false` | Footer stays in view.               |

Styling is through CSS custom tokens and shadow parts (see [Slots, parts and tokens](#slots-parts-and-tokens)).

---

## Export and print

- `exportToCsv(filename?)` downloads a UTF-8 CSV with BOM. It contains visible data columns in display order (so it follows column order, visibility, renames and pinning) and the sorted and filtered data rows without group rows. Columns with a `format` (or a `Formatter` `cell`) export formatted text, and `cell` functions are ignored. Selection, expander and action columns are skipped.
- `print(title?)` opens the browser's print dialog for the same columns and rows as a static table (aligned by `ColumnDef.align`), so a virtualized table prints in full. The optional title is a heading and the document title.
- Both do nothing before the first render and only cover loaded rows.
- The toolbar's `export` and `print` buttons call these.

---

## Accessibility

- The inner `<table>` carries native semantics (`role="grid"` with `aria-multiselectable` while `cellSelection` is on); the host has no role. Header cells set `scope`.
- `ariaLabelledByElements` and `ariaDescribedByElements` on the host are forwarded to the `<table>`. The toolbar's title slot and the caption use them.
- Each row has an `aria-label` from `getRowName` and an id so cell controls (rating, meter, inputs, select checkbox, expander, action buttons) are labelled `{row name} {column header}`. This does not apply to `useTemplateSlot` cells.
- Sorting is keyboard accessible (`aria-sort`, `role="button"`, Enter/Space).
- `aria-rowcount` and `aria-rowindex` are set when `virtualized` or `paginate` is on.
- `aria-busy` while busy, and a live announcement when loading finishes.
- Group rows have an `aria-label` of `{column header}: {label}`.
- Cell selection provides grid keyboard navigation (roving `tabindex`). Roving header navigation is not built yet.

---

## Toolbar (`forge-data-table-toolbar`)

Connect with `table` (id of a table in the same root) or assign `tableElement`.

| Property       | Attribute    | Description                                                                                             |
| -------------- | ------------ | ------------------------------------------------------------------------------------------------------- |
| `table`        | `table`      | Id of the data table.                                                                                   |
| `tableElement` | no attribute | The table element.                                                                                      |
| `features`     | `features`   | Comma-separated buttons: `columns`, `export`, `filter`, `print`, `reload`, `search`, `select`, `tools`. |

- `export`, `print`, `reload`: call `exportToCsv()`, `print()` and `reload()`.
- `select`, `filter`: toggle buttons for `rowSelection` (`multiple`/`off`) and `filterable`.
- `columns`: a menu with "Show all" and a checkbox per hideable column.
- `tools`: toggles the connected tool panel's `hidden` attribute.
- `search`: reserved, no behavior yet.
- Shows an "N selected" summary and the `selection-actions` slot while rows are selected.
- Slot `title` labels the table through `ariaLabelledByElements`.

---

## Search (`forge-data-table-search`)

A `forge-text-field` with a search icon that calls the table's `globalFilter()`.

| Property       | Attribute    | Default | Description                                                        |
| -------------- | ------------ | ------- | ------------------------------------------------------------------ |
| `table`        | `table`      |         | Id of the data table.                                              |
| `tableElement` | no attribute | `null`  | The table element.                                                 |
| `debounce`     | `debounce`   | `0`     | Milliseconds after the last keystroke. Set it for `manual` tables. |

- Follows `forge-data-table-global-filter` so it empties when the filter is cleared elsewhere.
- Shows a dropdown to choose the function when the table's `filter` has more than one.

---

## Caption (`forge-data-table-caption`)

A note in the default slot that becomes the table's accessible description. Connected through `table` or `tableElement`. It removes itself from the table's `ariaDescribedByElements` on disconnect, leaving other captions in place.

---

## Tool panel (`forge-data-table-tool-panel`)

A `forge-card` with a vertical icon tab bar. Connected through `table` or `tableElement`. Tools: `columns` (implemented) and `filters` (tab exists, no panel yet).

Columns tab:

- Search field filtering the column tree by label (never changes visibility).
- "Select all" checkbox (checked or indeterminate over hideable leaves).
- `forge-tree` of columns with checkboxes bound to visibility; groups cascade; `hideable: false` columns stay visible.
- Drag-and-drop or keyboard reorder within a group, written through `setColumnOrder()` (reordering is off while searching).
- Sorting section (while `sortable` and a column can sort): sorted columns in priority order with direction toggles and clear buttons, and an "Add column" menu limited by `maxMultiSortColCount` (or 1 when `multiSort` is off).
- Updates on column, visibility, order, sort and sort config events.

---

## Column menu (`forge-data-table-column-menu`)

An icon button and `forge-dropdown-menu` for one column. Right-clicking a header opens it as a context menu. Items the column or table does not allow are omitted.

| Item                                 | Applies directly          | Event                                 |
| ------------------------------------ | ------------------------- | ------------------------------------- |
| Move left / right                    | Yes                       |                                       |
| Sort (ascending, descending, unsort) | Yes                       |                                       |
| Hide                                 | Yes                       |                                       |
| Pin (start, end) / Unpin             | Yes                       |                                       |
| Group (checkbox)                     | Yes (needs `groupable`)   | `forge-data-table-grouping`           |
| Rename (needs `renamable`)           | No                        | `forge-data-table-column-menu-action` |
| Fit content (needs resizable)        | Handled by the table      | `forge-data-table-column-menu-action` |
| Filter function and facets           | Menu button in the header |                                       |

`forge-data-table-column-menu-action` has detail `{ columnId, action }` with `action` one of `move-left`, `move-right`, `sort-ascending`, `sort-descending`, `hide`, `pin`, `unpin`, `fit-content`, `rename`.

---

## Events reference

All events bubble and are composed.

| Event                                      | Detail                          | Fires when                                                     |
| ------------------------------------------ | ------------------------------- | -------------------------------------------------------------- |
| `forge-data-table-sort`                    | `SortingState`                  | Sort changes (header, menu, tool panel, `setSorting`).         |
| `forge-data-table-sort-config-change`      | none                            | `sortable`, `multiSort` or `maxMultiSortColCount` change.      |
| `forge-data-table-filter`                  | `ColumnFiltersState`            | Column filters or facets change (`manual` only reports).       |
| `forge-data-table-filter-fn-change`        | `{ columnId, filterFn, index }` | A column's filter function is chosen. Before the filter event. |
| `forge-data-table-global-filter`           | `string`                        | The global filter text changes.                                |
| `forge-data-table-global-filter-fn-change` | `{ filterFn, index }`           | Global filter function chosen or `filter` set.                 |
| `forge-data-table-pagination`              | `{ pageIndex, pageSize }`       | The page or page size really changes.                          |
| `forge-data-table-expand`                  | `ExpandedState`                 | Expanded rows change.                                          |
| `forge-data-table-row-pinning`             | `{ top, bottom }`               | The pinned rows change.                                        |
| `forge-data-table-grouping`                | `string[]`                      | Grouping changes through the column menu.                      |
| `forge-data-table-row-select`              | `RowSelectionState`             | Row selection changes.                                         |
| `forge-data-table-row-click`               | `{ data, index }`               | A clickable row is clicked (`allowRowClick`).                  |
| `forge-data-table-cell-select`             | `CellSelectionState`            | Cell selection changes (not when it stays empty).              |
| `forge-data-table-column-visibility`       | `ColumnVisibilityState`         | Visibility changes.                                            |
| `forge-data-table-column-order`            | `string[]`                      | Order changes.                                                 |
| `forge-data-table-columns-change`          | none                            | `columns` changed (signals the tool panel).                    |
| `forge-data-table-column-rename`           | `{ columnId, header }`          | A header rename is committed.                                  |
| `forge-data-table-load-error`              | the error                       | `loadData` throws or rejects.                                  |
| `forge-data-table-column-menu-action`      | `{ columnId, action }`          | A column menu action is chosen.                                |

`forge-paginator-change` also bubbles out of the table; the table has already applied it, so canceling it does not stop the page change.

---

## Methods reference

| Method                                                           | Description                                                |
| ---------------------------------------------------------------- | ---------------------------------------------------------- |
| `hideColumn(id)`, `showColumn(id)`, `toggleColumnVisibility(id)` | Change column visibility.                                  |
| `setColumnOrder(ids)`                                            | Set the column order (works whether or not `reorderable`). |
| `setSorting(sorting)`                                            | Set the sort.                                              |
| `pinRow(id, position)`, `unpinRow(id)`, `setRowPinning(state)`   | Pin rows to the top or bottom of the table.                |
| `globalFilter(text)`                                             | Set the global filter text.                                |
| `setGlobalFilterFn(index)`                                       | Choose a global filter function.                           |
| `selectCellRange(range, options?)`                               | Select cells programmatically.                             |
| `getSelectedCellRangesData()`                                    | Values of the selected cells.                              |
| `getColumnFacets(columnId)`, `getGlobalFacets()`                 | Facet rows and values.                                     |
| `exportToCsv(filename?)`                                         | Download CSV.                                              |
| `print(title?)`                                                  | Open the print dialog.                                     |
| `reload()`                                                       | Re-run `loadData`.                                         |

Read-only getters: `sorting`, `columnFilters`, `pagination`, `expanded`, `globalFilterFnIndex`.

---

## Slots, parts and tokens

**Slots on `forge-data-table`**: `paginator` (a direct child `forge-paginator`), `col-<columnId>:row-<rowId>` (custom cell content) and `expanded:row-<rowId>` (row detail content).

**Shadow parts**: `head-tr`, `head-cell`, `head-cell-container`, `head-cell-content`, `sort-index`, `body-tr`, `body-cell`, `body-cell-content`, `tfoot-tr`, `tfoot-cell`, `footer-cell-content`, `tr`, `cell`, `cell-content`, `group-tr`, `group-toggle`, `detail-tr`, `empty-state`, `empty-state-tr`, `empty-state-cell`, `paginator`, `page-filler`, `skeleton`, `skeleton-tr`, `skeleton-cell`.

**Tokens**: each element has `_tokens.scss` and `_token-utils.scss`. The data table's tokens are named `--forge-data-table-*`; the toolbar, caption, search and tool panel keep `--forge-table-*`.

---

## Known limitations

- Roving header keyboard navigation in grid mode (`cellSelection`) is not built.
- No tree indentation for sub rows.
- No range (min/max) faceting.
- Server-side grouping is out of scope.
- The tool panel's `filters` tab and the toolbar's `search` feature have no behavior yet.
- `fuzzyFilter` and `fuzzySort` work only in client mode.
- Detail rows are not rendered when `virtualized`, unless `variableRowHeight` is on, and they are not counted by `aria-rowcount`.
- Pinned rows have no detail row, cannot be part of a cell selection, and are positioned at the constant row height when `virtualized`.
- `spanRows` is ignored when `virtualized` (one `console.error` per column), and a run of merged rows is not merged while a detail row is open inside it.
- `virtualizedColumns` needs a fixed width for every column, so columns cannot size to their content, and its skeleton body, detail rows and empty state are not windowed.
- The page filler is an estimate from constant row heights, so rows taller than 48px (32px dense) make page heights differ.
- `useTemplateSlot` cells are not labelled through `aria-labelledby` because it cannot cross shadow roots.
- The package is private and not published.
