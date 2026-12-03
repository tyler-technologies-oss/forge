import '@tylertech/forge-table';
import '@tylertech/forge-table/features/filtering';
import '@tylertech/forge-table/features/ordering';
import '@tylertech/forge-table/features/pinning';
import '@tylertech/forge-table/features/row-selection';
import '@tylertech/forge-table/features/sorting';
import '@tylertech/forge-table/features/visibility';
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';

interface Employee {
  name: string;
  department: string;
  location: string;
  salary: number;
}

const columns: ColumnDef<Employee>[] = [
  { header: 'Name', property: 'name', hideable: false },
  { header: 'Department', property: 'department' },
  { header: 'Location', property: 'location' },
  { header: 'Salary', property: 'salary', dataType: 'number', align: 'end', format: row => `$${row.salary.toLocaleString()}` }
];

const data: Employee[] = [
  { name: 'Ada Lovelace', department: 'Engineering', location: 'Austin', salary: 128000 },
  { name: 'Grace Hopper', department: 'Engineering', location: 'Boston', salary: 142000 },
  { name: 'Katherine Johnson', department: 'Research', location: 'Austin', salary: 118000 },
  { name: 'Margaret Hamilton', department: 'Research', location: 'Boston', salary: 136000 },
  { name: 'Alan Turing', department: 'Research', location: 'Denver', salary: 124000 },
  { name: 'Barbara Liskov', department: 'Engineering', location: 'Denver', salary: 131000 }
];

const table = document.querySelector<DataTableElement<Employee>>('#tools-table')!;
table.sortable = true;
table.reorderable = true;
table.hideable = true;
table.pinnable = true;
table.columns = columns;
table.data = data;
