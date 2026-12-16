import {
  SelectComponentDelegate,
  TextFieldComponentDelegate,
  type IColumnConfiguration,
  type ISelectOption,
  type ITableComponent,
  type ITableFilterEventData
} from '@tylertech/forge';

interface IInventoryItem {
  item: string;
  material: string;
  status: string;
}

type FilterableProperty = keyof IInventoryItem;

const ALL_VALUE = '';
const TEXT_FILTER_DEBOUNCE_MS = 300;
const SELECT_FILTER_DEBOUNCE_MS = 0;

const table = document.getElementById('filterable-table') as ITableComponent;

const data: IInventoryItem[] = [
  { item: 'Longsword', material: 'Steel', status: 'In stock' },
  { item: 'Battle axe', material: 'Iron', status: 'In stock' },
  { item: 'Chain mail', material: 'Steel', status: 'Low stock' },
  { item: 'Shield', material: 'Oak', status: 'In stock' },
  { item: 'Helmet', material: 'Steel', status: 'Low stock' },
  { item: 'Anvil', material: 'Cast iron', status: 'Special order' }
];

const toOptions = (property: FilterableProperty): ISelectOption[] => [
  { label: 'All', value: ALL_VALUE },
  ...[...new Set(data.map(row => String(row[property])))].map(value => ({ label: value, value }))
];

const columnConfigurations: IColumnConfiguration[] = [
  {
    property: 'item',
    header: 'Item',
    filter: true,
    filterDebounceTime: TEXT_FILTER_DEBOUNCE_MS,
    filterDelegate: () => new TextFieldComponentDelegate({ options: { label: 'Filter items' }, props: { showClear: true } })
  },
  {
    property: 'material',
    header: 'Material',
    filter: true,
    filterDebounceTime: SELECT_FILTER_DEBOUNCE_MS,
    filterDelegate: () => new SelectComponentDelegate({ props: { label: 'Material', options: toOptions('material') } })
  },
  {
    property: 'status',
    header: 'Status',
    filter: true,
    filterDebounceTime: SELECT_FILTER_DEBOUNCE_MS,
    filterDelegate: () => new SelectComponentDelegate({ props: { label: 'Status', options: toOptions('status') } })
  }
];

const activeFilters = new Map<FilterableProperty, string>();

const matchesFilters = (row: IInventoryItem): boolean =>
  [...activeFilters].every(([property, filterValue]) =>
    property === 'item' ? row.item.toLowerCase().includes(filterValue.toLowerCase()) : String(row[property]) === filterValue
  );

/** The table only renders the filter inputs. Filtering the rows is up to the app. */
table.addEventListener('forge-table-filter', ({ detail }: CustomEvent<ITableFilterEventData<string>>) => {
  const property = columnConfigurations[detail.columnIndex].property as FilterableProperty;
  if (detail.value) {
    activeFilters.set(property, detail.value);
  } else {
    activeFilters.delete(property);
  }
  table.data = data.filter(matchesFilters);
});

table.columnConfigurations = columnConfigurations;
table.data = data;
