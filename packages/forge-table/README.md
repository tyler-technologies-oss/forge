# Tyler Forge™ Table

A data table Web Component library for [Tyler Forge™](https://github.com/tyler-technologies-oss/forge), built on
[TanStack Table](https://tanstack.com/table) and [TanStack Virtual](https://tanstack.com/virtual).

## Installation

```bash
npm install @tylertech/forge-table
```

`@tylertech/forge` is a peer dependency and must be installed alongside this package.

## Usage

```ts
import '@tylertech/forge-table';
```

```html
<forge-data-table sortable resizable></forge-data-table>
```

```ts
import { DataSource } from '@tylertech/forge-core';
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';

const table = document.querySelector<DataTableElement<Person>>('forge-data-table')!;
const columns: ColumnDef<Person>[] = [
  { header: 'Name', property: 'name' },
  { header: 'Salary', property: 'salary', dataType: 'number', format: row => `$${row.salary.toLocaleString()}` }
];

table.columns = columns;
table.dataSource = new DataSource<Person>((skip, take) => people.slice(skip, skip + take));
```

The table calls `fetch()` on the data source whenever `dataSource` is set and renders the rows it returns. The fetcher
may return the rows directly or a promise of them, so it can load from a server.

Column filtering renders `forge-select` and `forge-text-field`. Import the filter feature to register them when
`filterable` is set:

```ts
import '@tylertech/forge-table/data-table/features/filter';
```

A row can be expanded when `getSubRows` returns sub rows for it, `getRowHasDetail` returns true for it, or it has content in its `expanded:row-<id>` slot. The table adds a toggle column while any loaded row can expand; set `alwaysShowExpanderColumn` to keep it when none can. Detail content comes from `getRowDetail`, or from the row's `expanded:row-<id>` slot when that is not set.

Put content in a cell by slotting an element into `col-<id>:row-<id>` (the column id, then the row id), for example `<span slot="col-name:row-0">`. A cell with slotted content shows it instead of its value, and shows its value again when the content is removed. Slotted content wins over what the column renders, including columns with `useTemplateSlot`.

## Development

```bash
pnpm dev     # serve a scratch page at localhost:3470
pnpm test    # run the suite in a real browser
pnpm build   # rollup ESM, custom elements manifest and types
```

`src/dev` is a page for looking at the table in a real browser. It is never published, and it imports the built `esm/`
output rather than source, so it exercises the same artifact a consumer gets.

## License

Apache-2.0
