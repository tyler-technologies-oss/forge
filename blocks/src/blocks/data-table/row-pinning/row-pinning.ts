import '@tylertech/forge-table';
import '@tylertech/forge-table/features/row-pinning';
import '@tylertech/forge-table/features/sizing';
import { actionCell } from '@tylertech/forge-table';
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';
import { IconRegistry } from '@tylertech/forge/icon';
import type { IButtonComponent } from '@tylertech/forge/button';
import { tylIconVerticalAlignBottom, tylIconVerticalAlignTop } from '@tylertech/tyler-icons';

IconRegistry.define([tylIconVerticalAlignTop, tylIconVerticalAlignBottom]);

interface Order {
  id: string;
  customer: string;
  product: string;
  quantity: number;
  total: number;
}

const CUSTOMERS = [
  'Ada Lovelace',
  'Grace Hopper',
  'Katherine Johnson',
  'Margaret Hamilton',
  'Alan Turing',
  'Barbara Liskov',
  'Dennis Ritchie',
  'Radia Perlman'
];
const PRODUCTS = ['Anvil', 'Bellows', 'Chisel', 'Forge tongs', 'Hammer', 'Quenching oil'];
const ROW_COUNT = 60;

const data: Order[] = Array.from({ length: ROW_COUNT }, (_, index) => {
  const quantity = (index % 5) + 1;
  return {
    id: `ORD-${1001 + index}`,
    customer: CUSTOMERS[index % CUSTOMERS.length],
    product: PRODUCTS[index % PRODUCTS.length],
    quantity,
    total: quantity * (20 + (index % 7) * 15)
  };
});

const table = document.querySelector<DataTableElement<Order>>('#pinning-table')!;
const summary = document.querySelector<HTMLElement>('#pinning-summary')!;
const unpinAllButton = document.querySelector<IButtonComponent>('#unpin-all')!;

const togglePin = (id: string, position: 'top' | 'bottom'): void => {
  if (table.rowPinning[position].includes(id)) {
    table.unpinRow(id);
    return;
  }
  table.pinRow(id, position);
};

const getPinLabel = (id: string, position: 'top' | 'bottom'): string => {
  const verb = table.rowPinning[position].includes(id) ? 'Unpin' : 'Pin';
  return position === 'top' ? `${verb} from top` : `${verb} to bottom`;
};

const columns: ColumnDef<Order>[] = [
  { header: 'Order', accessor: 'id', width: 120 },
  { header: 'Customer', accessor: 'customer', width: 200 },
  { header: 'Product', accessor: 'product', width: 160 },
  { header: 'Qty', accessor: 'quantity', dataType: 'number', align: 'end', width: 80 },
  { header: 'Total', accessor: 'total', dataType: 'number', align: 'end', width: 110, cell: ({ row }) => `$${row.original.total.toLocaleString()}` },
  {
    id: 'pin',
    header: 'Pin',
    align: 'end',
    width: 110,
    cell: actionCell([
      { text: row => getPinLabel(row.id, 'top'), icon: 'vertical_align_top', onClick: ({ row }) => togglePin(row.id, 'top') },
      { text: row => getPinLabel(row.id, 'bottom'), icon: 'vertical_align_bottom', onClick: ({ row }) => togglePin(row.id, 'bottom') }
    ])
  }
];

table.getRowId = order => order.id;
table.columns = columns;
table.data = data;

table.addEventListener('forge-data-table-row-pinning', ({ detail }) => {
  const count = detail.top.length + detail.bottom.length;
  summary.textContent = count === 0 ? 'No rows pinned' : `${detail.top.length} pinned to the top, ${detail.bottom.length} pinned to the bottom`;
  unpinAllButton.disabled = count === 0;
});

unpinAllButton.addEventListener('click', () => table.setRowPinning({ top: [], bottom: [] }));
