import '@tylertech/forge-table';
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';
import type { ISwitchComponent } from '@tylertech/forge/switch';

interface Order {
  orderNumber: string;
  customer: string;
  item: string;
  quantity: number;
  total: number;
  placed: Date;
}

const data: Order[] = [
  { orderNumber: 'SO-1041', customer: 'Northwind Traders', item: 'Standing desk', quantity: 4, total: 1796, placed: new Date(2026, 0, 6) },
  { orderNumber: 'SO-1042', customer: 'Contoso Ltd.', item: 'Ergonomic chair', quantity: 12, total: 4188, placed: new Date(2026, 0, 9) },
  { orderNumber: 'SO-1043', customer: 'Fabrikam Inc.', item: 'Monitor arm', quantity: 20, total: 1980, placed: new Date(2026, 0, 12) },
  { orderNumber: 'SO-1044', customer: 'Adventure Works', item: 'Desk lamp', quantity: 35, total: 1225, placed: new Date(2026, 0, 14) },
  { orderNumber: 'SO-1045', customer: 'Tailspin Toys', item: 'Whiteboard', quantity: 6, total: 894, placed: new Date(2026, 0, 19) },
  { orderNumber: 'SO-1046', customer: 'Wide World Importers', item: 'Filing cabinet', quantity: 8, total: 1432, placed: new Date(2026, 0, 21) },
  { orderNumber: 'SO-1047', customer: 'Northwind Traders', item: 'Keyboard tray', quantity: 10, total: 790, placed: new Date(2026, 0, 26) },
  { orderNumber: 'SO-1048', customer: 'Contoso Ltd.', item: 'Task stool', quantity: 5, total: 1045, placed: new Date(2026, 1, 2) },
  { orderNumber: 'SO-1049', customer: 'Fabrikam Inc.', item: 'Cable organizer', quantity: 50, total: 600, placed: new Date(2026, 1, 4) },
  { orderNumber: 'SO-1050', customer: 'Adventure Works', item: 'Footrest', quantity: 14, total: 686, placed: new Date(2026, 1, 9) },
  { orderNumber: 'SO-1051', customer: 'Tailspin Toys', item: 'Acoustic panel', quantity: 24, total: 2760, placed: new Date(2026, 1, 11) },
  { orderNumber: 'SO-1052', customer: 'Wide World Importers', item: 'Bookshelf', quantity: 3, total: 897, placed: new Date(2026, 1, 16) }
];

const columns: ColumnDef<Order>[] = [
  { header: 'Order', accessor: 'orderNumber', footer: `${data.length} orders` },
  { header: 'Customer', accessor: 'customer', width: 220 },
  { header: 'Item', accessor: 'item', width: 200 },
  { header: 'Quantity', accessor: 'quantity', dataType: 'number', align: 'end' },
  { header: 'Total', accessor: 'total', dataType: 'number', align: 'end', cell: ({ row }) => `$${row.original.total.toLocaleString()}` },
  { header: 'Placed', accessor: 'placed', dataType: 'date', cell: ({ row }) => row.original.placed.toLocaleDateString() }
];

const table = document.querySelector<DataTableElement<Order>>('#appearance-table')!;
table.columns = columns;
table.data = data;

const bindSwitch = (id: string, apply: (selected: boolean) => void): void => {
  document.querySelector<ISwitchComponent>(`#${id}`)!.addEventListener('forge-switch-change', ({ detail }) => apply(detail));
};

bindSwitch('striped-switch', selected => (table.striped = selected));
bindSwitch('hover-switch', selected => (table.hover = selected));
bindSwitch('dense-switch', selected => (table.dense = selected));
bindSwitch('bordered-switch', selected => (table.bordered = selected));
bindSwitch('sticky-header-switch', selected => (table.stickyHeader = selected));
bindSwitch('sticky-footer-switch', selected => (table.stickyFooter = selected));
bindSwitch('busy-switch', selected => (table.busy = selected));
bindSwitch('empty-switch', selected => (table.data = selected ? [] : data));
