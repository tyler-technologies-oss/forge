# ADR-0004: Register TanStack features in forge-data-table only when they are used

## Status

In progress (2026-12-02). Milestones 1 and 2 are implemented, and Phase 2 (bundle size) has its first pass (see Implementation notes). Differences from the plan are listed under Implementation notes as they happen.

## Context

`forge-data-table` registers every TanStack Table v9 feature it could ever use in one static `tableFeatures({...})` call ([table-features.ts](../packages/forge-table/src/lib/data-table/table-features.ts)), whatever the table is configured to do.

Measured with `@tanstack/table-core` 9.3.1 (100,000 rows, 8 accessor columns, Node, separate processes so heap numbers are clean; core row model only, not rendering):

| Registered features                      | Core row model | Heap   |
| ---------------------------------------- | -------------- | ------ |
| Sorting + visibility (minimal)           | ~38 ms         | 55 MB  |
| + `columnFilteringFeature`               | ~75 ms         | 92 MB  |
| + `columnGroupingFeature`                | ~43 ms         | 72 MB  |
| Every feature the table registers        | ~82 ms         | 110 MB |
| Everything except filtering and grouping | ~38 ms         | 55 MB  |

Only `columnFilteringFeature` (two `makeObjectMap()`s per row) and `columnGroupingFeature` (one per row) allocate per row. Every other feature costs nothing measurable at runtime.

Bundle cost (esbuild, minified, gzip, TanStack part only): 4.7 KB for sorting + visibility against 20.1 KB for everything. Largest single features: cell selection 3.7 KB, pinning 2.1, sizing + resizing 1.9, row selection 1.8, aggregation 1.3, filtering + global filtering 1.0, expanding 0.8, pagination 0.6, grouping 0.5, ordering 0.5, faceting 0.3. The table's own modules for these features add roughly 15-20 KB gzip more (measured one module at a time, so approximate). The published ESM is unbundled with TanStack external, and `table-features.ts` imports every feature statically, so a consumer's bundler keeps all of it. Conditional registration alone does not shrink a bundle; Phase 2 does.

What an unregistered feature does at runtime (probed in Node):

- Row-model getters degrade safely: `getFilteredRowModel()`, `getGroupedRowModel()`, `getExpandedRowModel()` and `getPaginatedRowModel()` pass the rows through.
- Instance APIs throw: `row.getIsGrouped`, `row.getIsSelected`, `row.getCanExpand`, `cell.getCanSelect`, `column.getIsPinned`, `column.getSize`, `column.getCanResize`, `column.getCanFilter`, `table.getRowCount`, `table.getIsSomeColumnsPinned`.
- With no optional feature at all, `getHeaderGroups`, `getFooterGroups`, `getAllLeafColumns`, `getRowModel` and `row.getAllCells` still work, but `getVisibleLeafColumns`, `row.getVisibleCells`, `column.getCanSort`, `column.getIsSorted` and `table.setColumnOrder` throw.

The previous change made every state slice the table needs element-owned (including `columnSizing` and `columnResizing`), so the `TableController` can be rebuilt with a different feature set without losing sorting, selection, expansion, pagination, pinning or widths.

## Decisions

1. **The baseline is TanStack core only.** No optional feature is always registered. Sorting, visibility and ordering are ordinary features that something has to ask for.
2. **A feature is registered when something uses it.** The set is computed by `getRequiredFeatures(host)` from three sources, unioned:
   - **Properties and state.** `sortable` registers sorting; `filterable`, `filter`, active global filter text, a column with `filter` or `facet`, or `facetSource` register the filtering group (column filtering, global filtering, faceting); a non-empty `grouping`, a `groupable` column or `singleGroupColumn` register grouping; `aggregate` on a column or `aggregates` registers aggregation; `getSubRows`, `getRowHasDetail`, `getRowCanExpand`, `alwaysShowExpanderColumn`, slotted `expanded:row-*` content or grouping register expanding; `rowSelection !== 'off'`, `cellSelection` and `paginate` register their features; `resizable`, or pinning, registers sizing, and `resizable` registers resizing; a column with `pin` registers pinning; a non-empty `columnVisibility` registers visibility; `reorderable` or a non-empty `columnOrder` registers ordering.
   - **Column menu items.** Each item is opt-in, and the five column capabilities can be set on the table, for every column, or on a column. The column's own setting wins in either direction: `true` on a column offers it for that column only, and `false` keeps it out of a table that sets it. Unset everywhere means not offered.

     | Item        | Table                     | Column           | Registers         |
     | ----------- | ------------------------- | ---------------- | ----------------- |
     | Hide        | `hideable` (new)          | `hideable`       | visibility        |
     | Pin         | `pinnable` (new)          | `pinnable` (new) | pinning, sizing   |
     | Group       | `groupable` (new)         | `groupable`      | grouping          |
     | Rename      | `renamable` (new)         | `renamable`      | none              |
     | Fit content | `resizable`               | `resizable`      | sizing, resizing  |
     | Sort, Move  | `sortable`, `reorderable` | none             | sorting, ordering |

   - **Requests from companions that live outside the table.** `requestTableFeatures(table, owner, features)` and `releaseTableFeatures(table, owner)`, in a module-private registry (a `WeakMap` per table), not on the element's public API. The toolbar's `columns` feature requests visibility; the tool panel's columns tab requests visibility and ordering; the search field requests the filtering group. `export`, `print` and `reload` request nothing, because state-driven demand already covers what they read. Companions request what they use even when the menu would have registered it, so they never depend on that side effect.

3. **One function decides what a column's menu contains.** `getColumnMenuItems(column, table, host)` returns the ordered item ids. The menu renders from it, the table's demand computation reads it, and `header.ts` renders the menu element only when the list is not empty (the right-click handler is attached only then, too). A default table therefore renders no column menus. The function checks the opt-in before calling any TanStack `getCan*`, so it never calls an unregistered API.
4. **Per-column opt-in is resolved by helpers, not by re-mapping columns.** `isColumnHideable`, `isColumnPinnable`, `isColumnGroupable`, `isColumnRenamable` and `isColumnResizable` (column override first, then the table; renaming also needs a string header and leaves out the select, expander and groups columns). Re-mapping would run `#handleColumnsChange`, which resets renames, filter choices and sizing. `enableColumnResizing` becomes `resizable || some column has resizable: true`.
5. **The feature set is a cached, stable registry.** `createDataTableFeatures(set)` returns one `tableFeatures({...})` per distinct set (TanStack requires stable `features`). Slots are added only together with their prerequisites (`filterFns` with filtering, `aggregationFns` with aggregation, `facetedRowModel` with faceting, `groupedRowModel` with grouping, `expandedRowModel` with expanding, `paginatedRowModel` with pagination, `columnResizingFeature` with sizing, `globalFilteringFeature` with filtering). A changed set recreates the `TableController`, which the element already does for other options.
6. **The set only grows during a table's life.** Once a feature is registered it stays registered until `columns` is replaced (which rebuilds the table anyway), so the toolbar's select and filter toggles do not rebuild the table on every click. A released request does not unregister anything.
7. **`DataTableFeatures` stays the full static type.** Every `Table`, `Column`, `Cell` and `ColumnDef` type takes it as a generic at hundreds of sites, so the runtime registry is cast to it. The invariant is documented, and safety comes from `features/capabilities.ts`: helpers that check for the method first and fall back to the core behavior (`isGroupRow(row)`, `isRowSelected(row)`, `getVisibleLeafColumns(table)`, `getVisibleCells(row)`, `getColumnPin(column)`, `hasPinnedColumns(table)`, `getColumnSize(column)`, `isSorted(column)`, ...). Render-path code uses the helpers; code that only runs when a feature is on may call the TanStack API directly.
8. **Breaking changes are acceptable.** `@tylertech/forge-table` is `"private": true` and has never been published, as in ADR-0003. Hide and Pin stop being offered by default, and a default table has no column menus. New public properties: `hideable`, `pinnable`, `groupable` and `renamable` on the table, and `pinnable` on `ColumnDef` (`hideable`, `groupable`, `renamable` and `resizable` already were); they go into `DataTableDef` and `DATA_TABLE_DEF_KEYS`.
9. **`ColumnDef.hideable: false` keeps meaning "never hidden"**, including from the toolbar and the tool panel; `true` means the menu offers Hide. The toolbar's `columns` feature and the tool panel's columns tab are explicit opt-in surfaces: they list every column not marked `hideable: false` and request visibility themselves.

## Plan

### Milestone 1: registry and gating, sorting / visibility / ordering still always registered

1. **Spike.** Check that passing controlled `state` for slices of unregistered features does not throw in the adapter's `table_publishExternalState` or the atoms (if it does, build `state` from the registered slices only). Measure the cost of one rebuild when a feature is added after the first render.
2. **Registry and demand.** `features/feature-set.ts` (`FeatureName`, `getRequiredFeatures`, `createDataTableFeatures`) with a table-driven unit test; `table-features.ts` becomes the full set builder; `#checkRecreateTableController` also recreates on a changed set.
3. **Capability helpers.** `features/capabilities.ts`, and every render-path call listed in Implementation notes switched to it.
4. **Gate filtering and grouping first** (all of the runtime benefit), then aggregation, expanding, row selection, cell selection, pagination, sizing / resizing and pinning, one feature per commit, each with tests that enable it after first render and check that earlier state survives.

### Milestone 2: nothing is always registered

1. Drop sorting, visibility and ordering from the baseline, and add the core-only fallbacks to `capabilities.ts`.
2. `features/column-opt-in.ts`, `getColumnMenuItems`, and the `hideable`, `pinnable`, `groupable` and `renamable` properties.
3. `features/feature-requests.ts`, and requests from the toolbar, tool panel and search.
4. Update the stories, the MDX, the dev page and the test fixtures for the new defaults.
5. Update `packages/forge-table/CLAUDE.md`.

### Phase 2: bundle size (separate plan)

Split `table-features.ts` into per-feature modules and have the templates call feature hooks instead of importing feature code, so a consumer's bundler can drop what it does not use. Preferred model: explicit side-effect imports (`@tylertech/forge-table/data-table/features/pinning`), like the fuzzy-filter entry point and `import '@tylertech/forge/checkbox'`, with a dev-mode warning that names the missing import and an `all` entry. The alternative, automatic dynamic `import()`, needs no consumer change but makes the first render asynchronous and breaks "`await element.updateComplete` is enough" from ADR-0003.

## Verification

- A table-driven unit test of `getRequiredFeatures`.
- A browser test file that turns each feature on after the first render and checks that it works and that sorting, selection, expansion, page, pinned columns and a resized width survive the rebuild.
- A test that renders, sorts, selects, exports and prints a table with no optional features without throwing (Milestone 2).
- Tests that no menu element renders for a column with no items and that one appears when an opt-in is set at runtime (Milestone 2).
- The suite passes; the benchmark in Context is rerun and a default table lands near 55 MB per 100k rows.

## Risks

- A render-path call into an unregistered feature throws in a rare path. Mitigation: `capabilities.ts`, a core-only test, and optionally an ESLint rule against raw feature calls outside it.
- Companions that connect after the table's first render make the table rebuild once at startup (measured in the spike). If that is too expensive, requests that arrive before the first update can be batched into it.
- The static type claims more than the runtime registers. The invariant is documented in `packages/forge-table/CLAUDE.md` and enforced by the helpers.

## Implementation notes

**Milestone 1 (2026-12-02).** Implemented, with these differences from the plan:

- Spike: `table_syncExternalStateToBaseAtoms` skips any slice without a base atom (`if (!baseAtom) continue`), and the memo dependencies read the atoms with `?.`, so passing controlled `state` for slices of unregistered features is safe and `state` is not filtered by feature. The rebuild when a feature is added after the first render is the one the element already does for other options (111 ms for 30k sorted rows when it re-sorts); it was not measured separately for companions, which arrive in Milestone 2.
- `BASELINE_FEATURES` is sorting, visibility, ordering, pinning and sizing, not only the first three: the column menu offers Pin for every column today (`column.getCanPin()` defaults to true), so pinning and sizing stay registered until Milestone 2 makes the menu items opt-in.
- `getRequiredFeatures` adds expanding together with grouping (group rows expand through the expanded row model), and sizing together with resizing or pinning. A column that sets `getUniqueValues` also registers filtering, because `getColumnFacets()` is documented to work for any column.
- Gated, with their render-path reads moved to `features/capabilities.ts`: filtering (with global filtering and faceting), grouping, aggregation, expanding, row selection, cell selection, pagination and resizing. `getColumnFacets()` and `getGlobalFacets()` return `undefined` while the table has no filtering, and `getSelectedCellRangesData()` returns `[]` without cell selection.
- Verified on live tables (through the table the column menu is given): a default table has none of those eight, each property registers exactly its feature, and the suite was unchanged when this was written, with 30 tests failing because the column menu, tool panel and skeleton tests were stale. They are fixed, and the suite passes.
- Measured in Chromium: assigning 100,000 rows to a virtualized table and waiting for the paint takes about 34 ms with the gated registry and about 58 ms with everything forced on.
- Tests: `features/feature-set.test.ts` (the demand function) and `features/feature-registration.test.ts` (each feature turned on after the first render, state surviving the rebuild).

**Milestone 2 (2026-12-02).** Implemented, with these differences from the plan:

- `BASELINE_FEATURES` is empty. A table with nothing configured is TanStack core only, and no column menu is rendered for it.
- Sorting, visibility, ordering, pinning and sizing are demand-driven by properties (`sortable`, `reorderable`, `resizable` or a column's `resizable: true`, a column's `pin`), by state (a hidden column in `columnVisibility`, a non-empty `columnOrder`, `grouping`, `singleGroupColumn`, which also needs visibility for its groups column and ordering for the leading columns), by the menu items, and by requests. A column with `hidden: true` registers visibility through the `columnVisibility` that `#handleColumnsChange` derives from it.
- Pinning provides `row.getStartVisibleCells()`, `getCenterVisibleCells()` and `getEndVisibleCells()` (and the column equivalents) without visibility, while `row.getVisibleCells()` comes from visibility. The first cut of the fallback used `getAllCells()` and rendered pinned body cells in column order (the headers were right); `capabilities.ts` now orders by pin when visibility is absent.
- The table-level opt-ins reach the menu and the width helpers through the table's `meta` (`DataTableMeta.hideable`, `pinnable`, `resizable`), and the column-level ones through `ColumnDefMeta`, so no new properties go on the menu element and changing a table flag does not re-map the columns. `getColumnSizeStyles`, `getColumnWidthStyle`, the footer, the skeleton and the column group lost their `resizable` parameter and ask `isColumnResizable(column)`; `enableColumnResizing` is `resizable || some column sets resizable: true` (`isResizingEnabled`).
- `getColumnMenuItems(column, { reorderable })` is in `column-menu/items.ts`. The menu renders nothing when it is empty, and `header.ts` renders the element only for a column that has items.
- The toolbar (`columns` feature: visibility), the tool panel (visibility and ordering) and the search field (filtering group) call `requestTableFeatures` when they observe a table and `releaseTableFeatures` when they stop. A feature that a released request asked for stays registered.
- Measured in Chromium (30,000 sorted rows, paginated): a plain update after the first render takes about 5 ms, and a toolbar with the `columns` feature connecting after the first render takes about 87 ms, once, because it adds visibility and the table rebuilds its row models. A companion that connects before the table's first update costs nothing extra.
- Tests: `feature-set.test.ts` (menu opt-ins, visibility, ordering and resizing rules), `feature-requests.test.ts` (each companion registers what it needs, a default table registers nothing optional, the request registry), `feature-registration.test.ts` (sorting, visibility and ordering from state alone) and a `Column menu opt-in` block in `data-table.test.ts`. The fixtures that opened a menu or pinned from it set `hideable` or `pinnable`; the column-menu test helper passes them through `meta`. The suite was unchanged when this was written, with 30 tests failing because they were stale. They are fixed, and the suite passes.
- Consumers updated: the stories (`hideable` and `pinnable` args, on in `Interactive`), the MDX bullets, and the dev page (two switches, on by default so it looks as before).
- `tsc` reports two more TS2717 errors in `data-table.ts` than before (duplicate `HTMLElementEventMap` declarations). They come from the gitignored `esm/*.d.ts` on disk, which predates this change and has no `pinnable`, so TypeScript sees two structurally different copies of `types.ts`. A rebuild of the package should clear them; it was not rebuilt to confirm, because a failed build deletes `esm/`.
- Opt-ins are table properties as well as column properties (decided after the first cut, which had `hideable` and `pinnable` on the table and `groupable` and `renamable` only on columns): `hideable`, `pinnable`, `groupable`, `renamable` and `resizable` set a capability for every column, and a column's own value wins either way. `groupable` and `renamable` now resolve through `isColumnGroupable` and `isColumnRenamable` (meta based), so the column mapping no longer sets TanStack's `enableGrouping` from `groupable` (the select, expander and groups columns still set it to `false`), and `ColumnRenameController.canRename` reads the same helper. A table-wide `groupable` registers grouping when any leaf column is not opted out.
- The property is spelled `resizable`, as it already was, not `resizeable`.

**Phase 2, first pass (2026-12-02).** Implemented with explicit side-effect entry points, as preferred above, with these differences from the plan:

- The entry points are `@tylertech/forge-table/features/<name>` (a top-level `features` directory, the layout of `@tylertech/forge-rich-text-editor/features`), not `data-table/features/<name>`, because several feature names are also file names in `data-table/features/` (`sorting.ts`, `pagination.ts`, `aggregation.ts`). `@tylertech/forge-table/features` is the `all` entry. There are 13, one per `FeatureName`, and an entry imports the entries it builds on (grouping: expanding; resizing and pinning: sizing).
- `table-features.ts` no longer imports any TanStack feature as a value. `DataTableFeatures` is a type built from `import type`s, the slots come from `features/feature-registry.ts`, and the row models and faceted unique values moved to `features/facet-row-models.ts` and `features/faceted-unique-values.ts`. The filter and aggregation function registries start empty and the `filtering` and `aggregation` entries fill them.
- **The main entry registers no feature.** That is the breaking change that makes the bytes optional: an app imports `@tylertech/forge-table/features` (everything) or the entries it uses. A table that needs one that was not imported logs one `console.error` per feature, naming the import, and renders without it; the render-path calls that threw (`getToggleSortingHandler`, `getCanFilter`, `getRowCount`, `getFocusedCell`, `getCanSelect`, the select column's handlers) go through `capabilities.ts` or check for the method. `features/feature-entry-points.test.ts` renders a table with every feature unregistered.
- The dynamic `import()` alternative was kept for what is not a feature: TanStack Virtual (`features/virtualizer.ts`, loaded when `virtualized` first turns on; `updateComplete` waits for it, so ADR-0003's "`await element.updateComplete` is enough" still holds) and `forge-date-picker` (loaded when a date filter field first renders).
- Measured with esbuild (minified, gzip, forge external, TanStack Table, Lit and forge-core bundled): the main entry went from 98.4 KB to 65.7 KB, with the toolbar, search, caption and tool panel; every feature adds 20.1 KB (85.8 KB); sorting, row selection and pagination add 5.2 KB (70.9 KB). TanStack Virtual is another 10.3 KB gzip, loaded on demand. The date picker was about 31 KB gzip of Forge that every table loaded.
- Still in the main bundle: the table's own modules for the features (cell selection, grouping, pinning, expanding, ... about 35 KB raw), which the templates import directly. Making them hooks that the entries register is the rest of the plan above.
- Also in this pass, unrelated to bundle size: `memoizeRows`, an opt-in `guard` per row (a row selection toggle on 2,000 rows: about 65 ms to 4 ms); the virtualized sizing (`:host(:state(virtualized))`), which did not reach the scroll container before; `lit/static-html` removed from every body cell; and the slotted-content checks made O(1) per update.
