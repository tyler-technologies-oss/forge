import '@tylertech/forge-table';
import '@tylertech/forge-table/features/sorting';
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';

interface Employee {
  name: string;
  department: string;
  salary: number;
  startDate: Date;
}

const columns: ColumnDef<Employee>[] = [
  { header: 'Name', accessor: 'name' },
  { header: 'Department', accessor: 'department' },
  { header: 'Salary', accessor: 'salary', dataType: 'number', align: 'end', cell: ({ row }) => `$${row.original.salary.toLocaleString()}` },
  { header: 'Start date', accessor: 'startDate', dataType: 'date', cell: ({ row }) => row.original.startDate.toLocaleDateString() }
];

const data: Employee[] = [
  { name: 'Ada Lovelace', department: 'Engineering', salary: 128000, startDate: new Date(2019, 2, 11) },
  { name: 'Grace Hopper', department: 'Engineering', salary: 142000, startDate: new Date(2016, 8, 5) },
  { name: 'Katherine Johnson', department: 'Research', salary: 118000, startDate: new Date(2018, 0, 22) },
  { name: 'Margaret Hamilton', department: 'Research', salary: 136000, startDate: new Date(2015, 5, 30) },
  { name: 'Alan Turing', department: 'Research', salary: 124000, startDate: new Date(2020, 10, 2) },
  { name: 'Barbara Liskov', department: 'Engineering', salary: 131000, startDate: new Date(2017, 3, 17) },
  { name: 'Dennis Ritchie', department: 'Operations', salary: 98000, startDate: new Date(2021, 6, 8) },
  { name: 'Radia Perlman', department: 'Operations', salary: 105000, startDate: new Date(2022, 1, 14) }
];

const table = document.querySelector<DataTableElement<Employee>>('#sorting-table')!;
table.columns = columns;
table.data = data;
