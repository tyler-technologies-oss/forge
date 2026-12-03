import '@tylertech/forge-table';
import '@tylertech/forge-table/features/cell-spanning';
import type { ColumnDef, DataTableElement } from '@tylertech/forge-table';

interface Assignment {
  id: string;
  office: string;
  team: string;
  member: string;
  hours: number;
  isTotal?: boolean;
}

const TOTAL_LABEL_COLUMN_SPAN = 3;

const assignments: Assignment[] = [
  { id: '1', office: 'Austin', team: 'Platform', member: 'Ada Lovelace', hours: 38 },
  { id: '2', office: 'Austin', team: 'Platform', member: 'Grace Hopper', hours: 40 },
  { id: '3', office: 'Austin', team: 'Design', member: 'Margaret Hamilton', hours: 32 },
  { id: '4', office: 'Boston', team: 'Platform', member: 'Alan Turing', hours: 36 },
  { id: '5', office: 'Boston', team: 'Support', member: 'Barbara Liskov', hours: 40 },
  { id: '6', office: 'Boston', team: 'Support', member: 'Dennis Ritchie', hours: 24 },
  { id: '7', office: 'Boston', team: 'Support', member: 'Radia Perlman', hours: 40 }
];

const totalHours = assignments.reduce((sum, { hours }) => sum + hours, 0);
const data: Assignment[] = [...assignments, { id: 'total', office: 'Total hours', team: '', member: '', hours: totalHours, isTotal: true }];

const columns: ColumnDef<Assignment>[] = [
  { id: 'office', header: 'Office', property: 'office', spanRows: true, spanColumns: ({ row }) => (row.original.isTotal ? TOTAL_LABEL_COLUMN_SPAN : 1) },
  { id: 'team', header: 'Team', property: 'team', spanRows: true },
  { id: 'member', header: 'Member', property: 'member' },
  { id: 'hours', header: 'Hours', property: 'hours', dataType: 'number', align: 'end' }
];

const table = document.querySelector<DataTableElement<Assignment>>('#spanning-table')!;
table.getRowId = assignment => assignment.id;
table.columns = columns;
table.data = data;
