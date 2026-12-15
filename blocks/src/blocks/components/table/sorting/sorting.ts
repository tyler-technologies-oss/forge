import { CellAlign, SortDirection, type IColumnConfiguration, type ITableComponent } from '@tylertech/forge';

interface IInventoryItem {
  item: string;
  material: string;
  quantity: number;
  price: number;
}

type SortableProperty = keyof IInventoryItem;

const table = document.getElementById('sortable-table') as ITableComponent;

const columnConfigurations: IColumnConfiguration[] = [
  { property: 'item', header: 'Item', sortable: true, initialSort: true, sortDirection: SortDirection.Ascending },
  { property: 'material', header: 'Material', sortable: true },
  { property: 'quantity', header: 'Quantity', sortable: true, align: CellAlign.Right },
  { property: 'price', header: 'Price (gold)', sortable: true, align: CellAlign.Right }
];

const data: IInventoryItem[] = [
  { item: 'Longsword', material: 'Steel', quantity: 12, price: 45 },
  { item: 'Battle axe', material: 'Iron', quantity: 8, price: 35 },
  { item: 'Chain mail', material: 'Steel', quantity: 3, price: 150 },
  { item: 'Shield', material: 'Oak', quantity: 6, price: 40 },
  { item: 'Horseshoes', material: 'Iron', quantity: 48, price: 2 },
  { item: 'Dagger', material: 'Steel', quantity: 24, price: 12 }
];

const compareValues = (a: string | number, b: string | number): number =>
  typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b));

/** The table only shows the sort indicator. Sorting the rows is up to the app. */
const sortData = (property: SortableProperty, direction: SortDirection): IInventoryItem[] => {
  if (direction === SortDirection.Unset) {
    return [...data];
  }
  const modifier = direction === SortDirection.Ascending ? 1 : -1;
  return [...data].sort((a, b) => compareValues(a[property], b[property]) * modifier);
};

table.addEventListener('forge-table-sort', ({ detail }) => {
  // Multi-column sorting sends an array; this table sorts one column at a time.
  if (Array.isArray(detail)) {
    return;
  }
  const property = columnConfigurations[detail.columnIndex].property as SortableProperty;
  table.data = sortData(property, detail.direction);
});

table.columnConfigurations = columnConfigurations;
table.data = sortData('item', SortDirection.Ascending);
