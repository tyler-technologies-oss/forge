# ADR-0003: Client-side and server-side data for forge-data-table

## Status

Accepted and implemented (2026-12-01), in the order of the phases below. Differences from the plan are listed under Implementation notes.

## Context

`forge-data-table` only supports client-side data management well. The table is built on TanStack Table v9 (`@tanstack/lit-table` 9.3.1), and it needs to support manual (server-side) data management as well, for every feature it has today.

What the code does today:

- **Sorting and filtering.** `manualSort` and `manualFilter` exist. They only stop the table from processing rows and make it fire events (`forge-data-table-sort`, `forge-data-table-filter`, `forge-data-table-global-filter`). Nothing feeds a result back in, and the table does not request data.
- **Pagination.** `manualPagination: !this.paginate` ([data-table.ts](../packages/forge-table/src/lib/data-table/data-table.ts)) is overloaded: "pagination off" and "server pagination" are the same flag. There is no `rowCount`, no pagination event and no public pagination getter. The paginator's `total` comes from `table.getRowCount()`, which only counts loaded rows unless `rowCount` is set.
- **Data loading.** Rows come from the `dataSource` property, a `DataSource` from `@tylertech/forge-core`, which the element calls as `fetch(FETCH_SKIP, FETCH_TAKE)`. That signature cannot carry sort, filter or page state, cannot return a total, and makes rows arrive one update after the property is set.
- **Row identity.** There is no `getRowId`, so row ids are indexes. Row selection, expansion, cell selection and the `col-<id>:row-<id>` / `expanded:row-<id>` slot names all key off that id, so they break when a page changes.

Facts about TanStack 9.3.1 that shape the design (verified in `table-core/dist`, and in the TanStack `table-features` skill's `client-vs-server.md`):

- Every `manual*` flag only bypasses its client stage. It never requests or processes data. The app must pass already processed rows.
- `autoResetPageIndex` defaults to `!manualPagination`. In server mode it is off, so the element has to return to page 0 itself when sort or filters change.
- `autoResetExpanded` defaults to `!manualExpanding`, so with client expansion every new response would collapse every expanded row.
- Cell selection resets whenever the rows change.
- `manualPagination` assumes `data` is already the current page, and `rowCount` (or `pageCount`) supplies the total.
- Client faceting and client aggregation only see loaded rows. TanStack supports remote values through the column `getAggregationValue` option and `manualAggregation`.
- Row selection is keyed by row id. Under manual pagination, selected ids from other pages have no `Row` object, so they need a stable `getRowId`.

## Decisions

1. **Replace `DataSource` with a plain `data` property.** `data` takes the rows to display. It is the only way to give the table rows, in both client and server mode.
   - Client mode: pass every row and leave the `manual*` flags off. The table sorts, filters, groups and paginates itself.
   - Server mode: pass the already processed page, set the `manual*` flags for the stages the server owns, and set `rowCount`.
   - The table never fetches. Requesting data, ordering responses, discarding stale ones and toggling `busy` are the app's job. There is no query-aware fetcher (an earlier idea, dropped).
   - This is a breaking change, which is acceptable because `@tylertech/forge-table` is `"private": true` and has never been published. There is no deprecation period and no changeset.
2. **Server-side grouping is out of scope.** Grouping stays a client feature that groups the loaded rows. In server mode it only covers the loaded page, and that must be documented. No group-node contract is designed now.
3. **Export and print only cover loaded rows.** `exportToCsv()` and `print()` keep working from the loaded rows, so in server mode they cover only the current page. Document it. There is no `getExportRows` hook.

## Plan

Phases are ordered so each one can ship on its own.

### Phase 1: Replace `dataSource` with `data` (no behavior change)

Remove everything related to `DataSource`:

- `dataSource` property, `#loadData`, `#fetchData`, and the `changedProperties.has('dataSource')` branch in `willUpdate`.
- `FETCH_SKIP`, `FETCH_TAKE` in `constants.ts`, and the `dataSource: true` entry of `DATA_TABLE_DEF_KEYS`.
- `dataSource?: DataSource<TData>` in `DataTableDef` (`types.ts`) and the `DataSource` type imports in `types.ts` and `data-table.ts`.

Add:

- `@property({ attribute: false }) public data: TData[] = []`, and `data: true` in `DATA_TABLE_DEF_KEYS`, so `config = { data: undefined }` clears the rows, as `dataSource` did.
- Keep the private `_data` state and sync it from `data` in `willUpdate`. TanStack memoizes the core row model on the array reference, and the `getSubRows` change already needs a fresh copy (`this._data = [...this.data]`). Document that `data` must be assigned a new array, because in-place mutation is not detected.
- Rows are available in the same update as the property, so `await element.updateComplete` is enough. The "first render is empty, rows arrive in a follow-up update" behavior goes away. Check the tests that rely on the old timing.

`@tylertech/forge-core` stays a regular dependency. `Formatter`, `LiveAnnouncer`, `applyNumberMask` and the formatters are still used, and `Formatter` is in the public type surface. Update the rationale in `packages/forge-table/CLAUDE.md`, which currently says the dependency exists because of `DataSource`.

Migrate every `dataSource` / `DataSource` use:

- Tests: `data-table.test.ts`, `features/{pagination,faceting,sorting,row-indexing}.test.ts`, `features/fuzzy/fuzzy.test.ts`, and the `caption`, `search`, `toolbar` and `tool-panel` tests.
- `src/dev/pages/data-table/data-table.ts`.
- `packages/forge/src/stories/components/data-table/DataTable.stories.ts` (the stories use the built `esm/`, so rebuild and restart Storybook).
- `packages/forge-table/README.md`.
- `packages/forge-table/CLAUDE.md`.

### Phase 2: Server pagination foundation

- Add `manualPagination` (attribute `manual-pagination`) and `rowCount`. Pass `manualPagination: !this.paginate || this.manualPagination` and `rowCount` to TanStack, so "pagination off" and "server pagination" are separate. Add both to `DataTableDef` and `DATA_TABLE_DEF_KEYS`, and add `manualPagination` to `#checkRecreateTableController`.
- Add `getRowId` (`(row, index, parent) => string`). Pass it to TanStack and use it for every id derived from a row. Document that server mode needs stable ids, and that without it ids are indexes.
- Add a `forge-data-table-pagination` event (detail: `PaginationState`) and public read-only getters for the state (`pagination`, and `columnFilters` next to the existing `sorting`), so the app can build a request from the table's own state.
- In server mode, reset `pageIndex` to 0 when sorting, column filters or the global filter change. The element does this itself because TanStack's auto-reset is off. It emits the pagination event only if the index actually changed. Events are dispatched synchronously in the same task, so the app can coalesce them (for example in a microtask or a debounce).
- Set `autoResetExpanded: false` when the app owns the data, so a response does not collapse expanded rows. Keep cell selection resetting on new rows, and document it.
- Row selection in server mode: ids from other pages stay in the state, and the header checkbox means "the loaded rows". Selecting every row across pages is out of scope.
- `aria-rowcount` and the paginator `total` follow `rowCount` through `table.getRowCount()`, which needs a test.

### Phase 3: Aggregates, facets and filters in server mode

- **Aggregates.** Add an `aggregates` property (values keyed by column id) that feeds TanStack's column `getAggregationValue` option, and set `manualAggregation` when the app owns the data. A column with `aggregate` but no supplied value shows an empty footer rather than a total of the loaded rows. Values are raw (unformatted), so the existing footer formatter path still applies. Group-row aggregates are not covered, because grouping is client-only (decision 2).
- **Facets.** `facetSource` already exists. In server mode (`manualFilter` or `manualPagination`), a faceted column lists only what `facetSource` supplies and warns in dev when it supplies nothing, instead of showing counts of the loaded page. Verify that the facet menu refreshes when new facets arrive.
- **Column filters.**
  - The `select` field without `options` derives values from the loaded rows. Require `options` (or a `facetSource`) in server mode.
  - `dataType` inference reads the unfiltered core rows. A server response with zero rows loses the inferred type and remounts the field, which drops focus. Cache the inferred type per column, or require `dataType` in server mode.
  - `forge-data-table-filter` carries only `{ id, value }`, so the app cannot tell which filter function a column uses. Add an optional serializable `id` to `ColumnFilter` and include it in the event, or document `forge-data-table-filter-fn-change` as the way to know.
  - `fuzzyFilter` and `fuzzySort` are client-only.
- **Search.** `forge-data-table-search` fires `globalFilter()` on every keystroke. Add a debounce option, because without one server mode sends a request per keystroke.

### Phase 4: Expansion state and events

- Hoist the `expanded` state into the element, and add a `forge-data-table-expand` event (detail: the expanded state), so apps can lazy-load children or details.
- Add `getRowCanExpand` for rows whose children are not loaded yet. Today `canExpandRow` only looks at loaded `subRows`, `getRowHasDetail` and slotted content.
- Keep client expansion (not `manualExpanding`), which would stop sub rows from rendering. Loaded children arrive through `getSubRows` on a new `data` array, and expanded state survives by row id (Phase 2).

### Phase 5: Documentation and demos

- `packages/forge-table/CLAUDE.md`, `README.md` and the property JSDoc: describe client mode and server mode, and the contract for `data`, `rowCount`, `getRowId` and the events.
- Document the loaded-rows limits explicitly:
  - `exportToCsv()` and `print()` only export the loaded rows (decision 3). Say so in their JSDoc as well.
  - Grouping, Ctrl+A cell selection, the header select-all checkbox and virtualization only cover the loaded rows.
- Dev page: add a fake-server mode to the options drawer, with latency, sorting, filtering and paging done on the "server" side.
- Storybook: add a server-side story.

## Testing

Tests follow the existing Vitest browser-mode setup (`pnpm exec vitest run --browser.headless <path>` from `packages/forge-table`). The fixtures already take `manualSort` and `manualFilter`. Add `manualPagination`, `rowCount` and `getRowId`. For each feature, check that:

- the event fires with the right payload;
- the table does not process rows locally in server mode;
- the page resets once, not twice, when sort or filter changes;
- selection and expansion survive a `data` swap when `getRowId` is set;
- the footer does not show totals of the loaded rows only;
- facet menus do not show counts of the loaded page only;
- the paginator `total` and `aria-rowcount` follow `rowCount`.

Each server-mode test gets a client-mode twin, so client behavior stays pinned.

## Open questions

- **One event or several.** A sort change in server mode fires `forge-data-table-sort` and, if the page index changed, `forge-data-table-pagination`. Apps must coalesce them. Decide in Phase 2 whether a single combined `forge-data-table-state-change` event is worth adding.
- **Group menu in server mode.** Grouping groups the loaded rows only. Decide whether the column menu hides "Group" in server mode, or whether the documentation is enough.
- **`data` change detection.** Assigning a new array is required. Decide whether the dev-mode warning for a mutated array is worth adding.

## Implementation notes

- Phase 3 filters: the event keeps `{ id, value }` and `forge-data-table-filter-fn-change` is the documented way to know which filter function a column uses (the second option in the plan), so `ColumnFilter` has no `id`.
- `autoResetExpanded` is `false` when `manualSort`, `manualFilter` or `manualPagination` is on, and `manualAggregation`, the facet behavior, the select options and the cached `dataType` follow `manualFilter` or `manualPagination` (the loaded rows are not the whole table). A table that only sorts on the server still aggregates and facets its rows.
- The page index reset in server mode applies when `paginate` and `manualPagination` are both on. `forge-data-table-pagination` is also dispatched when the table adopts the page size of its paginator, and `#onPagination` ignores writes that change neither value.
- A virtualized table needs one more update than other tables to show rows after `data` is assigned, because the virtualizer measures its scroll element after the first render.
- Open questions: no combined `forge-data-table-state-change` event was added (apps coalesce in a microtask), the column menu still offers "Group" in server mode (documented as covering the loaded page), and there is no dev warning for a mutated `data` array (documented only).
- Follow-up: `loadData` was added as an alternative to the events. It reverses part of decision 1 ("no query-aware fetcher"), at the user's request, and does not replace the events: it is one coalesced async callback (not one per event, because a sort also resets the page and per-event callbacks would load twice) that receives the whole query and returns `data` and optionally `rowCount`, `aggregates` and `facetSource`. The table owns `busy`, stale-response handling (an `AbortSignal` plus an ignored result) and `forge-data-table-load-error`, and it implies `manualSort`, `manualFilter` and `manualPagination`.
- Follow-up: `manualSort`, `manualFilter` and `manualPagination` were replaced by a single `manual` property (attribute `manual`). The mixed cases the three flags allowed (for example a server that only sorts, with client filtering and paging) are no longer supported: `manual` hands sorting, filtering, pagination and aggregation to the app together, and the facet behavior, select options, cached `dataType` and `autoResetExpanded` all follow it. `loadData` implies `manual`. The text above describes the three flags as they were first built.
