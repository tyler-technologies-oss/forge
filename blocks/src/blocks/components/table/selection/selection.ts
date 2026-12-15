import { CellAlign, type IColumnConfiguration, type ITableComponent } from '@tylertech/forge';
import type { IMultiSelectHeaderComponent } from '@tylertech/forge/multi-select-header';

interface IOrder {
  orderId: string;
  customer: string;
  item: string;
  total: number;
}

const table = document.getElementById('selectable-table') as ITableComponent;
const titleToolbar = document.getElementById('orders-title-toolbar') as HTMLElement;
const selectionHeader = document.getElementById('orders-selection-header') as IMultiSelectHeaderComponent;
const deleteButton = document.getElementById('delete-selected-btn') as HTMLElement;
const clearButton = document.getElementById('clear-selection-btn') as HTMLElement;

const columnConfigurations: IColumnConfiguration[] = [
  { property: 'orderId', header: 'Order' },
  { property: 'customer', header: 'Customer' },
  { property: 'item', header: 'Item' },
  { property: 'total', header: 'Total (gold)', align: CellAlign.Right }
];

let data: IOrder[] = [
  { orderId: 'ORD-001', customer: 'Sir Galahad', item: 'Longsword', total: 90 },
  { orderId: 'ORD-002', customer: 'Lady Morgana', item: 'Dagger set', total: 72 },
  { orderId: 'ORD-003', customer: 'King Arthur', item: 'Excalibur replica', total: 500 },
  { orderId: 'ORD-004', customer: 'Merlin', item: 'Staff ferrule', total: 45 },
  { orderId: 'ORD-005', customer: 'Lancelot', item: 'Chain mail', total: 150 },
  { orderId: 'ORD-006', customer: 'Guinevere', item: 'Decorative brooch', total: 120 }
];

const updateHeader = (): void => {
  const count = table.getSelectedRows().length;
  const hasSelection = count > 0;
  selectionHeader.text = `${count} ${count === 1 ? 'order' : 'orders'} selected`;
  selectionHeader.classList.toggle('hidden', !hasSelection);
  titleToolbar.classList.toggle('hidden', hasSelection);
};

table.addEventListener('forge-table-select', updateHeader);
table.addEventListener('forge-table-select-all', updateHeader);

clearButton.addEventListener('click', () => {
  table.clearSelections();
  updateHeader();
});

deleteButton.addEventListener('click', () => {
  const selectedIds = new Set(table.getSelectedRows().map((row: IOrder) => row.orderId));
  data = data.filter(row => !selectedIds.has(row.orderId));
  table.clearSelections();
  table.data = data;
  updateHeader();
});

// Name each row's checkbox after its order, instead of the default "Select row" on every row.
table.tooltipSelect = (_rowIndex, row: IOrder) => `Select ${row.orderId}`;

table.columnConfigurations = columnConfigurations;
table.data = data;
table.selectRows([data[1], data[4]]);
updateHeader();

// The table renders its own <table> element, so name it there, after the card title.
table.querySelector('table')?.setAttribute('aria-labelledby', 'orders-title');
