import '@tylertech/forge-table';
import '@tylertech/forge-table/features/cell-selection';
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';
import type { IButtonComponent } from '@tylertech/forge/button';

interface RegionSales {
  region: string;
  q1: number;
  q2: number;
  q3: number;
  q4: number;
}

const formatCurrency = (value: number): string => `$${value.toLocaleString()}`;

const columns: ColumnDef<RegionSales>[] = [
  { id: 'region', header: 'Region', accessor: 'region' },
  { id: 'q1', header: 'Q1', accessor: 'q1', dataType: 'number', align: 'end', cell: ({ row }) => formatCurrency(row.original.q1) },
  { id: 'q2', header: 'Q2', accessor: 'q2', dataType: 'number', align: 'end', cell: ({ row }) => formatCurrency(row.original.q2) },
  { id: 'q3', header: 'Q3', accessor: 'q3', dataType: 'number', align: 'end', cell: ({ row }) => formatCurrency(row.original.q3) },
  { id: 'q4', header: 'Q4', accessor: 'q4', dataType: 'number', align: 'end', cell: ({ row }) => formatCurrency(row.original.q4) }
];

const data: RegionSales[] = [
  { region: 'North', q1: 48200, q2: 51350, q3: 49800, q4: 62400 },
  { region: 'South', q1: 39100, q2: 42800, q3: 45250, q4: 51900 },
  { region: 'East', q1: 55600, q2: 58900, q3: 61200, q4: 70300 },
  { region: 'West', q1: 44700, q2: 47150, q3: 43900, q4: 58600 },
  { region: 'Central', q1: 31800, q2: 33400, q3: 36700, q4: 41200 },
  { region: 'Overseas', q1: 27500, q2: 30100, q3: 28800, q4: 35600 }
];

const table = document.querySelector<DataTableElement<RegionSales>>('#cell-table')!;
const summary = document.querySelector<HTMLElement>('#cell-summary')!;
const selectRangeButton = document.querySelector<IButtonComponent>('#select-range')!;

table.getRowId = row => row.region;
table.columns = columns;
table.data = data;

table.addEventListener('forge-data-table-cell-select', () => {
  const values = table.getSelectedCellRangesData().flat(2);
  if (values.length === 0) {
    summary.textContent = 'No cells selected';
    return;
  }
  summary.textContent = `${values.length} ${values.length === 1 ? 'cell' : 'cells'} selected: ${values.join(', ')}`;
});

selectRangeButton.addEventListener('click', () => {
  table.selectCellRange({ anchorRowId: 'North', anchorColumnId: 'q2', focusRowId: 'West', focusColumnId: 'q3' });
});
