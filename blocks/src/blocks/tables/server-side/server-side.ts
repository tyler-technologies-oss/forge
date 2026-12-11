import {
  CellAlign,
  SortDirection,
  type IColumnConfiguration,
  type ILinearProgressComponent,
  type IPaginatorComponent,
  type ITableComponent
} from '@tylertech/forge';

interface IOrder {
  orderId: string;
  customer: string;
  item: string;
  total: number;
}

type OrderProperty = keyof IOrder;

interface IOrderQuery {
  pageIndex: number;
  pageSize: number;
  search: string;
  sortProperty?: OrderProperty;
  sortDirection: SortDirection;
}

interface IOrderPage {
  rows: IOrder[];
  total: number;
}

const SIMULATED_LATENCY_MS = 400;
const SEARCH_DEBOUNCE_MS = 300;
const PAGE_SIZE_OPTIONS = [5, 10, 25];

const table = document.getElementById('orders-table') as ITableComponent;
const paginator = document.getElementById('orders-paginator') as IPaginatorComponent;
const searchInput = document.getElementById('order-search') as HTMLInputElement;
const loadingBar = document.getElementById('orders-loading') as ILinearProgressComponent;
const emptyState = document.getElementById('orders-empty-state') as HTMLElement;

const CUSTOMERS = ['Sir Galahad', 'Lady Morgana', 'King Arthur', 'Merlin', 'Lancelot', 'Guinevere', 'Percival', 'Tristan'];
const ITEMS = ['Longsword', 'Dagger set', 'Chain mail', 'Shield', 'Helmet', 'Horseshoes', 'Battle axe'];

const ALL_ORDERS: IOrder[] = Array.from({ length: 23 }, (_, index) => ({
  orderId: `ORD-${String(index + 1).padStart(3, '0')}`,
  customer: CUSTOMERS[index % CUSTOMERS.length],
  item: ITEMS[(index * 3) % ITEMS.length],
  total: ((index * 37) % 400) + 20
}));

const compareValues = (a: string | number, b: string | number): number =>
  typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b));

/** Stands in for a real API: the server filters, sorts, and slices, and returns one page plus the total count. */
const fetchOrders = async ({ pageIndex, pageSize, search, sortProperty, sortDirection }: IOrderQuery): Promise<IOrderPage> => {
  await new Promise(resolve => setTimeout(resolve, SIMULATED_LATENCY_MS));

  const term = search.trim().toLowerCase();
  let rows = term
    ? ALL_ORDERS.filter(({ orderId, customer, item }) => [orderId, customer, item].some(value => value.toLowerCase().includes(term)))
    : [...ALL_ORDERS];

  if (sortProperty && sortDirection !== SortDirection.Unset) {
    const modifier = sortDirection === SortDirection.Ascending ? 1 : -1;
    rows = rows.sort((a, b) => compareValues(a[sortProperty], b[sortProperty]) * modifier);
  }

  const start = pageIndex * pageSize;
  return { rows: rows.slice(start, start + pageSize), total: rows.length };
};

const columnConfigurations: IColumnConfiguration[] = [
  { property: 'orderId', header: 'Order', sortable: true, initialSort: true, sortDirection: SortDirection.Ascending },
  { property: 'customer', header: 'Customer', sortable: true },
  { property: 'item', header: 'Item', sortable: true },
  { property: 'total', header: 'Total (gold)', sortable: true, align: CellAlign.Right }
];

const query: IOrderQuery = {
  pageIndex: 0,
  pageSize: paginator.pageSize,
  search: '',
  sortProperty: 'orderId',
  sortDirection: SortDirection.Ascending
};

let latestRequest = 0;

const loadOrders = async (): Promise<void> => {
  const request = ++latestRequest;
  loadingBar.classList.remove('hidden');
  paginator.disabled = true;

  const { rows, total } = await fetchOrders(query);

  // Ignore responses that arrive after a newer request was made.
  if (request !== latestRequest) {
    return;
  }

  table.data = rows;
  paginator.total = total;
  paginator.pageIndex = query.pageIndex;
  paginator.disabled = false;
  loadingBar.classList.add('hidden');
  emptyState.classList.toggle('hidden', total > 0);
};

table.addEventListener('forge-table-sort', ({ detail }) => {
  // Multi-column sorting sends an array; this table sorts one column at a time.
  if (Array.isArray(detail)) {
    return;
  }
  query.sortProperty = columnConfigurations[detail.columnIndex].property as OrderProperty;
  query.sortDirection = detail.direction;
  query.pageIndex = 0;
  loadOrders();
});

paginator.addEventListener('forge-paginator-change', ({ detail }) => {
  query.pageIndex = detail.pageIndex;
  query.pageSize = detail.pageSize;
  loadOrders();
});

let searchTimer: ReturnType<typeof setTimeout> | undefined;

searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    query.search = searchInput.value;
    query.pageIndex = 0;
    loadOrders();
  }, SEARCH_DEBOUNCE_MS);
});

paginator.pageSizeOptions = PAGE_SIZE_OPTIONS;
table.columnConfigurations = columnConfigurations;
loadOrders();
