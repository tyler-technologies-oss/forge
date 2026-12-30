import type { IColumnConfiguration, ITableComponent } from '@tylertech/forge';
import { IconRegistry } from '@tylertech/forge/icon';
import type { IMultiSelectHeaderComponent } from '@tylertech/forge/multi-select-header';
import type { IToolbarComponent } from '@tylertech/forge/toolbar';
import { tylIconDelete, tylIconDownload } from '@tylertech/tyler-icons';

IconRegistry.define([tylIconDelete, tylIconDownload]);

interface IEmployee {
  id: number;
  name: string;
  department: string;
  title: string;
  email: string;
}

const table = document.querySelector<ITableComponent>('#employee-table');
const titleToolbar = document.querySelector<IToolbarComponent>('#title-toolbar');
const multiSelectHeader = document.querySelector<IMultiSelectHeaderComponent>('#multi-select-header');
const deleteButton = document.querySelector<HTMLElement>('#delete-button');
const addButton = document.querySelector<HTMLElement>('#add-button');
const selectionStatus = document.querySelector<HTMLElement>('#selection-status');

const columnConfigurations: IColumnConfiguration[] = [
  { property: 'name', header: 'Name' },
  { property: 'department', header: 'Department' },
  { property: 'title', header: 'Title' },
  { property: 'email', header: 'Email' }
];

const data: IEmployee[] = [
  { id: 1, name: 'Alice Johnson', department: 'Engineering', title: 'Senior Developer', email: 'alice.johnson@example.com' },
  { id: 2, name: 'Bob Smith', department: 'Marketing', title: 'Marketing Manager', email: 'bob.smith@example.com' },
  { id: 3, name: 'Carol Williams', department: 'Engineering', title: 'Tech Lead', email: 'carol.williams@example.com' },
  { id: 4, name: 'David Brown', department: 'Sales', title: 'Account Executive', email: 'david.brown@example.com' },
  { id: 5, name: 'Eva Martinez', department: 'HR', title: 'HR Specialist', email: 'eva.martinez@example.com' },
  { id: 6, name: 'Frank Lee', department: 'Finance', title: 'Financial Analyst', email: 'frank.lee@example.com' }
];

const formatEmployeeCount = (count: number): string => `${count} ${count === 1 ? 'employee' : 'employees'}`;

const announce = (message: string): void => {
  if (selectionStatus) {
    selectionStatus.textContent = message;
  }
};

const updateHeader = (): void => {
  if (!table || !titleToolbar || !multiSelectHeader) {
    return;
  }
  const count = table.getSelectedRows().length;
  const text = `${formatEmployeeCount(count)} selected`;
  multiSelectHeader.text = text;
  multiSelectHeader.hidden = count === 0;
  titleToolbar.hidden = count > 0;
  announce(count > 0 ? text : 'No employees selected');
};

if (table) {
  table.columnConfigurations = columnConfigurations;
  table.data = data;
  table.addEventListener('forge-table-select', updateHeader);
  table.addEventListener('forge-table-select-all', updateHeader);
}

deleteButton?.addEventListener('click', () => {
  if (!table) {
    return;
  }
  const selectedIds = new Set(table.getSelectedRows().map(({ id }: IEmployee) => id));
  table.clearSelections();
  table.data = table.data.filter(({ id }: IEmployee) => !selectedIds.has(id));
  updateHeader();
  announce(`${formatEmployeeCount(selectedIds.size)} deleted`);
  addButton?.focus();
});
