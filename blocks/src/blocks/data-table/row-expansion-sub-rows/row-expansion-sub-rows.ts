import '@tylertech/forge-table';
import '@tylertech/forge-table/features/expanding';
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';

interface Task {
  id: string;
  name: string;
  owner: string;
  status: string;
  due: Date;
  children?: Task[];
}

const columns: ColumnDef<Task>[] = [
  { header: 'Task', accessor: 'name' },
  { header: 'Owner', accessor: 'owner' },
  { header: 'Status', accessor: 'status' },
  { header: 'Due', accessor: 'due', dataType: 'date', cell: ({ row }) => row.original.due.toLocaleDateString() }
];

const data: Task[] = [
  {
    id: 'launch',
    name: 'Website launch',
    owner: 'Priya Natarajan',
    status: 'In progress',
    due: new Date(2026, 11, 18),
    children: [
      { id: 'launch-design', name: 'Finalize designs', owner: 'Marcus Webb', status: 'Done', due: new Date(2026, 10, 20) },
      { id: 'launch-build', name: 'Build pages', owner: 'Elena Rossi', status: 'In progress', due: new Date(2026, 11, 8) },
      { id: 'launch-qa', name: 'Accessibility review', owner: 'Tomás Herrera', status: 'Not started', due: new Date(2026, 11, 14) }
    ]
  },
  {
    id: 'migration',
    name: 'Data migration',
    owner: 'Aisha Khan',
    status: 'Not started',
    due: new Date(2027, 0, 29),
    children: [
      { id: 'migration-map', name: 'Map legacy fields', owner: 'Aisha Khan', status: 'Not started', due: new Date(2027, 0, 8) },
      { id: 'migration-run', name: 'Dry run import', owner: 'Jonas Lindqvist', status: 'Not started', due: new Date(2027, 0, 22) }
    ]
  },
  { id: 'training', name: 'Staff training', owner: 'Grace Okafor', status: 'Done', due: new Date(2026, 10, 14) }
];

const table = document.querySelector<DataTableElement<Task>>('#row-expansion-sub-rows-table')!;
table.columns = columns;
table.data = data;
table.getRowId = row => row.id;
table.getSubRows = row => row.children;

const expandFirstTask = async (): Promise<void> => {
  await table.updateComplete;
  table.getRow('launch')?.toggleExpanded(true);
};

expandFirstTask();
