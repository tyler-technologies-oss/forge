import '@tylertech/forge-table';
// import '@tylertech/forge-table/features/ordering';
import '@tylertech/forge-table/features/pinning';
// import '@tylertech/forge-table/features/resizing';
import '@tylertech/forge-table/features/sorting';
import '@tylertech/forge-table/features/visibility';
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';

interface Employee {
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  title: string;
  location: string;
  salary: number;
  startDate: Date;
}

const columns: ColumnDef<Employee>[] = [
  { header: 'Name', accessor: 'name', width: 180, pin: 'start', hideable: false, headerColumn: true },
  { id: 'employee-id', header: 'Employee ID', accessor: 'employeeId', width: 140, hidden: true },
  {
    header: 'Contact',
    columns: [
      { header: 'Email', accessor: 'email', width: 260 },
      { header: 'Phone', accessor: 'phone', width: 160 }
    ]
  },
  { header: 'Department', accessor: 'department', width: 160 },
  { header: 'Title', accessor: 'title', width: 200 },
  { header: 'Location', accessor: 'location', width: 160 },
  { header: 'Salary', accessor: 'salary', width: 130, dataType: 'number', align: 'end', cell: ({ row }) => `$${row.original.salary.toLocaleString()}` },
  { header: 'Start date', accessor: 'startDate', width: 150, dataType: 'date', cell: ({ row }) => row.original.startDate.toLocaleDateString() }
];

const data: Employee[] = [
  {
    employeeId: 'E-1001',
    name: 'Ada Lovelace',
    email: 'ada.lovelace@example.com',
    phone: '555-0101',
    department: 'Engineering',
    title: 'Principal Engineer',
    location: 'London',
    salary: 128000,
    startDate: new Date(2019, 2, 11)
  },
  {
    employeeId: 'E-1002',
    name: 'Grace Hopper',
    email: 'grace.hopper@example.com',
    phone: '555-0102',
    department: 'Engineering',
    title: 'Staff Engineer',
    location: 'New York',
    salary: 142000,
    startDate: new Date(2016, 8, 5)
  },
  {
    employeeId: 'E-1003',
    name: 'Katherine Johnson',
    email: 'katherine.johnson@example.com',
    phone: '555-0103',
    department: 'Research',
    title: 'Research Lead',
    location: 'Hampton',
    salary: 118000,
    startDate: new Date(2018, 0, 22)
  },
  {
    employeeId: 'E-1004',
    name: 'Margaret Hamilton',
    email: 'margaret.hamilton@example.com',
    phone: '555-0104',
    department: 'Research',
    title: 'Director of Research',
    location: 'Boston',
    salary: 136000,
    startDate: new Date(2015, 5, 30)
  },
  {
    employeeId: 'E-1005',
    name: 'Alan Turing',
    email: 'alan.turing@example.com',
    phone: '555-0105',
    department: 'Research',
    title: 'Senior Researcher',
    location: 'Manchester',
    salary: 124000,
    startDate: new Date(2020, 10, 2)
  },
  {
    employeeId: 'E-1006',
    name: 'Barbara Liskov',
    email: 'barbara.liskov@example.com',
    phone: '555-0106',
    department: 'Engineering',
    title: 'Architect',
    location: 'Cambridge',
    salary: 131000,
    startDate: new Date(2017, 3, 17)
  },
  {
    employeeId: 'E-1007',
    name: 'Dennis Ritchie',
    email: 'dennis.ritchie@example.com',
    phone: '555-0107',
    department: 'Operations',
    title: 'Systems Engineer',
    location: 'Murray Hill',
    salary: 98000,
    startDate: new Date(2021, 6, 8)
  },
  {
    employeeId: 'E-1008',
    name: 'Radia Perlman',
    email: 'radia.perlman@example.com',
    phone: '555-0108',
    department: 'Operations',
    title: 'Network Engineer',
    location: 'Seattle',
    salary: 105000,
    startDate: new Date(2022, 1, 14)
  }
];

const table = document.querySelector<DataTableElement<Employee>>('#columns-table')!;
table.columns = columns;
table.data = data;
