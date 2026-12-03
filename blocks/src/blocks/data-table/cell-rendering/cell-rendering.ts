import '@tylertech/forge-table';
import { IconRegistry } from '@tylertech/forge/icon';
import { tylIconDelete, tylIconMoreVert } from '@tylertech/tyler-icons';
import { actionCell, badgeCell, linkCell, meterCell, ratingCell } from '@tylertech/forge-table';
import type { BadgeTheme } from '@tylertech/forge/badge';
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';

IconRegistry.define([tylIconDelete, tylIconMoreVert]);

interface TeamMember {
  id: number;
  name: string;
  email: string;
  status: string;
  rating: number;
  utilization: number;
  hourlyRate: number;
  notes: string;
}

const STATUS_THEMES: Record<string, BadgeTheme> = {
  Active: 'success',
  'On leave': 'warning',
  Contractor: 'info'
};

const setStatus = (member: TeamMember, status: string): void => {
  table.data = table.data.map(item => (item.id === member.id ? { ...item, status } : item));
};

const columns: ColumnDef<TeamMember>[] = [
  { header: 'Name', accessor: 'name', headerColumn: true },
  { header: 'Email', accessor: 'email', width: 260, template: linkCell({ type: 'email' }) },
  {
    header: 'Status',
    accessor: 'status',
    template: badgeCell({ badges: ({ cell }) => ({ text: String(cell.getValue()), theme: STATUS_THEMES[String(cell.getValue())] }) })
  },
  { header: 'Rating', accessor: 'rating', template: ratingCell({ min: 0, max: 5 }) },
  {
    header: 'Utilization',
    accessor: 'utilization',
    template: meterCell({ min: 0, max: 100, low: 40, high: 75, optimum: 100, valueMode: 'percentage' })
  },
  { header: 'Hourly rate', accessor: 'hourlyRate', dataType: 'number', align: 'end', format: row => `$${row.hourlyRate.toFixed(2)}` },
  { header: 'Notes', accessor: 'notes', width: 220, editable: true },
  {
    id: 'actions',
    header: 'Actions',
    align: 'end',
    stopRowClickPropagation: true,
    template: actionCell([
      {
        text: 'Delete',
        icon: 'delete',
        onClick: ({ row }) => {
          table.data = table.data.filter(item => item.id !== row.original.id);
        }
      },
      {
        text: 'More',
        icon: 'more_vert',
        items: [
          { text: 'Mark as active', onClick: ({ row }) => setStatus(row.original, 'Active') },
          { text: 'Mark as on leave', onClick: ({ row }) => setStatus(row.original, 'On leave') }
        ]
      }
    ])
  }
];

const data: TeamMember[] = [
  {
    id: 1,
    name: 'Ada Lovelace',
    email: 'ada.lovelace@example.com',
    status: 'Active',
    rating: 4.8,
    utilization: 82,
    hourlyRate: 96.5,
    notes: 'Leads the platform team'
  },
  {
    id: 2,
    name: 'Grace Hopper',
    email: 'grace.hopper@example.com',
    status: 'Active',
    rating: 4.5,
    utilization: 64,
    hourlyRate: 104,
    notes: 'Mentors new hires'
  },
  {
    id: 3,
    name: 'Katherine Johnson',
    email: 'katherine.johnson@example.com',
    status: 'On leave',
    rating: 4.9,
    utilization: 0,
    hourlyRate: 88.25,
    notes: 'Returns next month'
  },
  {
    id: 4,
    name: 'Alan Turing',
    email: 'alan.turing@example.com',
    status: 'Contractor',
    rating: 3.7,
    utilization: 35,
    hourlyRate: 120,
    notes: 'Part-time through June'
  },
  {
    id: 5,
    name: 'Radia Perlman',
    email: 'radia.perlman@example.com',
    status: 'Active',
    rating: 4.2,
    utilization: 91,
    hourlyRate: 99.75,
    notes: 'Reviewing network designs'
  }
];

const table = document.querySelector<DataTableElement<TeamMember>>('#cell-rendering-table')!;
table.columns = columns;
table.data = data;
