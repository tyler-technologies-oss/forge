import '@tylertech/forge-table';
import '@tylertech/forge-table/features/pagination';
import '@tylertech/forge/paginator';
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';

interface Ticket {
  id: number;
  title: string;
  assignee: string;
  priority: string;
}

const ASSIGNEES = ['Priya Natarajan', 'Marcus Webb', 'Elena Rossi', 'Aisha Khan', 'Jonas Lindqvist'];
const PRIORITIES = ['Low', 'Medium', 'High'];
const TICKET_COUNT = 47;

const columns: ColumnDef<Ticket>[] = [
  { header: 'Ticket', property: 'id', dataType: 'number' },
  { header: 'Title', property: 'title' },
  { header: 'Assignee', property: 'assignee' },
  { header: 'Priority', property: 'priority' }
];

const data: Ticket[] = Array.from({ length: TICKET_COUNT }, (_, index) => ({
  id: 1001 + index,
  title: `Support request ${index + 1}`,
  assignee: ASSIGNEES[index % ASSIGNEES.length],
  priority: PRIORITIES[index % PRIORITIES.length]
}));

const table = document.querySelector<DataTableElement<Ticket>>('#pagination-table')!;
table.columns = columns;
table.data = data;
