import '@tylertech/forge-table';
import '@tylertech/forge-table/features/grouping';
import '@tylertech/forge-table/features/visibility';
import '@tylertech/forge-table/features/ordering';
import '@tylertech/forge-table/features/aggregation';
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';

interface TimeEntry {
  id: number;
  employee: string;
  project: string;
  role: string;
  hours: number;
}

const columns: ColumnDef<TimeEntry>[] = [
  { header: 'Employee', accessor: 'employee' },
  { header: 'Project', accessor: 'project' },
  { header: 'Role', accessor: 'role' },
  { header: 'Hours', accessor: 'hours', dataType: 'number', align: 'end', aggregate: 'sum' }
];

const data: TimeEntry[] = [
  { id: 1, employee: 'Priya Natarajan', project: 'Website launch', role: 'Designer', hours: 34 },
  { id: 2, employee: 'Marcus Webb', project: 'Website launch', role: 'Developer', hours: 40 },
  { id: 3, employee: 'Elena Rossi', project: 'Website launch', role: 'Developer', hours: 38 },
  { id: 4, employee: 'Aisha Khan', project: 'Data migration', role: 'Analyst', hours: 36 },
  { id: 5, employee: 'Jonas Lindqvist', project: 'Data migration', role: 'Developer', hours: 42 },
  { id: 6, employee: 'Tomás Herrera', project: 'Data migration', role: 'Analyst', hours: 28 },
  { id: 7, employee: 'Grace Okafor', project: 'Staff training', role: 'Designer', hours: 16 },
  { id: 8, employee: 'Marcus Webb', project: 'Staff training', role: 'Developer', hours: 8 }
];

const table = document.querySelector<DataTableElement<TimeEntry>>('#grouping-single-column-table')!;
table.columns = columns;
table.data = data;
table.getRowId = row => String(row.id);
table.grouping = ['project', 'role'];

const expandFirstGroups = async (): Promise<void> => {
  await table.updateComplete;
  const firstGroup = table.getRowModel()?.rows[0];
  firstGroup?.toggleExpanded(true);
  await table.updateComplete;
  table.getRowModel()?.rows[1]?.toggleExpanded(true);
};

expandFirstGroups();
