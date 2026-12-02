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
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';

const table = document.querySelector<DataTableElement<Person>>('forge-data-table')!;
const columns: ColumnDef<Person>[] = [
  { header: 'Name', property: 'name' },
  { header: 'Salary', property: 'salary', dataType: 'number', format: row => `$${row.salary.toLocaleString()}` }
];

table.columns = columns;
table.data = people;
```

`data` is the only way to give the table rows. Assign a new array to change them, because changing the array in place is not detected.

### Client and server data

The simplest way to use a server is `loadData`: an async function that receives what the user chose and returns the rows.

```ts
table.getRowId = row => row.id;
table.loadData = async ({ sorting, columnFilters, globalFilter, pagination, signal }) => {
  const response = await fetch(`/api/people?${toQueryString({ sorting, columnFilters, globalFilter, pagination })}`, { signal });
  const { rows, total } = await response.json();
  return { data: rows, rowCount: total };
};
```

It is called when the table first has it and whenever the sorting, filters, global filter or page change (changes made in the same task are one call), and by
`reload()`. It can also return `aggregates` and `facetSource`; a property the result does not contain keeps its value. The table makes sorting, filtering and
pagination manual, sets `busy` while it waits, ignores the result of a call that a newer one replaced (and aborts that call's `signal`), and dispatches
`forge-data-table-load-error` and keeps its rows when the function throws or rejects. The sort, filter and pagination events are still dispatched.

To fetch yourself instead, listen to the events and assign `data`:

By default the table works on every row you give it: it sorts, filters, groups and paginates them itself. For a large data set, let a server do that instead
and give the table only the rows to display:

```ts
table.manualSort = true;
table.manualFilter = true;
table.manualPagination = true;
table.paginate = true;
table.getRowId = row => row.id;

const load = async () => {
  table.busy = true;
  const { rows, total } = await fetchPeople({ sorting: table.sorting, filters: table.columnFilters, ...table.pagination });
  table.data = rows;
  table.rowCount = total;
  table.busy = false;
};

['forge-data-table-sort', 'forge-data-table-filter', 'forge-data-table-global-filter', 'forge-data-table-pagination'].forEach(type =>
  table.addEventListener(type, () => queueMicrotask(load))
);
```

Without `loadData` the table never fetches. Request the data, ignore responses that arrive late and set `busy` yourself. Changing the sort or the filters returns the table to the first
page, so one change can dispatch several events: wait a microtask (or debounce, with the `debounce` of `forge-data-table-search`) before you request.

- `rowCount` is the total number of rows, which the paginator and `aria-rowcount` use. Without it the table counts the rows it has loaded.
- `getRowId` identifies a row. Row selection and expanded rows are kept by id, so they survive a new `data` (ids of other pages stay selected, and the header
  checkbox selects the loaded rows). Without it the id is the row's index.
- `aggregates` supplies the footer value of each column that sets `aggregate`, and `facetSource` the values of facets, by column id. With `manualFilter` or
  `manualPagination`, a column without them shows an empty footer and no facets rather than the numbers of the loaded page. Give a `select` filter field its
  `options`, because it cannot list the values of rows it has not loaded.
- `forge-data-table-filter-fn-change` tells which of a column's filter functions is chosen (the first is the default). `fuzzyFilter` and `fuzzySort` only work
  on rows the table has.
- Grouping, the header select all checkbox, Ctrl/Cmd+A cell selection, virtualization, `exportToCsv()` and `print()` only cover the loaded rows, such as the current
  page. Cell selection is cleared when `data` changes.
- A row whose children are not loaded yet can still expand: return true from `getRowCanExpand`, load the children when `forge-data-table-expand` is dispatched and
  assign a new `data` that `getSubRows` reads. The row stays expanded because it keeps its id.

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
