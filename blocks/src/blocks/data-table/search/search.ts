import '@tylertech/forge-table';
import '@tylertech/forge-table/features/filtering';
import { filterFn_includesString, filterFn_startsWith } from '@tylertech/forge-table';
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';

interface Employee {
  name: string;
  department: string;
  location: string;
  title: string;
}

const columns: ColumnDef<Employee>[] = [
  { header: 'Name', accessor: 'name' },
  { header: 'Department', accessor: 'department' },
  { header: 'Title', accessor: 'title' },
  { header: 'Location', accessor: 'location' }
];

const data: Employee[] = [
  { name: 'Ada Lovelace', department: 'Engineering', location: 'Austin', title: 'Staff Engineer' },
  { name: 'Grace Hopper', department: 'Engineering', location: 'Boston', title: 'Principal Engineer' },
  { name: 'Katherine Johnson', department: 'Research', location: 'Austin', title: 'Senior Analyst' },
  { name: 'Margaret Hamilton', department: 'Research', location: 'Boston', title: 'Research Director' },
  { name: 'Alan Turing', department: 'Research', location: 'Denver', title: 'Research Scientist' },
  { name: 'Barbara Liskov', department: 'Engineering', location: 'Denver', title: 'Engineering Manager' },
  { name: 'Dennis Ritchie', department: 'Operations', location: 'Austin', title: 'Systems Administrator' },
  { name: 'Radia Perlman', department: 'Operations', location: 'Seattle', title: 'Network Architect' }
];

const table = document.querySelector<DataTableElement<Employee>>('#search-table')!;
table.columns = columns;
table.filter = [filterFn_includesString, { filterFn: filterFn_startsWith, label: 'Starts with' }];
table.data = data;
