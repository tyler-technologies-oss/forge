# ADR-0005: Adopt the remaining TanStack Table capabilities in forge-data-table

## Status

Accepted and implemented (2026-12-03). All six stages are done.

## Context

`forge-data-table` registers 13 of the 15 stock TanStack Table v9 features (ADR-0004). Two are not used: row pinning (`rowPinningFeature`) and cell spanning (`cellSpanningFeature`). It also leaves several options of the features it does use at TanStack's defaults, and it only virtualizes rows, with a fixed row height.

This ADR records the decisions that shape the work, so each stage can be built without revisiting them.

## Decisions

1. **`manualGrouping` is deferred.** ADR-0003 decision 2 (server-side grouping is out of scope) stands. Grouping, its aggregates and `loadData` keep working over the loaded rows only.
2. **Spanning when `virtualized` is on is within a row only.** Column spans (`spanColumns`) are honored. Row spans (`spanRows`) are ignored, because the virtualized body positions each `<tr>` absolutely and a cell cannot reach into another row. The table logs one `console.error` naming the column the first time it ignores a row span. A table that is not virtualized supports both. A span never crosses a pin boundary.
3. **Column virtualization keeps pinned columns rendered.** Pinned start and end columns, the row selection column and the expander column are always rendered, so the sticky offsets (sums of model sizes in the `<colgroup>`) stay valid. Only the unpinned columns are windowed.
4. **Every new option is opt-in and keeps today's behavior by default**, and every new feature goes through the ADR-0004 registration contract (a `FeatureName`, an entry point, a demand rule, capability fallbacks and a registration test).
5. **Boolean options that default to `true` follow `multiSortRemove`**: a boolean property with an attribute, set to `false` through the property.

## Stages

1. Option pass-throughs: `sortDescFirst`, `subRowSelection` (`enableSubRowSelection`), `paginateExpandedRows`, `filterFromLeafRows` and `maxLeafRowFilterDepth`, and the faceted min and max of a column.
2. Row pinning.
3. Dynamic row measurement in the virtualizer, including expanded detail rows.
4. Column virtualization.
5. Cell spanning.
6. Documentation and hardening.

Differences from this plan are recorded here as they happen.

## Implementation notes

Stage 1 (2026-12-03):

- New table properties: `sortDescFirst` (also `ColumnDef.sortDescFirst`), `subRowSelection`, `paginateExpandedRows`, `filterFromLeafRows` and `maxLeafRowFilterDepth`. `ColumnFacets` has `minMax`, and `FacetSource` has `minMax`.
- **`sortDescFirst` is unset by default, not `false`.** TanStack sorts numbers and dates descending first when the option is unset, and passing `false` overrides that, so the element only hands TanStack the option when it is set. `DataTableDef.sortDescFirst` follows `maxMultiSortColCount`: `undefined` clears it.
- **`filterFromLeafRows` and `maxLeafRowFilterDepth` recreate the `TableController`** when they change, because TanStack reads them inside the filtered row model's memo. The other three options take effect on the next render.
- The faceted min and max use TanStack's `createFacetedMinMaxValues` through the `filtering` entry (`facetedMinMaxValues` slot), which computes nothing until `getColumnFacets()` asks. In server mode (`manual`) a column has no range unless `facetSource.minMax` supplies it, like the unique values.
- `getFacetedMinMaxValues` reads the column's value as a number, not what `getUniqueValues` returns.

Stage 2, row pinning (2026-12-03):

- `rowPinningFeature` is registered by the `row-pinning` entry. New API: `rowPinning`, `pinRow`, `unpinRow`, `setRowPinning`, `getRowCanPin`, `keepPinnedRows` and `forge-data-table-row-pinning`. The pin state is the element's `_rowPinning`, and the write helpers do not need the TanStack feature, so `pinRow()` registers it on demand.
- Pinned rows render in sticky `tbody`s outside the paginated and virtualized rows. With `keepPinnedRows` they stay when filtered out or on another page, and in server mode they show only while they are in the loaded `data`.
- Pinned rows have no detail row, are not cell-selectable, and sit at the constant row height when virtualized.
- `aria-rowindex` numbers top-pinned rows first, then the table, then bottom-pinned rows. A pinned row that also passes the filters is counted twice in a paginated table's `aria-rowcount`. CSV and print list top-pinned rows first and bottom-pinned rows last.
- The table has no pin control of its own: an app calls `pinRow()`, for example from an `actionCell`. Pinning a row does not pin its sub rows.

Stage 3, dynamic row measurement (2026-12-03):

- `variableRowHeight` (attribute `variable-row-height`, `DataTableDef.variableRowHeight`) makes a virtualized table measure its rows. It is opt-in, and the fixed-height path is unchanged.
- The detail row of an expanded row is a virtual item of its own, not part of its row's item, because a `tbody` cannot wrap two `tr`s and a detail that loads later should move only the rows below it. Items are keyed `row:<id>` and `detail:<id>`, so a measured size follows its row through sorting, filtering and expanding. The key list is only handed to the virtualizer when it changes, because the virtualizer measures every item again when `getItemKey` changes.
- `data-index` is the virtual index. `aria-rowindex` and `scrollToRow()` use the row's position among the rows that are not pinned.
- Measuring turns on `useAnimationFrameWithResizeObserver`, which avoids "ResizeObserver loop" errors.
- Cells of a virtualized row size to their content, so content only wraps in a column that has a width (`resizable` or pinned). That is a limit of the existing virtualized layout and was not changed.
- Detail rows are still not rendered in a virtualized table with fixed row heights.
- Pinned rows (Stage 2) render outside the measured items, so they stay at a constant height. The two stages were merged together, and `measured-body.ts` builds its items from the rows that are not pinned.

Stage 4, column virtualization (2026-12-03):

- `virtualizedColumns` (attribute `virtualized-columns`, `DataTableDef.virtualizedColumns`) is opt-in and independent of `virtualized`: rows can be virtualized, columns can be, or both. It adds `sizing` to the registered features (prerequisite of `getSize()`).
- **Spacers carry `colspan` and a width, not just `colspan`** (a difference from the plan). Rows of a `virtualized` table are `display: flex`, which ignores `colspan`, so a run of skipped columns is one `td.column-spacer` with both. In a fixed layout table (rows not virtualized) the `<colgroup>`, which is always rendered while the option is on, decides the width and the `colspan` keeps the grid aligned.
- **Every column has a fixed width while it is on** (its `width`, or 172px, or its resized size), because the spacer widths and the scroll offsets are sums of model sizes. Content-sized columns are not possible with it.
- Always rendered, as decided in decision 3, plus the groups column, the column that has focus and the column of the cell selection tab stop. The last one is an addition: without it the grid has no `tabindex="0"` cell when the tab stop's column is scrolled away, and Tab cannot enter it.
- The virtualizer counts only the windowable columns, with `scrollMargin` (always rendered columns before them) and `scrollPaddingStart`/`End` (sticky pinned widths).
- Column group and footer headers are clipped to the rendered leaves. `aria-colindex` is set on every rendered cell and header (the first rendered leaf for a clipped group) and `aria-colcount` on the table.
- **`lightDomRender` removes its light DOM element when its cell goes away** (it became an `AsyncDirective`). Before, the host kept one element per cell that had ever rendered, which also affected `virtualized` rows. A disconnected host keeps its elements.
- Not windowed: the skeleton body, detail rows (they span every column) and the empty state. Resizing "Fit content" measures only the rendered cells, like it already does for rows.
- Open for Stage 5: spans must be computed over the rendered window (a span cell renders when any column it covers is rendered), which the plan helpers `planRowCells` and `planColumns` are the place for.

Stage 5, cell spanning (2026-12-03):

- `cellSpanningFeature` is registered by the `cell-spanning` entry (`FeatureName` `cellSpanning`). It is asked for when a leaf column sets `spanRows` or `spanColumns`. New API: `ColumnDef.spanRows`, `spanColumns`, `enableCellSpanning` and the table's `enableCellSpanning` (default `true`, a boolean property with an attribute like `multiSortRemove`, decision 5).
- Decision 2 as written: while `virtualized` is on, `spanRows` is ignored with one `console.error` per column and host, and `spanColumns` is honored. The error is based on the span index, so it names columns that produced a merge, not every column that sets the option.
- **A run of merged rows with an open detail row inside it is not merged** (an addition). The detail row is one cell as wide as the table, and the HTML table model has no way to place it around a rowspan cell, so the merge is dropped while the row is expanded and comes back when it is collapsed. A detail row below the last row of a run does not matter. Pinned rows have no detail rows and are not counted.
- A span cell in the end-pinned region sticks by the columns after the last column it covers; one in the start-pinned region takes the `pinned-edge` class of its last column. In the flex rows of a virtualized table a column span is as wide as the covered columns together, and has `aria-colspan`.
- Column spans are clipped to the columns that column virtualization renders, so a cell whose anchor column is scrolled out of view still renders when a column it covers is in view, with its content starting at the first rendered column.
- **CSV and clipboard text keep the real value of every cell**, merged or not (the plan said to pick repeat or blank): `buildCsv` reads accessor values per row and `getSelectedCellRangesData` is TanStack's, so nothing is blank and no value is lost when a `spanRows` function merges different values.
- Cell selection needs nothing of its own: TanStack's feature is merge-aware when both are registered (ranges grow to whole merged cells, navigation crosses a merge in one step).
- `memoizeRows` keeps a row only while the span index (and the positions of detail rows) are the same, because a row's spans depend on the rows around it.

Stage 6, documentation and hardening (2026-12-03):

- `FEATURES.md`, the package `CLAUDE.md` and the dev page cover every stage. The dev page options drawer has switches for pinned rows, variable row height, virtualized columns and cell spanning. Two statements that Stage 1 made untrue (no min/max faceting) were removed, and the known limitations list the spanning and column virtualization limits.
- `package.json` needed no change: the `./*` export resolves `features/row-pinning` and `features/cell-spanning` like every other entry.
- **The custom elements manifest had no attributes at all** (a difference from the plan, found while regenerating the VS Code data): the analyzer only reads Lit `@property` decorators with `litelement: true`, which the config did not set. It is on now, so `custom-elements.json` and `vscode.html-custom-data.json` list every attribute, not only the ones of this ADR.
- A table that imports no new entry point does not grow: the modules reachable from the main entry import no TanStack value except through the entries, and `column-virtualizer.js` (with TanStack Virtual) is loaded with `import()` the first time `virtualizedColumns` is on.
- `forge-react` and `forge-angular` have no `forge-data-table` proxy (their `forge-table` is the unrelated element of `@tylertech/forge`), so there is nothing to update.
