import { CellAlign, type IColumnConfiguration, type ITableComponent } from '@tylertech/forge';

interface IOrder {
  orderId: string;
  customer: string;
  placed: string;
  total: number;
  status: 'Completed' | 'In progress' | 'Pending';
}

const table = document.getElementById('templated-table') as ITableComponent;

const STATUS_THEMES: Record<IOrder['status'], string> = {
  Completed: 'success',
  'In progress': 'warning',
  Pending: 'default'
};

const dateFormatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });
const currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const columnConfigurations: IColumnConfiguration[] = [
  {
    property: 'customer',
    header: 'Customer',
    template: (_rowIndex, _div, { customer }: IOrder) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'flex items-center gap-small';
      const avatar = document.createElement('forge-avatar');
      avatar.setAttribute('text', customer);
      const name = document.createElement('span');
      name.textContent = customer;
      wrapper.append(avatar, name);
      return wrapper;
    }
  },
  {
    property: 'orderId',
    header: 'Order',
    template: (_rowIndex, _div, { orderId }: IOrder) => {
      const link = document.createElement('a');
      link.href = `#${orderId}`;
      link.className = 'forge-hyperlink';
      link.textContent = orderId;
      return link;
    }
  },
  {
    property: 'placed',
    header: 'Placed',
    transform: (value: string) => dateFormatter.format(new Date(value))
  },
  {
    property: 'total',
    header: 'Total',
    align: CellAlign.Right,
    transform: (value: number) => currencyFormatter.format(value)
  },
  {
    property: 'status',
    header: 'Status',
    template: (_rowIndex, _div, { status }: IOrder) => {
      const badge = document.createElement('forge-badge');
      badge.setAttribute('theme', STATUS_THEMES[status]);
      badge.textContent = status;
      return badge;
    }
  },
  {
    header: 'Actions',
    align: CellAlign.Center,
    template: (_rowIndex, _div, { orderId }: IOrder) => {
      const button = document.createElement('forge-icon-button');
      button.setAttribute('aria-label', `More actions for ${orderId}`);
      const icon = document.createElement('forge-icon');
      icon.setAttribute('name', 'more_vert');
      button.append(icon);
      return button;
    }
  }
];

const data: IOrder[] = [
  { orderId: 'ORD-101', customer: 'Sir Galahad', placed: '2026-11-02T12:00:00', total: 90, status: 'Completed' },
  { orderId: 'ORD-102', customer: 'Lady Morgana', placed: '2026-11-09T12:00:00', total: 72.5, status: 'In progress' },
  { orderId: 'ORD-103', customer: 'King Arthur', placed: '2026-11-15T12:00:00', total: 1250, status: 'Pending' },
  { orderId: 'ORD-104', customer: 'Lancelot du Lac', placed: '2026-11-21T12:00:00', total: 150, status: 'Completed' },
  { orderId: 'ORD-105', customer: 'Guinevere', placed: '2026-12-01T12:00:00', total: 120.25, status: 'In progress' }
];

table.columnConfigurations = columnConfigurations;
table.data = data;
