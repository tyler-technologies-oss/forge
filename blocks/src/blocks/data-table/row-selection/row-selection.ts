import '@tylertech/forge-table';
import '@tylertech/forge-table/features/row-selection';
import type { ColumnDef, DataTableElement, RowSelectionType } from '@tylertech/forge-table';
import type { IButtonComponent } from '@tylertech/forge/button';
import type { ISelectComponent } from '@tylertech/forge/select';

interface Ticket {
  id: string;
  title: string;
  assignee: string;
  priority: string;
  status: string;
}

const columns: ColumnDef<Ticket>[] = [
  { header: 'Ticket', accessor: 'id', width: 110 },
  { header: 'Title', accessor: 'title' },
  { header: 'Assignee', accessor: 'assignee', width: 160 },
  { header: 'Priority', accessor: 'priority', width: 120 },
  { header: 'Status', accessor: 'status', width: 140 }
];

const data: Ticket[] = [
  { id: 'SUP-101', title: 'Password reset email not delivered', assignee: 'Ada Lovelace', priority: 'High', status: 'Open' },
  { id: 'SUP-102', title: 'Export to CSV fails for large reports', assignee: 'Grace Hopper', priority: 'High', status: 'In progress' },
  { id: 'SUP-103', title: 'Update the footer links', assignee: 'Katherine Johnson', priority: 'Low', status: 'Open' },
  { id: 'SUP-104', title: 'Dashboard loads slowly on first visit', assignee: 'Margaret Hamilton', priority: 'Medium', status: 'In progress' },
  { id: 'SUP-105', title: 'Add dark theme to the settings page', assignee: 'Alan Turing', priority: 'Low', status: 'Backlog' },
  { id: 'SUP-106', title: 'Duplicate invoices after a retry', assignee: 'Barbara Liskov', priority: 'High', status: 'Open' },
  { id: 'SUP-107', title: 'Timezone is wrong in the audit log', assignee: 'Dennis Ritchie', priority: 'Medium', status: 'Backlog' },
  { id: 'SUP-108', title: 'Keyboard focus is lost after closing a dialog', assignee: 'Radia Perlman', priority: 'Medium', status: 'In progress' }
];

const table = document.querySelector<DataTableElement<Ticket>>('#selection-table')!;
const modeSelect = document.querySelector<ISelectComponent>('#selection-mode')!;
const summary = document.querySelector<HTMLElement>('#selection-summary')!;
const clearButton = document.querySelector<IButtonComponent>('#clear-selection')!;

let selectedIds: string[] = [];

const updateSummary = (): void => {
  const count = selectedIds.length;
  summary.textContent = count === 0 ? 'No tickets selected' : `${count} ${count === 1 ? 'ticket' : 'tickets'} selected`;
  clearButton.disabled = count === 0;
};

const clearSelection = (): void => {
  selectedIds.forEach(id => table.getRow(id)?.toggleSelected(false));
};

table.getRowId = ticket => ticket.id;
table.columns = columns;
table.data = data;

table.addEventListener('forge-data-table-row-select', ({ detail }) => {
  selectedIds = Object.keys(detail).filter(id => detail[id]);
  updateSummary();
});

modeSelect.value = 'multiple';
modeSelect.addEventListener('change', ({ detail }) => {
  clearSelection();
  table.rowSelection = detail as RowSelectionType;
});

clearButton.addEventListener('click', clearSelection);
