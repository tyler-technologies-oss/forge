import '@tylertech/forge-table';
import '@tylertech/forge-table/features/sizing';
import '@tylertech/forge-table/features/sorting';
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';

interface Order {
  id: number;
  customer: string;
  region: string;
  status: string;
  total: number;
}

const ROW_COUNT = 10_000;
const CUSTOMERS = ['Aldridge Supply', 'Birch & Co', 'Cobalt Freight', 'Dunmore Foods', 'Eastgate Labs', 'Fairview Farms', 'Granite Works', 'Harbor Goods'];
const REGIONS = ['North', 'South', 'East', 'West', 'Central'];
const STATUSES = ['Pending', 'Shipped', 'Delivered', 'Returned'];
const TOTAL_STEP = 37;
const TOTAL_MODULUS = 2_500;
const TOTAL_BASE = 25;
const REGION_STEP = 3;
const STATUS_STEP = 7;
const ID_COLUMN_WIDTH = 100;
const CUSTOMER_COLUMN_WIDTH = 220;
const DEFAULT_COLUMN_WIDTH = 160;

const data: Order[] = Array.from({ length: ROW_COUNT }, (_, index) => ({
  id: index + 1,
  customer: CUSTOMERS[index % CUSTOMERS.length],
  region: REGIONS[(index * REGION_STEP) % REGIONS.length],
  status: STATUSES[(index * STATUS_STEP) % STATUSES.length],
  total: TOTAL_BASE + ((index * TOTAL_STEP) % TOTAL_MODULUS)
}));

const columns: ColumnDef<Order>[] = [
  { header: 'Order', accessor: 'id', dataType: 'number', width: ID_COLUMN_WIDTH },
  { header: 'Customer', accessor: 'customer', width: CUSTOMER_COLUMN_WIDTH },
  { header: 'Region', accessor: 'region', width: DEFAULT_COLUMN_WIDTH },
  { header: 'Status', accessor: 'status', width: DEFAULT_COLUMN_WIDTH },
  {
    header: 'Total',
    accessor: 'total',
    dataType: 'number',
    align: 'end',
    width: DEFAULT_COLUMN_WIDTH,
    cell: ({ row }) => `$${row.original.total.toLocaleString()}`
  }
];

const table = document.querySelector<DataTableElement<Order>>('#virtualization-table')!;
table.getRowId = row => String(row.id);
table.columns = columns;
table.data = data;
