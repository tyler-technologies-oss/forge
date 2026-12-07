import '@tylertech/forge-table';
import '@tylertech/forge-table/features/expanding';
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';

interface OrderItem {
  sku: string;
  description: string;
  quantity: number;
}

interface Order {
  id: string;
  customer: string;
  placed: Date;
  status: string;
  items: OrderItem[];
}

const columns: ColumnDef<Order>[] = [
  { header: 'Order', accessor: 'id' },
  { header: 'Customer', accessor: 'customer' },
  { header: 'Placed', accessor: 'placed', dataType: 'date', cell: ({ row }) => row.original.placed.toLocaleDateString() },
  { header: 'Status', accessor: 'status' },
  { header: 'Items', id: 'items', align: 'end', accessor: row => row.items.length }
];

const data: Order[] = [
  {
    id: 'ORD-1042',
    customer: 'Northwind Traders',
    placed: new Date(2026, 10, 3),
    status: 'Shipped',
    items: [
      { sku: 'WGT-100', description: 'Standard widget', quantity: 40 },
      { sku: 'WGT-210', description: 'Widget mounting kit', quantity: 10 }
    ]
  },
  {
    id: 'ORD-1043',
    customer: 'Contoso Ltd.',
    placed: new Date(2026, 10, 5),
    status: 'Processing',
    items: [{ sku: 'GDG-500', description: 'Gadget controller', quantity: 6 }]
  },
  {
    id: 'ORD-1044',
    customer: 'Fabrikam Inc.',
    placed: new Date(2026, 10, 9),
    status: 'Delivered',
    items: [
      { sku: 'WGT-100', description: 'Standard widget', quantity: 120 },
      { sku: 'GDG-510', description: 'Gadget sensor pack', quantity: 24 },
      { sku: 'CBL-020', description: 'Shielded cable, 2 m', quantity: 48 }
    ]
  },
  {
    id: 'ORD-1045',
    customer: 'Adventure Works',
    placed: new Date(2026, 10, 12),
    status: 'Processing',
    items: [{ sku: 'CBL-020', description: 'Shielded cable, 2 m', quantity: 15 }]
  }
];

const createDetail = (order: Order): HTMLElement => {
  const detail = document.createElement('ul');
  detail.className = 'm-0 flex list-none flex-col gap-xsmall p-medium';
  order.items.forEach(item => {
    const entry = document.createElement('li');
    entry.textContent = `${item.quantity} × ${item.description} (${item.sku})`;
    detail.append(entry);
  });
  return detail;
};

const table = document.querySelector<DataTableElement<Order>>('#row-expansion-table')!;
table.columns = columns;
table.data = data;
table.getRowId = row => row.id;
table.getRowHasDetail = row => row.items.length > 0;
table.getRowDetail = createDetail;

const expandFirstOrder = async (): Promise<void> => {
  await table.updateComplete;
  table.getRow('ORD-1042')?.toggleExpanded(true);
};

expandFirstOrder();
