import '@tylertech/forge-table';
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';

interface Project {
  name: string;
  owner: string;
  status: string;
  budget: number;
}

const columns: ColumnDef<Project>[] = [
  { header: 'Project', accessor: 'name' },
  { header: 'Owner', accessor: 'owner' },
  { header: 'Status', accessor: 'status' },
  { header: 'Budget', accessor: 'budget', dataType: 'number', align: 'end', cell: ({ row }) => `$${row.original.budget.toLocaleString()}` }
];

const data: Project[] = [
  { name: 'Water main replacement', owner: 'Public Works', status: 'In progress', budget: 1250000 },
  { name: 'Library renovation', owner: 'Facilities', status: 'Planning', budget: 480000 },
  { name: 'Bus shelter upgrades', owner: 'Transit', status: 'Complete', budget: 215000 },
  { name: 'Park lighting', owner: 'Parks and Recreation', status: 'In progress', budget: 96000 },
  { name: 'Permit portal', owner: 'Information Technology', status: 'Planning', budget: 330000 }
];

const table = document.querySelector<DataTableElement<Project>>('#basic-table')!;
table.columns = columns;
table.data = data;
