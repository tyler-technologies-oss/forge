import '@tylertech/forge-table';
import '@tylertech/forge-table/features/filtering';
import '@tylertech/forge-table/data-table/features/filter';
import {
  filterFn_equals,
  filterFn_greaterThan,
  filterFn_includesString,
  filterFn_inDateRange,
  filterFn_inNumberRange,
  filterFn_lessThan,
  filterFn_startsWith
} from '@tylertech/forge-table';
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';

interface Employee {
  name: string;
  department: string;
  salary: number;
  startDate: Date;
}

const columns: ColumnDef<Employee>[] = [
  {
    header: 'Name',
    accessor: 'name',
    filter: [filterFn_includesString, { filterFn: filterFn_startsWith, label: 'Starts with' }, { filterFn: filterFn_equals, label: 'Equals' }]
  },
  {
    header: 'Department',
    accessor: 'department',
    filter: { filterFn: filterFn_equals, field: { type: 'select' } }
  },
  {
    header: 'Salary',
    accessor: 'salary',
    dataType: 'number',
    align: 'end',
    cell: ({ row }) => `$${row.original.salary.toLocaleString()}`,
    filter: [filterFn_inNumberRange, filterFn_greaterThan, filterFn_lessThan]
  },
  {
    header: 'Start date',
    accessor: 'startDate',
    dataType: 'date',
    cell: ({ row }) => row.original.startDate.toLocaleDateString(),
    filter: filterFn_inDateRange
  }
];

const data: Employee[] = [
  { name: 'Ada Lovelace', department: 'Engineering', salary: 128000, startDate: new Date(2019, 2, 11) },
  { name: 'Grace Hopper', department: 'Engineering', salary: 142000, startDate: new Date(2016, 8, 5) },
  { name: 'Katherine Johnson', department: 'Research', salary: 118000, startDate: new Date(2018, 0, 22) },
  { name: 'Margaret Hamilton', department: 'Research', salary: 136000, startDate: new Date(2015, 5, 30) },
  { name: 'Alan Turing', department: 'Research', salary: 124000, startDate: new Date(2020, 10, 2) },
  { name: 'Barbara Liskov', department: 'Engineering', salary: 131000, startDate: new Date(2017, 3, 17) },
  { name: 'Dennis Ritchie', department: 'Operations', salary: 98000, startDate: new Date(2021, 6, 8) },
  { name: 'Radia Perlman', department: 'Operations', salary: 105000, startDate: new Date(2022, 1, 14) },
  { name: 'Donald Knuth', department: 'Research', salary: 139000, startDate: new Date(2014, 9, 1) },
  { name: 'Frances Allen', department: 'Engineering', salary: 133000, startDate: new Date(2018, 4, 23) }
];

const table = document.querySelector<DataTableElement<Employee>>('#filtering-table')!;
table.columns = columns;
table.data = data;
