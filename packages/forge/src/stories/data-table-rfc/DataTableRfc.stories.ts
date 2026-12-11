import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { html, type TemplateResult } from 'lit';
import { IconRegistry } from '@tylertech/forge/icon';
import { tylIconDelete, tylIconEdit, tylIconEmail, tylIconVisibility } from '@tylertech/tyler-icons';
import { actionCell, badgeCell, linkCell, type ColumnDef, type LoadDataFn } from '@tylertech/forge-table';
import {
  employeeData,
  generateLargeDataset,
  sampleData,
  sampleDataColumns,
  type EmployeeData,
  type EmployeeStatus
} from '../components/data-table/sample-data.js';

import '@tylertech/forge/button';
import '@tylertech/forge/paginator';
import '@tylertech/forge-table';
import '@tylertech/forge-table/features';

IconRegistry.define([tylIconDelete, tylIconEdit, tylIconEmail, tylIconVisibility]);

type Person = (typeof sampleData)[number];

let tableCount = 0;
const nextTableId = (): string => `rfc-table-${tableCount++}`;

const meta = {
  title: 'Data Table RFC/Compositions',
  tags: ['autodocs'],
  parameters: {
    controls: { disable: true },
    actions: { disable: true },
    docs: { codePanel: true },
    layout: 'padded'
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

const story = (name: string, description: string, code: string, render: () => TemplateResult, language = 'html'): Story => ({
  name,
  render,
  parameters: { docs: { description: { story: description }, source: { code, language } } }
});

const columns = sampleDataColumns as ColumnDef<Person>[];

export const BasicTable: Story = story(
  'Basic Table',
  'Columns and rows are assigned as properties. With no features imported, the table is just the rows, with nothing optional switched on.',
  `<forge-data-table id="people"></forge-data-table>

<script type="module">
  import '@tylertech/forge-table';

  const table = document.querySelector('#people');
  table.columns = [
    { header: 'ID', accessor: 'id' },
    { header: 'Name', accessor: 'name' },
    { header: 'Age', accessor: 'age' },
    { header: 'Email', accessor: 'email', width: 256 },
    { header: 'Status', accessor: 'status' }
  ];
  table.data = people;
</script>`,
  () => html`<forge-data-table .columns=${columns} .data=${sampleData}></forge-data-table>`
);

export const SortingAndFiltering: Story = story(
  'Sorting And Filtering',
  'Sorting and column filters are separate features. `sortable` makes the headers sortable, and `filterable` adds a filter field to each header that follows the column’s `dataType`.',
  `<forge-data-table id="people" sortable filterable></forge-data-table>

<script type="module">
  import '@tylertech/forge-table';
  import '@tylertech/forge-table/features/sorting';
  import '@tylertech/forge-table/features/filtering';

  const table = document.querySelector('#people');
  table.columns = [
    { header: 'Name', accessor: 'name' },
    { header: 'Age', accessor: 'age', dataType: 'number' },
    { header: 'Status', accessor: 'status' },
    { header: 'Created', accessor: 'createdAt', dataType: 'date' }
  ];
  table.data = people;
</script>`,
  () => html`<forge-data-table sortable filterable .columns=${columns} .data=${sampleData}></forge-data-table>`
);

export const SearchAndToolbar: Story = story(
  'Search And Toolbar',
  'Companion elements connect to the table by its id. The toolbar adds column visibility, CSV export and toggles for filters and row selection, the search field filters every column at once, and the caption becomes the table’s accessible description.',
  `<forge-data-table-toolbar table="people" features="columns,export,filter,select">
  <span slot="title">People</span>
</forge-data-table-toolbar>
<forge-data-table-search table="people"></forge-data-table-search>
<forge-data-table id="people" sortable hideable></forge-data-table>
<forge-data-table-caption table="people">Search matches every column.</forge-data-table-caption>`,
  () => {
    const tableId = nextTableId();
    return html`
      <forge-data-table-toolbar table=${tableId} features="columns,export,filter,select">
        <span slot="title">People</span>
      </forge-data-table-toolbar>
      <forge-data-table-search table=${tableId}></forge-data-table-search>
      <forge-data-table id=${tableId} sortable hideable .columns=${columns} .data=${sampleData}></forge-data-table>
      <forge-data-table-caption table=${tableId}>Search matches every column.</forge-data-table-caption>
    `;
  }
);

export const Pagination: Story = story(
  'Pagination',
  'Pagination is the TanStack pagination feature plus a `forge-paginator` that you place in the table’s `paginator` slot. The table adopts the paginator’s page size and keeps its total and page in sync. Without a paginator, the table shows the first 25 rows.',
  `<forge-data-table id="people" paginate>
  <forge-paginator slot="paginator" page-size="5" page-size-options="5,10,25" first-last></forge-paginator>
</forge-data-table>

<script type="module">
  import '@tylertech/forge-table';
  import '@tylertech/forge-table/features/pagination';
  import '@tylertech/forge/paginator';
</script>`,
  () => html`
    <forge-data-table paginate .columns=${columns} .data=${sampleData}>
      <forge-paginator slot="paginator" page-size="5" page-size-options="5,10,25" first-last></forge-paginator>
    </forge-data-table>
  `
);

const showSelection = (event: CustomEvent<Record<string, boolean>>): void => {
  const output = (event.currentTarget as HTMLElement).parentElement?.querySelector('output');
  if (output) {
    const selected = Object.keys(event.detail).filter(id => event.detail[id]);
    output.textContent = selected.length ? `Selected ids: ${selected.join(', ')}` : 'No rows selected';
  }
};

export const SelectableRows: Story = story(
  'Selectable Rows',
  'Set `row-selection` to `single` or `multiple` for a checkbox column, and `allow-row-click` so a click anywhere on a row selects it. Give rows a stable id with `getRowId`, because the selection is kept by id. The selection is reported by `forge-data-table-row-select`.',
  `<forge-data-table id="people" row-selection="multiple" allow-row-click></forge-data-table>

<script type="module">
  import '@tylertech/forge-table';
  import '@tylertech/forge-table/features/row-selection';

  const table = document.querySelector('#people');
  table.getRowId = person => String(person.id);
  table.getRowName = person => person.name;
  table.addEventListener('forge-data-table-row-select', ({ detail }) => {
    const selectedIds = Object.keys(detail).filter(id => detail[id]);
    console.log(selectedIds);
  });
</script>`,
  () => html`
    <div>
      <forge-data-table
        row-selection="multiple"
        allow-row-click
        .columns=${columns}
        .data=${sampleData}
        .getRowId=${(person: Person) => String(person.id)}
        .getRowName=${(person: Person) => person.name}
        @forge-data-table-row-select=${showSelection}></forge-data-table>
      <output aria-live="polite">No rows selected</output>
    </div>
  `
);

const STATUS_BADGES: Record<EmployeeStatus, { text: string; icon: string; theme: 'success' | 'warning' | 'danger' }> = {
  Active: { text: 'Active', icon: 'check_circle', theme: 'success' },
  'On leave': { text: 'On leave', icon: 'pause_circle', theme: 'warning' },
  Terminated: { text: 'Terminated', icon: 'block', theme: 'danger' }
};

const employeeColumns: ColumnDef<EmployeeData>[] = [
  { header: 'Name', accessor: 'name' },
  { header: 'Department', accessor: 'department', cell: badgeCell() },
  { header: 'Status', accessor: 'status', cell: badgeCell({ badges: ({ cell }) => STATUS_BADGES[cell.getValue() as EmployeeStatus] }) },
  { header: 'Email', accessor: 'email', width: 256, cell: linkCell({ type: 'email' }) },
  {
    id: 'actions',
    header: 'Actions',
    width: 120,
    align: 'end',
    cell: actionCell([
      { text: row => `View ${row.original.name}`, icon: 'visibility', onClick: ({ row }) => console.log('view', row.original) },
      { text: row => `Edit ${row.original.name}`, icon: 'edit', onClick: ({ row }) => console.log('edit', row.original) }
    ])
  }
];

export const CustomCells: Story = story(
  'Custom Cells',
  'A column’s `cell` decides what its cells render. The helper cells (`badgeCell`, `linkCell`, `actionCell`, plus `meterCell` and `ratingCell`) render Forge components, and a `cell` function can return any string, element or Lit template.',
  `import { actionCell, badgeCell, linkCell } from '@tylertech/forge-table';

const columns = [
  { header: 'Name', accessor: 'name' },
  { header: 'Department', accessor: 'department', cell: badgeCell() },
  {
    header: 'Status',
    accessor: 'status',
    cell: badgeCell({
      badges: ({ cell }) => (cell.getValue() === 'Active' ? { text: 'Active', theme: 'success' } : { text: 'Inactive', theme: 'danger' })
    })
  },
  { header: 'Email', accessor: 'email', cell: linkCell({ type: 'email' }) },
  {
    id: 'actions',
    header: 'Actions',
    align: 'end',
    cell: actionCell([
      { text: row => \`View \${row.original.name}\`, icon: 'visibility', onClick: ({ row }) => view(row.original) },
      { text: row => \`Edit \${row.original.name}\`, icon: 'edit', onClick: ({ row }) => edit(row.original) }
    ])
  }
];`,
  () => html`<forge-data-table .columns=${employeeColumns} .data=${employeeData}></forge-data-table>`,
  'ts'
);

const pinnedColumns: ColumnDef<Person>[] = [
  { header: 'Name', accessor: 'name', width: 160, pin: 'start', hideable: false },
  { header: 'Age', accessor: 'age', width: 120 },
  { header: 'Email', accessor: 'email', width: 280 },
  { header: 'Status', accessor: 'status', width: 140 },
  { header: 'Created', accessor: 'createdAt', width: 160, hidden: true },
  { header: 'ID', accessor: 'id', width: 100, pin: 'end' }
];

export const ColumnVisibilityAndPinning: Story = story(
  'Column Visibility And Pinning',
  'Columns can start hidden (`hidden`), be kept visible (`hideable: false`), and be pinned to either edge (`pin`). `hideable` and `pinnable` also add Hide and Pin items to each header’s column menu. Pinned columns need a fixed width, and this table is narrow so it scrolls horizontally.',
  `table.hideable = true;
table.pinnable = true;

table.columns = [
  { header: 'Name', accessor: 'name', width: 160, pin: 'start', hideable: false },
  { header: 'Email', accessor: 'email', width: 280 },
  { header: 'Status', accessor: 'status', width: 140 },
  { header: 'Created', accessor: 'createdAt', width: 160, hidden: true },
  { header: 'ID', accessor: 'id', width: 120, pin: 'end' }
];`,
  () => {
    const tableId = nextTableId();
    return html`
      <div style="max-width: 560px;">
        <forge-data-table-toolbar table=${tableId} features="columns">
          <span slot="title">People</span>
        </forge-data-table-toolbar>
        <forge-data-table id=${tableId} hideable pinnable .columns=${pinnedColumns} .data=${sampleData}></forge-data-table>
      </div>
    `;
  },
  'ts'
);

const SERVER_ROWS = generateLargeDataset(120);
const SERVER_LATENCY_MS = 400;
const SERVER_PAGE_SIZE = 10;
const SERVER_SEARCH_DEBOUNCE_MS = 300;

type ServerRow = (typeof SERVER_ROWS)[number];

const loadServerData: LoadDataFn<ServerRow> = async ({ sorting, globalFilter, pagination, signal }) => {
  await new Promise(resolve => setTimeout(resolve, SERVER_LATENCY_MS));
  signal.throwIfAborted();
  const text = globalFilter.toLowerCase();
  const matches = SERVER_ROWS.filter(row => !text || [row.name, row.email, row.status].some(value => value.toLowerCase().includes(text)));
  const sorted = [...matches].sort((a, b) => {
    for (const { id, desc } of sorting) {
      const left = a[id as keyof ServerRow];
      const right = b[id as keyof ServerRow];
      const result =
        typeof left === 'number' && typeof right === 'number' ? left - right : String(left).localeCompare(String(right), undefined, { numeric: true });
      if (result !== 0) {
        return desc ? -result : result;
      }
    }
    return 0;
  });
  const start = pagination.pageIndex * pagination.pageSize;
  return { data: sorted.slice(start, start + pagination.pageSize), rowCount: matches.length };
};

export const ServerSideData: Story = story(
  'Server Side Data',
  'Set `loadData` and the table asks for its rows whenever the sort, filter or page changes, and shows a loading state while it waits. It returns the processed page as `data` and the total as `rowCount`. Give rows a stable id with `getRowId`, and a `debounce` on the search so it does not load on every keystroke.',
  `<forge-data-table-search table="people" debounce="300"></forge-data-table-search>
<forge-data-table id="people" sortable paginate>
  <forge-paginator slot="paginator" page-size="10"></forge-paginator>
</forge-data-table>

<script type="module">
  const table = document.querySelector('#people');
  table.getRowId = row => String(row.id);
  table.loadData = async ({ sorting, columnFilters, globalFilter, pagination, signal }) => {
    const response = await fetch(\`/api/people?\${toQueryString({ sorting, columnFilters, globalFilter, pagination })}\`, { signal });
    const { rows, total } = await response.json();
    return { data: rows, rowCount: total };
  };
</script>`,
  () => {
    const tableId = nextTableId();
    return html`
      <forge-data-table-search table=${tableId} debounce=${SERVER_SEARCH_DEBOUNCE_MS}></forge-data-table-search>
      <forge-data-table id=${tableId} sortable paginate .columns=${columns} .loadData=${loadServerData} .getRowId=${(row: ServerRow) => String(row.id)}>
        <forge-paginator slot="paginator" page-size=${SERVER_PAGE_SIZE}></forge-paginator>
      </forge-data-table>
    `;
  }
);

const LARGE_DATASET = generateLargeDataset(10000);

export const LargeDatasets: Story = story(
  'Large Datasets',
  'With `virtualized`, the table renders only the rows in view, so ten thousand rows stay responsive. The table fills its container, so give the container a height.',
  `<div style="height: 400px;">
  <forge-data-table id="people" sortable virtualized></forge-data-table>
</div>`,
  () => html`
    <div style="height: 400px;">
      <forge-data-table sortable virtualized .columns=${columns} .data=${LARGE_DATASET}></forge-data-table>
    </div>
  `
);

export const Appearance: Story = story(
  'Appearance',
  'Presentation options are properties on the table: `dense` for shorter rows, `hover` to highlight rows, and `sticky-header` and `sticky-footer` to keep the header and footer in view while the rows scroll. A column’s `footer` is the footer text.',
  `<forge-data-table dense hover sticky-header sticky-footer></forge-data-table>

<script type="module">
  table.columns = [
    { header: 'Name', accessor: 'name', footer: 'End of list' },
    { header: 'Age', accessor: 'age' },
    { header: 'Status', accessor: 'status' }
  ];
</script>`,
  () => html`
    <div style="height: 260px;">
      <forge-data-table
        dense
        hover
        sticky-header
        sticky-footer
        .columns=${columns.map((column, index) => (index === 0 ? { ...column, footer: 'End of list' } : column))}
        .data=${sampleData}></forge-data-table>
    </div>
  `
);

export const EmptyAndLoadingStates: Story = story(
  'Empty And Loading States',
  'A table with no rows shows an empty state. When a filter removed the rows, the message says so and offers a button that clears the filters. Set `busy` while rows load and the rows are replaced with skeleton rows.',
  `// Empty state
table.data = [];

// Loading state
table.busy = true;
table.data = await fetchRows();
table.busy = false;`,
  () => html`
    <div style="display: flex; flex-direction: column; gap: 24px;">
      <forge-data-table .columns=${columns} .data=${[]}></forge-data-table>
      <forge-data-table busy .columns=${columns} .data=${sampleData}></forge-data-table>
    </div>
  `,
  'ts'
);
