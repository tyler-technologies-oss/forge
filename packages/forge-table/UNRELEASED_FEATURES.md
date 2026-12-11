# Unreleased features: how they are hidden and how to release them

Twenty-one features of `@tylertech/forge-table` (the list the maintainers chose; "multiple filter functions" is feature 7) are implemented, tested and still in the source, but hidden from the public API (typings, `custom-elements.json`, the feature entry points, the docs site and the blocks gallery). This file records every place that hides them, so that releasing one is a checklist instead of a search.

Hidden means hidden from **typings and metadata**, not disabled. Attributes, JavaScript and the feature entry modules still work for anyone who knows the name, and the tests exercise all of them.

## The hidden features

| #   | Feature                   | Entry point to release                       |
| --- | ------------------------- | -------------------------------------------- |
| 1   | Row grouping              | `grouping` (builds on `expanding`)           |
| 2   | Aggregation               | `aggregation`                                |
| 3   | `onCellRender`            | none                                         |
| 4   | Header renaming           | none                                         |
| 5   | Editable cells            | none                                         |
| 6   | Row striping              | none                                         |
| 7   | Multiple filter functions | none (`filtering` is already public)         |
| 8   | Faceted filters           | none (part of `filtering`)                   |
| 9   | Printing                  | none                                         |
| 10  | Column resizing           | `resizing` (builds on `sizing`)              |
| 11  | Column reordering         | `ordering`                                   |
| 12  | Expandable rows           | `expanding`                                  |
| 13  | Multi-column sorting      | none (`sorting` is already public)           |
| 14  | Nested (grouped) headers  | none                                         |
| 15  | Cell spanning             | `cell-spanning`                              |
| 16  | Tool panel                | none (element `forge-data-table-tool-panel`) |
| 17  | Cell selection            | `cell-selection`                             |
| 18  | Column virtualization     | none                                         |
| 19  | Cell borders              | none                                         |
| 20  | Row pinning               | `row-pinning`                                |
| 21  | Variable row height       | none                                         |

## How the hiding works

Five mechanisms. Releasing a feature means undoing the ones it uses (the per-feature sections list which).

1. **`@internal` JSDoc tag.** A member tagged `@internal` is removed from the emitted `.d.ts` (`"stripInternal": true` in [src/lib/tsconfig-build.json](src/lib/tsconfig-build.json)) and skipped by the custom elements manifest analyzer, which drops properties, attributes and methods. The tag is on members of `DataTableElement` ([data-table.ts](src/lib/data-table/data-table.ts)), `ColumnDef`, `DataTableDef` and `LoadDataResult` ([types.ts](src/lib/data-table/types.ts)), on a few `HTMLElementEventMap` entries, and on the tool panel class. **List every tag with `grep -rn "@internal" src/lib`.** Leave `stripInternal` on: it is what makes the tags work.
2. **The `@internal` re-export groups in data-table.ts.** The public type exports at the top of `data-table.ts` are split in two. Types of hidden features are in two `/** @internal */ export type { ... }` statements (one from `features/faceting.js`, one from `types.js`). To release a type, move its name into the plain `export type { ... } from './types.js'` statement below them. The declarations themselves in `types.ts` and `features/faceting.ts` are not tagged.
3. **Feature entry points.** `src/lib/features/index.ts` imports only the released features. `src/lib/features/all.ts` imports every entry and is what `vitest.setup.ts` and the dev page (`@tylertech/forge-table/features/all`) use. `package.json` `exports` maps `./features/{aggregation,cell-selection,cell-spanning,expanding,grouping,ordering,resizing,row-pinning}` and `./tool-panel` to `null`, so a consumer cannot import them. A table that needs an unregistered feature still renders without it and logs one `console.error` naming the import.
4. **Manifest plugins.** [plugins/cem/filter-ignored.mjs](plugins/cem/filter-ignored.mjs) has `'**/tool-panel/**/*'` in `IGNORED`, which removes the tool panel modules from `custom-elements.json` and the VS Code data files (the class-level tag alone did not). [plugins/cem/member-deny-list.mjs](plugins/cem/member-deny-list.mjs) has `HIDDEN_EVENT_NAMES`, which removes events the analyzer finds in `dispatchEvent` calls (a tag does not hide those).
5. **Docs and blocks.** `docs/src/content.config.ts` excludes five pages from the `pages` collection, `docs/src/config/navigation.ts` has their nav entries commented out, and `blocks/src/scripts/unreleased.ts` lists ten blocks that the blocks scripts skip (build, manifest, vite inputs).

Related edits that are not switches, and that you will want to review when releasing:

- **JSDoc and prose trimmed.** Public JSDoc and docs prose that named a hidden API was reworded, and links from visible docs pages to the unlisted pages became plain text. The old wording is in git history: `git log -S stripInternal -- src/lib/tsconfig-build.json` finds the change that introduced the tags, and `git show` of it has the diff.
- **`ColumnDef.filter`.** The full type is commented out in `types.ts` (the `// filter?: ColumnFilterOption<TData> | ColumnFilterOption<TData>[];` block) and replaced by `filter?: ColumnFilterFn<TData> | boolean`. See feature 7.
- **Two blocks have a commented import.** `blocks/src/blocks/data-table/columns/columns.ts` (`ordering`, `resizing`) and `toolbar-and-tools/toolbar-and-tools.ts` (`ordering`) have the hidden entry imports commented out, because the `null` exports made the blocks build fail.
- **`ExpandedSlotController`** in [features/expander.ts](src/lib/data-table/features/expander.ts) is tagged `@internal` only so that `expander.d.ts` does not reference the stripped `getSubRows` and `getRowDetail` members. It goes with feature 12.

## Releasing a feature

1. Remove the `@internal` tags listed for it (the table below), or the commented-out code for feature 7.
2. Move its types from the `@internal` export groups to the public export in `data-table.ts`.
3. If it has an entry point: add the import to `features/index.ts`, and delete its `null` line from `package.json` `exports`.
4. Remove its names from `HIDDEN_EVENT_NAMES` and, for the tool panel, from `IGNORED`.
5. Docs and blocks: delete the page from the negation in `docs/src/content.config.ts`, uncomment its nav entry, delete the block names from `unreleased.ts`, uncomment the block imports listed below, restore the prose and links that were trimmed, and check pages that mention the feature.
6. Update [FEATURES.md](FEATURES.md) and [README.md](README.md) if they need it (they still describe every feature).
7. Run the checks in [Verifying](#verifying).

## Per-feature reference

"Element / Def" means the member exists on `DataTableElement` and in `DataTableDef` (both are tagged). "ColumnDef" is the member of `ColumnDef`.

### 1. Row grouping

- Tags: `groupable`, `grouping`, `singleGroupColumn` (element / Def); `groupable` (ColumnDef).
- Event: `forge-data-table-grouping` (dispatched with a string literal, so it is only in `HIDDEN_EVENT_NAMES`).
- Entry: `grouping`. It imports `expanding`, so release 12 with it or keep both entries together. `singleGroupColumn` also needs `visibility`, and the grouping blocks import `ordering` as well.
- Docs/blocks: page `grouping.mdx`; blocks `grouping` and `grouping-single-column`. Visible pages that mention it: `api.mdx`, `getting-started.mdx` (feature table), `row-selection.mdx` (group row checkbox), `columns.mdx`.
- `ColumnDef.getUniqueValues` is shared with feature 8 and also drives bucketed grouping. It is tagged once, so releasing grouping alone leaves it hidden.

### 2. Aggregation

- Tags: `aggregates` (element / Def and `LoadDataResult`); `aggregate`, `aggregatedCell` (ColumnDef).
- Types: `ColumnAggregation` (in the `types.js` `@internal` export group).
- Entry: `aggregation`.
- Docs: page `aggregation.mdx`, block `aggregation`. The JSDoc of `ColumnDef.footer`, `ColumnDef.format`, `ColumnCellContext` and `ColumnCellFn` no longer mention aggregates, `aggregatedCell` or group rows. Restore them. `cell-rendering.mdx` and `server-side-data.mdx` still discuss aggregates in prose.

### 3. `onCellRender`

- Tags: `onCellRender` (element / Def / ColumnDef).
- Types: `CellRenderFn`.
- No entry, no docs page. The `memoizeRows` JSDoc lost its `onCellRender` mention; `cell-rendering.mdx` still documents it.

### 4. Header renaming

- Tags: `renamable` (element / Def / ColumnDef).
- Event: `'forge-data-table-column-rename'` map entry in `HTMLElementEventMap` (tagged) and in `HIDDEN_EVENT_NAMES`.
- The column menu still offers Rename when a column opts in; nothing in the menu was hidden. The `ColumnDef.header` JSDoc lost its sentence about renaming.

### 5. Editable cells

- Tags: `editable` (ColumnDef).
- Docs: `cell-rendering.mdx` and the `cell-rendering` block still use it.

### 6. Row striping

- Tags: `striped` (element / Def).
- Docs: `appearance.mdx` and the `appearance` block still use it.

### 7. Multiple filter functions

- Tags: `filter` (element / Def, the global filter's function list); methods and getters `setGlobalFilterFn`, `globalFilterFnIndex`; event map entries `forge-data-table-filter-fn-change` and `forge-data-table-global-filter-fn-change`.
- `ColumnDef.filter`: the old field is **commented out** with `//` in `types.ts` and replaced by a public `filter?: ColumnFilterFn<TData> | boolean` (`true` is the default function, `false` sets `enableColumnFilter: false` in `mapColumns`). To release the full form, delete the replacement and uncomment the old field (remove its `@internal` line). `mapColumns` already accepts the full form at runtime, and `feature-set.ts` uses `!!column.filter`.
- Types (the `types.js` `@internal` group): `ColumnFilter`, `ColumnFilterOption`, `FilterFieldConfig`, `FilterFieldOption`, `FilterFieldType`, `FilterFnChangeEventDetail`, `GlobalFilterFnChangeEventDetail`.
- Not hidden, and orphaned while this is hidden: `ColumnFilterFn`, `registerFilterFns`, `filterFn_*`, `fuzzyFilter`. The `select` and `range` filter field configuration (`FilterFieldConfig`) is hidden with the full `filter` type.
- Docs: `filtering.mdx` and `search.mdx` and blocks `filtering`, `search` still use arrays and `table.filter`. Tests that use arrays (`data-table.test.ts`, `faceting.test.ts`, `search.test.ts`) type-check only after the old type is restored.

### 8. Faceted filters

- Tags: `facet`, `facetSort`, `getUniqueValues` (ColumnDef); `facetSource` (element / Def and `LoadDataResult`); methods `getColumnFacets`, `getGlobalFacets`.
- Types (the `faceting.js` `@internal` group): `ColumnFacet`, `ColumnFacetOption`, `ColumnFacets`, `FacetSort`, `FacetSource`, `FacetValue`.
- No separate entry: the `filtering` entry registers the faceting row models.
- Docs: the Facets section of `filtering.mdx` (its `<Example>` is wrapped in an MDX comment, uncomment it), block `filtering-facets`. The `manual` and `data` JSDoc paragraphs about `facetSource` were removed; the `LoadDataQuery.columnFilters` and `columnFilters` getter docs lost their facet sentences.

### 9. Printing

- Tags: `print` method.
- `exportToCsv()` is not hidden. The toolbar's `features` attribute still accepts `print` (the `ToolbarFeature` union could not be tagged per member). Docs: `export-and-print.mdx`, block `export-and-print`. The public JSDoc of `virtualizedColumns` still mentions `print()`; reword it while the method is hidden or leave it.

### 10. Column resizing

- Tags: `resizable` (element / Def / ColumnDef).
- Entry: `resizing` (builds on `sizing`). Re-enable the commented `resizing` import in `blocks/.../columns/columns.ts`.
- The column menu's Fit content action is not hidden.

### 11. Column reordering

- Tags: `reorderable` (element / Def / ColumnDef), `columnOrder` (element / Def), `setColumnOrder`.
- Event: `forge-data-table-column-order` (map entry tagged, also in `HIDDEN_EVENT_NAMES`).
- Entry: `ordering`. Re-enable the commented `ordering` imports in the `columns` and `toolbar-and-tools` blocks.
- The tool panel's column tree (16) and the grouped column order (1) use it.

### 12. Expandable rows

- Tags: `getSubRows`, `getRowHasDetail`, `getRowCanExpand`, `getRowDetail`, `alwaysShowExpanderColumn`, `paginateExpandedRows`, `subRowSelection`, `filterFromLeafRows`, `maxLeafRowFilterDepth` (element / Def); the `expanded` getter; and the class tag on `ExpandedSlotController` in `features/expander.ts`.
- Event: `forge-data-table-expand` (map entry tagged; its constant `EXPAND_EVENT` is in `HIDDEN_EVENT_NAMES`).
- Entry: `expanding`. The `expanded:row-<id>` slot is not typed anywhere.
- Docs: page `row-expansion.mdx`; blocks `row-expansion`, `row-expansion-sub-rows`. `virtualization.mdx` and `appearance.mdx` reference its slot and detail rows.

### 13. Multi-column sorting

- Tags: `multiSort`, `maxMultiSortColCount`, `multiSortRemove`, `multiSortKey` (element / Def).
- Types: `MultiSortKey`. `sortDescFirst`, `sorting` and `setSorting` stay public.
- No entry. The tool panel's sorting section depends on these.

### 14. Nested (grouped) headers

- Tags: `columns` on `ColumnDef` only (the table's `columns` property is public).
- Docs: `columns.mdx` prose. `pin` still documents column groups.

### 15. Cell spanning

- Tags: `spanRows`, `spanColumns`, `enableCellSpanning` (ColumnDef); `enableCellSpanning` (element / Def).
- Types: `ColumnSpanRowsContext` and `ColumnSpanColumnsContext` are declared in `types.ts` but were never re-exported from `data-table.ts`. Add them to the public export when releasing so consumers can name them.
- Entry: `cell-spanning`.
- Docs: page `cell-spanning.mdx`, block `cell-spanning`. `cell-selection.mdx` and `virtualization.mdx` mention it.

### 16. Tool panel

- Tags: `@internal` on `ToolPanelElement` and on its `HTMLElementTagNameMap` entry (`tool-panel.ts`), and on `export * from './tool-panel/index.js'` in `src/lib/index.ts`.
- `package.json`: `"./tool-panel": null`. Manifest: `'**/tool-panel/**/*'` in `filter-ignored.mjs`.
- The toolbar's `tools` feature button still exists (the `ToolbarFeature` union is not hidden). The toolbar JSDoc and the `hideable` JSDoc (element and `ColumnDef`) no longer mention the panel.
- Docs: `toolbar-and-tools.mdx` and its block, which are listed.

### 17. Cell selection

- Tags: `cellSelection` (attribute `cell-selection`), `enableCellSelection`, `getSelectionClipboardValue` (element / Def); `enableCellSelection` (ColumnDef); the methods `selectCellRange` and `getSelectedCellRangesData`; the `forge-data-table-cell-select` entry of `HTMLElementEventMap`.
- Types: `EnableCellSelectionFn` (in the `types.js` `@internal` export group) and `CellSelectionRange`, `CellSelectionState`, `SelectCellRangeOptions` (the `@internal` re-export from `@tanstack/lit-table`).
- Entry: `cell-selection`. Cell spanning (15) is merge-aware when both are registered.
- The event is dispatched by `CellSelectionController` (not by the element class), so the manifest does not list it and `HIDDEN_EVENT_NAMES` needs nothing.
- Docs: page `cell-selection.mdx`, block `cell-selection`. The `data`, `getRowId` and `memoizeRows` JSDoc lost their cell selection mentions. Visible pages that still describe it: `api.mdx`, `getting-started.mdx` (feature table), `columns.mdx`, `cell-rendering.mdx`, `appearance.mdx`. `cell-spanning.mdx` links to the page, and the links to it from visible pages became plain text.

## Docs and blocks that are unlisted

| Kind   | Name                                                                                                                                                                 | Where it is switched off                                               |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Page   | `aggregation`, `cell-selection`, `cell-spanning`, `grouping`, `row-expansion`                                                                                        | `docs/src/content.config.ts` (negation) and `navigation.ts` (comments) |
| Blocks | `aggregation`, `cell-selection`, `cell-spanning`, `filtering-facets`, `grouping`, `grouping-single-column`, `row-pinning`, `row-expansion`, `row-expansion-sub-rows` | `blocks/src/scripts/unreleased.ts`                                     |

The files are all still there. The visible pages `index.mdx`, `api.mdx`, `getting-started.mdx` and others still describe hidden features in prose; scrub or restore them with the feature.

## Verifying

Run from `packages/forge-table` unless noted.

```bash
grep -rn "@internal" src/lib

pnpm exec tsc -p src/lib/tsconfig-build.json --declaration --emitDeclarationOnly --outDir .tmp-dts
```

Then check that no declaration reachable from a public entry point refers to a stripped one. Put a `tsconfig.json` in `.tmp-dts` with `"skipLibCheck": false`, `"noEmit": true`, `"module": "NodeNext"`, `"moduleResolution": "NodeNext"`, and `"include": ["./index.d.ts", "./*/index.d.ts"]`, run `pnpm exec tsc -p .tmp-dts/tsconfig.json`, and delete `.tmp-dts`. Include only the `index.d.ts` files: deep modules such as `features/expander.d.ts` reference stripped members by design and are not reachable from the entry points. Errors such as `Cannot find name` or `does not satisfy the constraint` mean a tagged declaration is still used by an untagged one.

```bash
pnpm exec custom-elements-manifest analyze --config custom-elements-manifest.config.js
```

Open `custom-elements.json` and check `DataTableElement` for the members, attributes and events you are releasing (and that the others are still absent).

```bash
pnpm exec vitest run --browser.headless
pnpm exec eslint src plugins
```

From `blocks`: `pnpm run generate-manifest` and `pnpm exec vite build --outDir /tmp/blocks-out` (the second fails with `is not exported under the conditions` if an entry still maps to `null`). The docs build needs Node 22.23.4 or later.

### 18. Column virtualization

- Tags: `virtualizedColumns` (element / Def).
- No entry point and no docs page. It asks for the `sizing` feature itself, like `virtualized`.
- Docs/blocks: the Virtualized columns section, the `virtualizedColumns` row and the limitations of `virtualization.mdx`, the row in `api.mdx` and the `column-spacer` part in `appearance.mdx` were removed; restore them. Block `virtualization-columns` is in `unreleased.ts`, and in `KNOWN_DRIFT` of the forge-mcp `block-catalog.test.ts` (remove it there when the feature is released).
- `column-spacer` is still a shadow part of the table, and `ColumnVirtualization` (`features/column-virtualization.ts`) is not hidden: it is internal code with no public API of its own.

### 19. Cell borders

- Tags: `bordered` (element / Def).
- No entry point and no docs page. The styles stay in `data-table.scss`.
- Docs/blocks: the `bordered` row of `appearance.mdx` and `api.mdx`, the word in the appearance description and example, and the Bordered switch of the `appearance` block were removed; restore them. The `cell-spanning` block still sets `bordered`, and is in `KNOWN_DRIFT` of the forge-mcp `block-catalog.test.ts` while the feature is hidden (remove it there when it is released).

### 20. Row pinning

- Tags: `getRowCanPin`, `keepPinnedRows`, `rowPinning`, `pinRow`, `unpinRow`, `setRowPinning` (element / Def where they exist); event map entry `forge-data-table-row-pinning` (also in `HIDDEN_EVENT_NAMES`, with `ROW_PINNING_EVENT`).
- Types: `RowPinningState` and `RowPinPosition` are in the `@internal` export group of `data-table.ts`.
- Entry: `row-pinning` (left out of `features/index.ts`, and `null` in `package.json` `exports`).
- Docs/blocks: the page `row-pinning.mdx` was deleted; restore it from git history (`git log -- docs/src/content/data-table/row-pinning.mdx`), and its nav entry in `navigation.ts`. Restore the Row pinning section, the `pinRow` row, the `rowPinning` getter, the `forge-data-table-row-pinning` event and the `pinned-tbody` / `pinned-tr` parts in `api.mdx`, the link in `index.mdx`, the entry point row in `getting-started.mdx`, the pinned rows note of `export-and-print.mdx`, and the `Pinned rows` limitation in `virtualization.mdx`. Block `row-pinning` is in `unreleased.ts`.

### 21. Variable row height

- Tags: `variableRowHeight` (element / Def).
- No entry point. It only applies while `virtualized` is on.
- Docs: the Variable row height section and the property row of `virtualization.mdx`, and the row in `api.mdx`, were removed; restore them.
