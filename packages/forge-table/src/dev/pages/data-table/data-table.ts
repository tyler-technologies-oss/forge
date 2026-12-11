/* eslint-disable camelcase -- TanStack exports its built-in filter functions with underscores */
import '$src/shared';
import '@tylertech/forge-table';
import '@tylertech/forge-table/features/all';
import '@tylertech/forge-table/data-table/features/filter';
import { fuzzyFilter, fuzzySort } from '@tylertech/forge-table/data-table/features/fuzzy';
import './data-table.scss';
import { FakeServer } from './fake-server.js';
import '@tylertech/forge/paginator';
import { CurrencyFormatter, DateFormatter, NumberFormatter } from '@tylertech/forge-core';
import type { BadgeTheme } from '@tylertech/forge/badge';
import type { ISelectComponent } from '@tylertech/forge/select';
import type { ISwitchComponent } from '@tylertech/forge/switch';
import {
  actionCell,
  badgeCell,
  filterFn_empty,
  filterFn_equals,
  filterFn_greaterThan,
  filterFn_inNumberRange,
  filterFn_includesString,
  filterFn_lessThan,
  filterFn_startsWith,
  linkCell,
  meterCell,
  ratingCell,
  registerFilterFns
} from '@tylertech/forge-table';
import type { ColumnAggregation, ColumnDef, DataTableElement, RowSelectionType } from '@tylertech/forge-table';
import { IconRegistry } from '@tylertech/forge';
import { tylIconContentCopy, tylIconDelete, tylIconEdit, tylIconMoreVert, tylIconStar } from '@tylertech/tyler-icons';

IconRegistry.define([tylIconEdit, tylIconDelete, tylIconStar, tylIconMoreVert, tylIconContentCopy]);

interface RowData {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  salary: number;
  performanceRating: number;
  bonusRate: number;
  startDate: Date;
  city: string;
  state: string;
  notes: string;
  children?: RowData[];
}

const NUMERIC_AGGREGATION_PROPERTIES = new Set(['salary', 'performanceRating', 'bonusRate']);
const DATE_AGGREGATION_PROPERTIES = new Set(['startDate']);
const DATE_AGGREGATIONS = new Set(['min', 'max', 'extent', 'count']);

const bonusRateFormatter = new NumberFormatter({ percentage: true, minimumFractionDigits: 1, maximumFractionDigits: 1 });

const TOP_PERFORMER_RATING = 4.5;

const DEPARTMENT_THEMES: Record<string, BadgeTheme> = {
  Engineering: 'primary',
  Marketing: 'tertiary',
  Sales: 'success',
  HR: 'warning',
  Finance: 'info'
};

const performanceMeter = meterCell({ min: 0, max: 5, low: 3, high: 4, optimum: 5 });

const tagsBadges = badgeCell({
  badges: ({ row }) => [
    { text: row.original.department, theme: DEPARTMENT_THEMES[row.original.department] },
    ...(row.original.performanceRating >= TOP_PERFORMER_RATING ? [{ text: 'Top performer', theme: 'success' as const, strong: true, icon: 'star' }] : [])
  ]
});

const actionsColumn: ColumnDef<RowData> = {
  id: 'actions',
  header: 'Actions',
  align: 'end',
  resizable: false,
  stopRowClickPropagation: true,
  cell: actionCell([
    { text: 'Edit', icon: 'edit', defaultAction: true, onClick: ({ row }) => console.log('edit', row.original) },
    { text: 'Delete', icon: 'delete', onClick: ({ row }) => console.log('delete', row.original) },
    {
      text: 'More',
      icon: 'more_vert',
      items: [
        { text: 'Duplicate', icon: 'content_copy', onClick: ({ row }) => console.log('duplicate', row.original) },
        'divider',
        {
          label: 'Status',
          items: [
            { text: 'Archive', onClick: ({ row }) => console.log('archive', row.original) },
            { text: 'Flagged', type: 'checkbox', onClick: ({ row }) => console.log('flag', row.original) }
          ]
        }
      ]
    }
  ])
};

registerFilterFns({
  equals: filterFn_equals,
  startsWith: filterFn_startsWith,
  greaterThan: filterFn_greaterThan,
  lessThan: filterFn_lessThan,
  empty: filterFn_empty,
  inNumberRange: filterFn_inNumberRange
});

const textFilterFns = [filterFn_includesString, filterFn_startsWith, filterFn_equals, filterFn_empty];
const numberFilterFns = [filterFn_equals, filterFn_greaterThan, filterFn_lessThan, filterFn_inNumberRange];

const BONUS_RATE_LOW = 0.05;
const BONUS_RATE_HIGH = 0.1;
const SALARY_LOW = 60_000;
const SALARY_HIGH = 100_000;
const RECENT_HIRE_YEAR = 2024;
const NEW_HIRE_YEAR = 2020;

const getSalaryBucket = ({ salary }: RowData): string[] => {
  if (salary < SALARY_LOW) {
    return ['Under $60,000'];
  }
  return [salary < SALARY_HIGH ? '$60,000 - $99,999' : '$100,000 and over'];
};

const getBonusRateBucket = ({ bonusRate }: RowData): string[] => {
  if (bonusRate < BONUS_RATE_LOW) {
    return ['Under 5%'];
  }
  return [bonusRate < BONUS_RATE_HIGH ? '5% - 9.9%' : '10% and over'];
};

const getStartDateBucket = ({ startDate }: RowData): string[] => {
  const year = startDate.getFullYear();
  if (year < NEW_HIRE_YEAR) {
    return [`Before ${NEW_HIRE_YEAR}`];
  }
  return [year < RECENT_HIRE_YEAR ? `${NEW_HIRE_YEAR} - ${RECENT_HIRE_YEAR - 1}` : `${RECENT_HIRE_YEAR} and later`];
};

const getPerformanceBucket = ({ performanceRating }: RowData): string[] => {
  if (performanceRating < 1) {
    return ['Under 1'];
  } else if (performanceRating < 2) {
    return ['1 - 2'];
  } else if (performanceRating < 3) {
    return ['2 - 3'];
  } else if (performanceRating < 4) {
    return ['3 - 4'];
  } else {
    return ['4 and over'];
  }
};

const makeGroupable = (columns: ColumnDef<RowData>[]): ColumnDef<RowData>[] =>
  columns.map(column => (column.columns ? { ...column, columns: makeGroupable(column.columns as ColumnDef<RowData>[]) } : { ...column, groupable: true }));

const flatColumns: ColumnDef<RowData>[] = makeGroupable([
  { header: 'Id', accessor: 'id', headerColumn: true, dataType: 'number', filter: numberFilterFns },
  { header: 'First Name', accessor: 'firstName', renamable: true, filter: textFilterFns, facet: true },
  { header: 'Last Name', accessor: 'lastName', renamable: true, filter: fuzzyFilter, sortFn: fuzzySort, facet: true },
  { header: 'Email', accessor: 'email', cell: linkCell({ type: 'email' }) },
  { header: 'Phone', accessor: 'phone', cell: linkCell({ type: 'phone' }) },
  { header: 'Department', accessor: 'department', renamable: true, facet: true },
  { header: 'Position', accessor: 'position', renamable: true, facet: true },
  { header: 'Tags', id: 'tags', cell: tagsBadges },
  {
    header: 'Salary',
    accessor: 'salary',
    dataType: 'number',
    format: new CurrencyFormatter(),
    getUniqueValues: getSalaryBucket,
    facet: true,
    facetSort: 'count'
  },
  {
    header: 'Performance rating',
    accessor: 'performanceRating',
    dataType: 'number',
    filter: numberFilterFns,
    facet: true,
    getUniqueValues: getPerformanceBucket,
    cell: ratingCell({ min: 0, max: 5 })
  },
  {
    header: 'Performance',
    accessor: 'performanceRating',
    id: 'performanceMeter',
    dataType: 'number',
    filter: numberFilterFns,
    facet: true,
    getUniqueValues: getPerformanceBucket,
    cell: performanceMeter
  },
  {
    header: 'Bonus rate',
    accessor: 'bonusRate',
    dataType: 'number',
    format: bonusRateFormatter,
    getUniqueValues: getBonusRateBucket,
    facet: true
  },
  {
    header: 'Start date',
    accessor: 'startDate',
    dataType: 'date',
    format: new DateFormatter(),
    getUniqueValues: getStartDateBucket,
    facet: true
  },
  { header: 'City', accessor: 'city', renamable: true, facet: true },
  { header: 'State', accessor: 'state', renamable: true, facet: { limit: 5 } },
  { header: 'Notes', accessor: 'notes', editable: true },
  actionsColumn
]);

const groupedColumns: ColumnDef<RowData>[] = makeGroupable([
  { header: 'Id', accessor: 'id', dataType: 'number', filter: numberFilterFns },
  {
    header: 'Personal Info',
    columns: [
      { header: 'First Name', accessor: 'firstName', renamable: true, facet: true },
      { header: 'Last Name', accessor: 'lastName', renamable: true, facet: true },
      { header: 'Email', accessor: 'email', cell: linkCell({ type: 'email' }) },
      { header: 'Phone', accessor: 'phone', cell: linkCell({ type: 'phone' }) }
    ]
  },
  {
    header: 'Employment',
    columns: [
      { header: 'Department', accessor: 'department', renamable: true, facet: true },
      { header: 'Position', accessor: 'position', renamable: true, facet: true },
      { header: 'Tags', id: 'tags', cell: tagsBadges },
      {
        header: 'Salary',
        accessor: 'salary',
        dataType: 'number',
        format: new CurrencyFormatter(),
        getUniqueValues: getSalaryBucket,
        facet: true
      },
      {
        header: 'Performance rating',
        accessor: 'performanceRating',
        dataType: 'number',
        filter: numberFilterFns,
        facet: true,
        cell: ratingCell({ min: 0, max: 5 })
      },
      {
        header: 'Performance',
        accessor: 'performanceRating',
        id: 'performanceMeter',
        dataType: 'number',
        filter: numberFilterFns,
        facet: true,
        cell: performanceMeter
      },
      {
        header: 'Bonus rate',
        accessor: 'bonusRate',
        dataType: 'number',
        format: bonusRateFormatter,
        getUniqueValues: getBonusRateBucket,
        facet: true
      },
      {
        header: 'Start date',
        accessor: 'startDate',
        dataType: 'date',
        format: new DateFormatter(),
        getUniqueValues: getStartDateBucket,
        facet: true
      }
    ]
  },
  {
    header: 'Location',
    columns: [
      { header: 'City', accessor: 'city', renamable: true, facet: true },
      { header: 'State', accessor: 'state', renamable: true, facet: { limit: 5 } }
    ]
  },
  { header: 'Notes', accessor: 'notes', editable: true },
  actionsColumn
]);

const dataTable = document.querySelector('forge-data-table') as DataTableElement<RowData>;
dataTable.columns = flatColumns;
dataTable.filter = [filterFn_includesString, { filterFn: fuzzyFilter, label: 'Fuzzy' }];
dataTable.reorderable = true;
dataTable.hideable = true;
dataTable.pinnable = true;
dataTable.multiSort = false;
dataTable.getSubRows = (row: RowData) => row.children ?? undefined;
dataTable.getRowHasDetail = (row: RowData) => row.id === 2;
dataTable.getRowDetail = (row: RowData) => {
  const detail = document.createElement('div');
  detail.textContent = `Detail for row ${row.id}`;
  return detail;
};

const employees: RowData[] = [
  {
    id: 1,
    firstName: 'Alice',
    lastName: 'Smith',
    email: 'alice.smith@company.com',
    phone: '(555) 123-4567',
    department: 'Engineering',
    position: 'Senior Developer',
    salary: 125000,
    performanceRating: 4.5,
    bonusRate: 0.12,
    startDate: new Date(2019, 2, 18),
    city: 'San Francisco',
    state: 'CA',
    notes: 'Excellent performance',
    children: [
      {
        id: 8,
        firstName: 'Eve',
        lastName: 'Smith',
        email: 'eve.smith@company.com',
        phone: '(555) 987-6543',
        department: 'Engineering',
        position: 'Intern',
        salary: 50000,
        performanceRating: 4.0,
        bonusRate: 0.02,
        startDate: new Date(2024, 0, 15),
        city: 'San Francisco',
        state: 'CA',
        notes: 'Promising intern'
      },
      {
        id: 9,
        firstName: 'Frank',
        lastName: 'Smith',
        email: 'frank.smith@company.com',
        phone: '(555) 654-3210',
        department: 'Engineering',
        position: 'Intern',
        salary: 50000,
        performanceRating: 3.8,
        bonusRate: 0.02,
        startDate: new Date(2024, 0, 20),
        city: 'San Francisco',
        state: 'CA',
        notes: 'Another promising intern'
      },
      {
        id: 10,
        firstName: 'Grace',
        lastName: 'Smith',
        email: 'grace.smith@company.com',
        phone: '(555) 321-9876',
        department: 'Engineering',
        position: 'Intern',
        salary: 50000,
        performanceRating: 3.9,
        bonusRate: 0.02,
        startDate: new Date(2024, 0, 25),
        city: 'San Francisco',
        state: 'CA',
        notes: 'Yet another promising intern'
      }
    ]
  },
  {
    id: 2,
    firstName: 'Alice',
    lastName: 'Johnson',
    email: 'alice.johnson@company.com',
    phone: '(555) 234-5678',
    department: 'Marketing',
    position: 'Marketing Manager',
    salary: 95000,
    performanceRating: 3.8,
    bonusRate: 0.08,
    startDate: new Date(2020, 6, 6),
    city: 'New York',
    state: 'NY',
    notes: 'Strong marketing skills'
  },
  {
    id: 3,
    firstName: 'Bob',
    lastName: 'Brown',
    email: 'bob.brown@company.com',
    phone: '(555) 345-6789',
    department: 'Engineering',
    position: 'Tech Lead',
    salary: 145000,
    performanceRating: 4.9,
    bonusRate: 0.15,
    startDate: new Date(2017, 10, 2),
    city: 'Austin',
    state: 'TX',
    notes: 'Leads the engineering team'
  },
  {
    id: 4,
    firstName: 'Bob',
    lastName: 'Williams',
    email: 'bob.williams@company.com',
    phone: '(555) 456-7890',
    department: 'Sales',
    position: 'Sales Representative',
    salary: 85000,
    performanceRating: 3.2,
    bonusRate: 0.05,
    startDate: new Date(2021, 0, 25),
    city: 'Chicago',
    state: 'IL',
    notes: 'Top sales performer'
  },
  {
    id: 5,
    firstName: 'Charlie',
    lastName: 'Davis',
    email: 'charlie.davis@company.com',
    phone: '(555) 567-8901',
    department: 'Engineering',
    position: 'Junior Developer',
    salary: 75000,
    performanceRating: 3.6,
    bonusRate: 0.0425,
    startDate: new Date(2023, 8, 11),
    city: 'Seattle',
    state: 'WA',
    notes: 'Promising junior developer'
  },
  {
    id: 6,
    firstName: 'Charlie',
    lastName: 'Miller',
    email: 'charlie.miller@company.com',
    phone: '(555) 678-9012',
    department: 'HR',
    position: 'HR Manager',
    salary: 90000,
    performanceRating: 4.1,
    bonusRate: 0.07,
    startDate: new Date(2018, 4, 14),
    city: 'Boston',
    state: 'MA',
    notes: 'HR department lead'
  },
  {
    id: 7,
    firstName: 'David',
    lastName: 'Wilson',
    email: 'david.wilson@company.com',
    phone: '(555) 789-0123',
    department: 'Engineering',
    position: 'Senior Developer',
    salary: 130000,
    performanceRating: 4.7,
    bonusRate: 0.135,
    startDate: new Date(2016, 11, 5),
    city: 'Denver',
    state: 'CO',
    notes: 'Senior developer with high performance'
  },
  {
    id: 8,
    firstName: 'David',
    lastName: 'Moore',
    email: 'david.moore@company.com',
    phone: '(555) 890-1234',
    department: 'Finance',
    position: 'Financial Analyst',
    salary: 80000,
    performanceRating: 3.9,
    bonusRate: 0.06,
    startDate: new Date(2022, 3, 29),
    city: 'Atlanta',
    state: 'GA',
    notes: 'Financial analyst with solid performance'
  }
];

dataTable.data = employees;
dataTable.getRowName = (row: RowData) => `${row.firstName} ${row.lastName}`;

dataTable.addEventListener('forge-data-table-sort', console.log);
dataTable.addEventListener('forge-data-table-filter', console.log);
dataTable.addEventListener('forge-data-table-column-order', console.log);
dataTable.addEventListener('forge-data-table-row-click', console.log);
dataTable.addEventListener('forge-data-table-column-visibility', console.log);

const groupedColumnsToggle = document.querySelector('#opt-grouped-columns') as ISwitchComponent;
groupedColumnsToggle.addEventListener('forge-switch-change', ({ detail: selected }) => {
  dataTable.columns = selected ? groupedColumns : flatColumns;
});

const resizableToggle = document.querySelector('#opt-resizable') as ISwitchComponent;
resizableToggle.addEventListener('forge-switch-change', ({ detail: selected }) => (dataTable.resizable = selected));

const hideableToggle = document.querySelector('#opt-hideable') as ISwitchComponent;
hideableToggle.addEventListener('forge-switch-change', ({ detail: selected }) => (dataTable.hideable = selected));

const pinnableToggle = document.querySelector('#opt-pinnable') as ISwitchComponent;
pinnableToggle.addEventListener('forge-switch-change', ({ detail: selected }) => (dataTable.pinnable = selected));

const groupableToggle = document.querySelector('#opt-groupable') as ISwitchComponent;
groupableToggle.addEventListener('forge-switch-change', ({ detail: selected }) => (dataTable.groupable = selected));

const renamableToggle = document.querySelector('#opt-renamable') as ISwitchComponent;
renamableToggle.addEventListener('forge-switch-change', ({ detail: selected }) => (dataTable.renamable = selected));

const reorderableToggle = document.querySelector('#opt-reorderable') as ISwitchComponent;
reorderableToggle.addEventListener('forge-switch-change', ({ detail: selected }) => (dataTable.reorderable = selected));

const stripedToggle = document.querySelector('#opt-striped') as ISwitchComponent;
stripedToggle.addEventListener('forge-switch-change', ({ detail: selected }) => (dataTable.striped = selected));

const hoverToggle = document.querySelector('#opt-hover') as ISwitchComponent;
hoverToggle.addEventListener('forge-switch-change', ({ detail: selected }) => (dataTable.hover = selected));

const denseToggle = document.querySelector('#opt-dense') as ISwitchComponent;
denseToggle.addEventListener('forge-switch-change', ({ detail: selected }) => (dataTable.dense = selected));

const busyToggle = document.querySelector('#opt-busy') as ISwitchComponent;
busyToggle.addEventListener('forge-switch-change', ({ detail: selected }) => (dataTable.busy = selected));

const borderedToggle = document.querySelector('#opt-bordered') as ISwitchComponent;
borderedToggle.addEventListener('forge-switch-change', ({ detail: selected }) => (dataTable.bordered = selected));

const allowRowClickToggle = document.querySelector('#opt-allow-row-click') as ISwitchComponent;
allowRowClickToggle.addEventListener('forge-switch-change', ({ detail: selected }) => (dataTable.allowRowClick = selected));

const singleGroupColumnToggle = document.querySelector('#opt-single-group-column') as ISwitchComponent;
singleGroupColumnToggle.addEventListener('forge-switch-change', ({ detail: selected }) => (dataTable.singleGroupColumn = selected));

const paginateToggle = document.querySelector('#opt-paginate') as ISwitchComponent;
paginateToggle.addEventListener('forge-switch-change', ({ detail: selected }) => (dataTable.paginate = selected));

const VIRTUALIZED_HEIGHT = '420px';

const virtualizedToggle = document.querySelector('#opt-virtualized') as ISwitchComponent;
virtualizedToggle.addEventListener('forge-switch-change', ({ detail: selected }) => {
  dataTable.virtualized = selected;
  dataTable.style.height = selected ? VIRTUALIZED_HEIGHT : '';
});

const variableRowHeightToggle = document.querySelector('#opt-variable-row-height') as ISwitchComponent;
variableRowHeightToggle.addEventListener('forge-switch-change', ({ detail: selected }) => {
  dataTable.variableRowHeight = selected;
  if (selected && !virtualizedToggle.on) {
    virtualizedToggle.on = true;
    dataTable.virtualized = true;
    dataTable.style.height = VIRTUALIZED_HEIGHT;
  }
});

const virtualizedColumnsToggle = document.querySelector('#opt-virtualized-columns') as ISwitchComponent;
virtualizedColumnsToggle.addEventListener('forge-switch-change', ({ detail: selected }) => (dataTable.virtualizedColumns = selected));

const pinRowsToggle = document.querySelector('#opt-pin-rows') as ISwitchComponent;
pinRowsToggle.addEventListener('forge-switch-change', ({ detail: selected }) => {
  dataTable.setRowPinning(selected ? { top: ['0'], bottom: [String(employees.length - 1)] } : { top: [], bottom: [] });
});

const HR_DEPARTMENT = 'HR';

const mergeCellsToggle = document.querySelector('#opt-merge-cells') as ISwitchComponent;
mergeCellsToggle.addEventListener('forge-switch-change', ({ detail: selected }) => {
  const updateColumns = (columns: ColumnDef<RowData>[]): void => {
    columns.forEach(column => {
      if (column.columns) {
        updateColumns(column.columns as ColumnDef<RowData>[]);
      } else if (column.accessor === 'department') {
        column.spanRows = selected ? true : undefined;
      } else if (column.accessor === 'position') {
        column.spanColumns = selected ? ({ row }) => (row.original.department === HR_DEPARTMENT ? 2 : 1) : undefined;
      }
    });
  };

  updateColumns(dataTable.columns);
  dataTable.columns = [...dataTable.columns];
  if (selected) {
    sortableToggle.on = true;
    dataTable.sortable = true;
  }
  dataTable.setSorting(selected ? [{ id: 'department', desc: false }] : []);
});

const customCellTemplateToggle = document.querySelector('#opt-custom-cell-template') as ISwitchComponent;
customCellTemplateToggle.addEventListener('forge-switch-change', ({ detail: selected }) => {
  const findColumn = (columns: ColumnDef<RowData>[]): ColumnDef<RowData> | undefined => {
    for (const column of columns) {
      if (column.accessor === 'email') {
        return column;
      }
      if (column.columns) {
        const found = findColumn(column.columns as ColumnDef<RowData>[]);
        if (found) {
          return found;
        }
      }
    }
    return undefined;
  };

  const emailColumn = findColumn(dataTable.columns);
  if (!emailColumn) {
    return;
  }

  if (selected) {
    emailColumn.cell = ({ getValue }) => {
      const div = document.createElement('div');
      div.setAttribute('part', 'cell');
      div.textContent = `Custom: ${getValue()}`;
      div.style.color = 'red';
      return div;
    };
    emailColumn.useTemplateSlot = true;
    emailColumn.stopRowClickPropagation = true;
  } else {
    delete emailColumn.cell;
    delete emailColumn.useTemplateSlot;
    delete emailColumn.stopRowClickPropagation;
  }
  dataTable.columns = [...dataTable.columns];
});

const rowSelectionSelect = document.querySelector('#opt-row-selection') as ISelectComponent;
rowSelectionSelect.addEventListener('change', ({ detail }) => (dataTable.rowSelection = detail as RowSelectionType));

const cellSelectionToggle = document.querySelector('#opt-cell-selection') as ISwitchComponent;
cellSelectionToggle.addEventListener('forge-switch-change', ({ detail: selected }) => (dataTable.cellSelection = selected));

const sortableToggle = document.querySelector('#opt-sortable') as ISwitchComponent;
sortableToggle.addEventListener('forge-switch-change', ({ detail: selected }) => (dataTable.sortable = selected));

const multiSortToggle = document.querySelector('#opt-multi-sort') as ISwitchComponent;
multiSortToggle.addEventListener('forge-switch-change', ({ detail: selected }) => (dataTable.multiSort = selected));

const manualToggle = document.querySelector('#opt-manual') as ISwitchComponent;
manualToggle.addEventListener('forge-switch-change', ({ detail: selected }) => (dataTable.manual = selected));

const showFooterToggle = document.querySelector('#opt-show-footer') as ISwitchComponent;
showFooterToggle.addEventListener('forge-switch-change', ({ detail: selected }) => {
  const updateColumnFooters = (columns: ColumnDef<RowData>[]): void => {
    columns.forEach(column => {
      if (column.columns) {
        updateColumnFooters(column.columns);
      } else if (column.accessor === 'id') {
        if (selected) {
          column.footer = ({ table }) => `Count: ${table.getFilteredRowModel().rows.length}`;
        } else {
          delete column.footer;
        }
      } else if (column.accessor === 'salary') {
        if (selected) {
          column.footer = ({ table }) => {
            const data = table.getFilteredRowModel().rows.map(row => row.original);
            const total = data.reduce((acc, row) => acc + row.salary, 0);
            const avg = total / data.length;
            return `Avg: $${Math.round(avg).toLocaleString()} | Total: $${total.toLocaleString()}`;
          };
        } else {
          delete column.footer;
        }
      }
    });
  };

  updateColumnFooters(dataTable.columns);
  dataTable.columns = [...dataTable.columns];
});

const aggregationSelect = document.querySelector('#opt-aggregation') as ISelectComponent;
aggregationSelect.addEventListener('change', ({ detail }) => {
  const aggregate = detail === 'off' ? undefined : (detail as ColumnAggregation<RowData>);
  const applyAggregate = (columns: ColumnDef<RowData>[]): void => {
    columns.forEach(column => {
      if (column.columns) {
        applyAggregate(column.columns);
        return;
      }

      const property = column.accessor as string;
      const isAggregated = NUMERIC_AGGREGATION_PROPERTIES.has(property) || (DATE_AGGREGATION_PROPERTIES.has(property) && DATE_AGGREGATIONS.has(detail));
      if (aggregate && isAggregated) {
        column.aggregate = aggregate;
      } else {
        delete column.aggregate;
      }
    });
  };

  applyAggregate(flatColumns);
  applyAggregate(groupedColumns);
  dataTable.columns = [...dataTable.columns];
});

const SERVER_ROW_COUNT = 200;
const SERVER_SEARCH_DEBOUNCE_MS = 300;
const EMPLOYEE_GROUP_SIZE = employees.length;

const serverRows: RowData[] = Array.from({ length: SERVER_ROW_COUNT }, (_, index) => {
  const { children: _children, ...employee } = employees[index % EMPLOYEE_GROUP_SIZE];
  const copy = Math.floor(index / EMPLOYEE_GROUP_SIZE) + 1;
  return { ...employee, id: index + 1, lastName: copy > 1 ? `${employee.lastName} ${copy}` : employee.lastName, salary: employee.salary + copy * 500 };
});

const fakeServer = new FakeServer<RowData>(serverRows, () => dataTable.columns);
const searchElement = document.querySelector('forge-data-table-search') as HTMLElement & { debounce: number };
const serverModeToggle = document.querySelector('#opt-server-mode') as ISwitchComponent;
const serverLatencySelect = document.querySelector('#opt-server-latency') as ISelectComponent;
let serverMode = false;
let serverLatency = Number(serverLatencySelect.value || 500);
let serverGlobalFilter = '';
let serverRequestId = 0;
let serverRequestQueued = false;

function requestServerData(): void {
  if (!serverMode || serverRequestQueued) {
    return;
  }

  // The sort and the page reset that follows it are dispatched in the same task, so wait for both before asking the server
  serverRequestQueued = true;
  queueMicrotask(async () => {
    serverRequestQueued = false;
    const requestId = ++serverRequestId;
    dataTable.busy = true;
    const { rows, total, aggregates, facets } = await fakeServer.query(
      { sorting: dataTable.sorting, columnFilters: dataTable.columnFilters, globalFilter: serverGlobalFilter, ...dataTable.pagination },
      serverLatency
    );
    if (requestId !== serverRequestId) {
      return;
    }
    dataTable.data = rows;
    dataTable.rowCount = total;
    dataTable.aggregates = aggregates;
    dataTable.facetSource = { uniqueValues: columnId => facets[columnId] };
    dataTable.busy = false;
  });
}

function setServerMode(enabled: boolean): void {
  serverMode = enabled;
  serverRequestId++;
  dataTable.manual = enabled;
  dataTable.getRowId = enabled ? row => String(row.id) : undefined;
  searchElement.debounce = enabled ? SERVER_SEARCH_DEBOUNCE_MS : 0;

  if (enabled) {
    dataTable.paginate = true;
    paginateToggle.on = true;
    dataTable.data = [];
    requestServerData();
    return;
  }

  dataTable.data = employees;
  dataTable.rowCount = undefined;
  dataTable.aggregates = undefined;
  dataTable.facetSource = undefined;
  dataTable.busy = false;
}

['forge-data-table-sort', 'forge-data-table-filter', 'forge-data-table-pagination'].forEach(type => dataTable.addEventListener(type, requestServerData));
dataTable.addEventListener('forge-data-table-global-filter', evt => {
  serverGlobalFilter = evt.detail;
  requestServerData();
});
dataTable.addEventListener('forge-data-table-columns-change', requestServerData);
aggregationSelect.addEventListener('change', () => queueMicrotask(requestServerData));
serverModeToggle.addEventListener('forge-switch-change', ({ detail: selected }) => setServerMode(selected));
serverLatencySelect.addEventListener('change', ({ detail }) => (serverLatency = Number(detail)));
