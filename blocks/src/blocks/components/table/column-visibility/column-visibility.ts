import { CellAlign, type ICheckboxComponent, type IColumnConfiguration, type ITableComponent } from '@tylertech/forge';

interface IInventoryItem {
  item: string;
  material: string;
  quantity: number;
  weight: number;
  price: number;
  status: string;
}

const table = document.getElementById('column-visibility-table') as ITableComponent;
const columnList = document.getElementById('column-visibility-list') as HTMLElement;

const columnConfigurations: IColumnConfiguration[] = [
  { property: 'item', header: 'Item' },
  { property: 'material', header: 'Material' },
  { property: 'quantity', header: 'Quantity', align: CellAlign.Right },
  { property: 'weight', header: 'Weight (lbs)', align: CellAlign.Right, hidden: true },
  { property: 'price', header: 'Price (gold)', align: CellAlign.Right },
  { property: 'status', header: 'Status' }
];

const data: IInventoryItem[] = [
  { item: 'Longsword', material: 'Steel', quantity: 12, weight: 3.5, price: 45, status: 'In stock' },
  { item: 'Battle axe', material: 'Iron', quantity: 8, weight: 6, price: 35, status: 'In stock' },
  { item: 'Chain mail', material: 'Steel', quantity: 3, weight: 25, price: 150, status: 'Low stock' },
  { item: 'Shield', material: 'Oak', quantity: 6, weight: 8, price: 40, status: 'In stock' },
  { item: 'Anvil', material: 'Cast iron', quantity: 1, weight: 150, price: 500, status: 'Special order' }
];

const checkboxes: ICheckboxComponent[] = [];

/** Keeps at least one column visible by disabling the checkbox of the last visible column. */
const updateLastVisibleColumn = (): void => {
  const visibleCount = checkboxes.filter(checkbox => checkbox.checked).length;
  checkboxes.forEach(checkbox => {
    checkbox.disabled = checkbox.checked && visibleCount === 1;
  });
};

const buildColumnToggles = (): void => {
  columnConfigurations.forEach(({ header }, columnIndex) => {
    const listItem = document.createElement('forge-list-item');
    listItem.className = '[--forge-list-item-gap:var(--forge-spacing-xsmall)]';
    const checkbox = document.createElement('forge-checkbox') as ICheckboxComponent;
    checkbox.slot = 'start';
    // The list item's text isn't the checkbox's label, so name the checkbox after the column.
    checkbox.setAttribute('aria-label', header ?? '');
    checkbox.checked = !table.isColumnHidden(columnIndex);
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) {
        table.showColumn(columnIndex);
      } else {
        table.hideColumn(columnIndex);
      }
      updateLastVisibleColumn();
    });
    checkboxes.push(checkbox);
    listItem.append(checkbox, header ?? '');
    columnList.append(listItem);
  });
  updateLastVisibleColumn();
};

table.columnConfigurations = columnConfigurations;
table.data = data;
table.querySelector('table')?.setAttribute('aria-labelledby', 'inventory-title');
buildColumnToggles();
