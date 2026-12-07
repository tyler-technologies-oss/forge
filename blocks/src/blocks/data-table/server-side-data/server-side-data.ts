import '@tylertech/forge/paginator';
import '@tylertech/forge-table';
import '@tylertech/forge-table/features/filtering';
import '@tylertech/forge-table/features/pagination';
import '@tylertech/forge-table/features/sorting';
import type { ColumnDef, DataTableElement, LoadDataQuery, LoadDataResult } from '@tylertech/forge-table';

interface Ticket {
  id: string;
  title: string;
  assignee: string;
  priority: string;
  opened: number;
}

const TICKET_COUNT = 240;
const LATENCY_MS = 300;
const TITLES = [
  'Printer offline',
  'Password reset',
  'VPN timeout',
  'Disk almost full',
  'Calendar sync',
  'New laptop request',
  'Shared drive access',
  'Email bounce'
];
const ASSIGNEES = ['Rivera', 'Okafor', 'Lindqvist', 'Tanaka', 'Moreau'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const PRIORITY_STEP = 5;
const ASSIGNEE_STEP = 3;
const OPENED_BASE = new Date(2025, 0, 1).getTime();
const MS_PER_HOUR = 3_600_000;
const OPENED_STEP_HOURS = 6;
const OPENED_STEP = OPENED_STEP_HOURS * MS_PER_HOUR;

const tickets: Ticket[] = Array.from({ length: TICKET_COUNT }, (_, index) => ({
  id: `TCK-${String(index + 1).padStart(4, '0')}`,
  title: `${TITLES[index % TITLES.length]} (${index + 1})`,
  assignee: ASSIGNEES[(index * ASSIGNEE_STEP) % ASSIGNEES.length],
  priority: PRIORITIES[(index * PRIORITY_STEP) % PRIORITIES.length],
  opened: OPENED_BASE + index * OPENED_STEP
}));

const delay = (signal: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    const timeout = setTimeout(resolve, LATENCY_MS);
    signal.addEventListener('abort', () => {
      clearTimeout(timeout);
      reject(signal.reason);
    });
  });

const compare = (a: Ticket, b: Ticket, key: keyof Ticket): number => {
  const left = a[key];
  const right = b[key];
  if (typeof left === 'number' && typeof right === 'number') {
    return left - right;
  }
  return String(left).localeCompare(String(right));
};

const fetchTickets = async ({ sorting, globalFilter, pagination, signal }: LoadDataQuery): Promise<LoadDataResult<Ticket>> => {
  await delay(signal);
  const search = globalFilter.toLowerCase();
  const matches = tickets.filter(
    ticket => !search || [ticket.id, ticket.title, ticket.assignee, ticket.priority].some(value => value.toLowerCase().includes(search))
  );
  const sorted = [...matches].sort((a, b) => {
    for (const { id, desc } of sorting) {
      const result = compare(a, b, id as keyof Ticket);
      if (result !== 0) {
        return desc ? -result : result;
      }
    }
    return 0;
  });
  const start = pagination.pageIndex * pagination.pageSize;
  return { data: sorted.slice(start, start + pagination.pageSize), rowCount: sorted.length };
};

const columns: ColumnDef<Ticket>[] = [
  { id: 'id', header: 'Ticket', accessor: 'id' },
  { id: 'title', header: 'Title', accessor: 'title' },
  { id: 'assignee', header: 'Assignee', accessor: 'assignee' },
  { id: 'priority', header: 'Priority', accessor: 'priority' },
  { id: 'opened', header: 'Opened', accessor: 'opened', cell: ({ row }) => new Date(row.original.opened).toLocaleDateString() }
];

const table = document.querySelector<DataTableElement<Ticket>>('#server-table')!;
table.getRowId = row => row.id;
table.columns = columns;
table.loadData = fetchTickets;
