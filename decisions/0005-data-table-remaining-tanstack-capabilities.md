# ADR-0005: Adopt the remaining TanStack Table capabilities in forge-data-table

## Status

In progress (2026-12-03). Stage 1 (option pass-throughs) is the first to be implemented.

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
