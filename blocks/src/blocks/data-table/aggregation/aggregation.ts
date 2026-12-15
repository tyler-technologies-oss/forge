import '@tylertech/forge-table';
import '@tylertech/forge-table/features/aggregation';
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';

interface LineItem {
  id: number;
  description: string;
  category: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

const formatCurrency = (value: unknown): string => `$${Number(value).toFixed(2)}`;

const columns: ColumnDef<LineItem>[] = [
  { header: 'Description', accessor: 'description', footer: 'Totals' },
  { header: 'Category', accessor: 'category', aggregate: 'uniqueCount', footer: ({ column }) => `${column.getAggregationValue()} categories` },
  { header: 'Quantity', accessor: 'quantity', dataType: 'number', align: 'end', aggregate: 'sum' },
  {
    header: 'Unit price',
    accessor: 'unitPrice',
    dataType: 'number',
    align: 'end',
    aggregate: 'mean',
    cell: ({ row }) => formatCurrency(row.original.unitPrice),
    footer: ({ column }) => `${formatCurrency(column.getAggregationValue())} avg`
  },
  {
    header: 'Line total',
    accessor: 'total',
    dataType: 'number',
    align: 'end',
    aggregate: 'sum',
    cell: ({ row }) => formatCurrency(row.original.total),
    footer: ({ column }) => formatCurrency(column.getAggregationValue())
  }
];

const data: LineItem[] = [
  { id: 1, description: 'Standard widget', category: 'Hardware', quantity: 40, unitPrice: 12.5, total: 500 },
  { id: 2, description: 'Widget mounting kit', category: 'Hardware', quantity: 10, unitPrice: 24, total: 240 },
  { id: 3, description: 'Gadget controller', category: 'Electronics', quantity: 6, unitPrice: 89.99, total: 539.94 },
  { id: 4, description: 'Shielded cable, 2 m', category: 'Cabling', quantity: 48, unitPrice: 7.25, total: 348 },
  { id: 5, description: 'Gadget sensor pack', category: 'Electronics', quantity: 24, unitPrice: 31.4, total: 753.6 }
];

const table = document.querySelector<DataTableElement<LineItem>>('#aggregation-table')!;
table.columns = columns;
table.data = data;
