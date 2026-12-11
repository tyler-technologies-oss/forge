import '@tylertech/forge-table';
import '@tylertech/forge-table/features/filtering';
import '@tylertech/forge-table/data-table/features/filter';
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';

interface Employee {
  name: string;
  department: string;
  location: string;
  salary: number;
}

const SALARY_LOW = 100000;
const SALARY_HIGH = 130000;

const getSalaryBucket = ({ salary }: Employee): string[] => {
  if (salary < SALARY_LOW) {
    return ['Under $100,000'];
  }
  return [salary < SALARY_HIGH ? '$100,000 - $129,999' : '$130,000 and over'];
};

const columns: ColumnDef<Employee>[] = [
  { header: 'Name', accessor: 'name' },
  { header: 'Department', accessor: 'department', facet: true },
  { header: 'Location', accessor: 'location', facet: { limit: 3 } },
  {
    header: 'Salary',
    accessor: 'salary',
    dataType: 'number',
    align: 'end',
    cell: ({ row }) => `$${row.original.salary.toLocaleString()}`,
    getUniqueValues: getSalaryBucket,
    facet: true,
    facetSort: 'name'
  }
];

const data: Employee[] = [
  { name: 'Ada Lovelace', department: 'Engineering', location: 'Austin', salary: 128000 },
  { name: 'Grace Hopper', department: 'Engineering', location: 'Boston', salary: 142000 },
  { name: 'Katherine Johnson', department: 'Research', location: 'Austin', salary: 118000 },
  { name: 'Margaret Hamilton', department: 'Research', location: 'Boston', salary: 136000 },
  { name: 'Alan Turing', department: 'Research', location: 'Denver', salary: 124000 },
  { name: 'Barbara Liskov', department: 'Engineering', location: 'Denver', salary: 131000 },
  { name: 'Dennis Ritchie', department: 'Operations', location: 'Austin', salary: 98000 },
  { name: 'Radia Perlman', department: 'Operations', location: 'Seattle', salary: 105000 },
  { name: 'Donald Knuth', department: 'Research', location: 'Seattle', salary: 139000 },
  { name: 'Frances Allen', department: 'Engineering', location: 'Boston', salary: 133000 }
];

const table = document.querySelector<DataTableElement<Employee>>('#facets-table')!;
table.columns = columns;
table.data = data;
