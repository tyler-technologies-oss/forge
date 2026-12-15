import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { action } from 'storybook/actions';
import { html, nothing, type TemplateResult } from 'lit';
import { createRef, ref } from 'lit/directives/ref.js';
import { CurrencyFormatter, DateFormatter, NumberFormatter } from '@tylertech/forge-core';
import { IconRegistry } from '@tylertech/forge/icon';
import { tylIconBlock, tylIconCheckCircle, tylIconDelete, tylIconEdit, tylIconEmail, tylIconPauseCircle, tylIconVisibility } from '@tylertech/tyler-icons';
import { actionCell, badgeCell, linkCell, meterCell, ratingCell, type ColumnDef, type DataTableElement, type LoadDataFn } from '@tylertech/forge-table';
import { employeeData, generateLargeDataset, sampleData, sampleDataColumns, type EmployeeData, type EmployeeStatus } from './sample-data.js';

import '@tylertech/forge/button';
import '@tylertech/forge/paginator';
import '@tylertech/forge-table';
import '@tylertech/forge-table/features';
import '@tylertech/forge-table/features/aggregation';
import '@tylertech/forge-table/features/cell-selection';
import '@tylertech/forge-table/features/cell-spanning';
import '@tylertech/forge-table/features/expanding';
import '@tylertech/forge-table/features/grouping';
import '@tylertech/forge-table/features/ordering';
import '@tylertech/forge-table/features/resizing';

IconRegistry.define([tylIconBlock, tylIconCheckCircle, tylIconDelete, tylIconEdit, tylIconEmail, tylIconPauseCircle, tylIconVisibility]);

const component = 'forge-data-table';

const largeDataset = generateLargeDataset();

const sortAction = action('forge-data-table-sort');
const filterAction = action('forge-data-table-filter');
const rowSelectAction = action('forge-data-table-row-select');
const cellSelectAction = action('forge-data-table-cell-select');
const rowClickAction = action('forge-data-table-row-click');
const columnOrderAction = action('forge-data-table-column-order');
const columnVisibilityAction = action('forge-data-table-column-visibility');
const columnRenameAction = action('forge-data-table-column-rename');
const groupingAction = action('forge-data-table-grouping');

const actionCellClickAction = action('action-cell-click');

const TOOLBAR_FEATURES = ['columns', 'export', 'filter', 'select'];

// Stories of features that are not released yet (see `packages/forge-table/UNRELEASED_FEATURES.md`). They stay in the code so releasing a feature
// is a matter of removing this tag, and they are hidden from the sidebar and the docs page until then.
const UNRELEASED_STORY_TAGS = ['!dev', '!autodocs'];

let tableCount = 0;

const HIDDEN_ARG_TYPE = { control: false, table: { disable: true } } as const;

const meta = {
  title: 'Components/Data Table',
  component,
  render: args => {
    const dataTableRef = createRef<DataTableElement>();
    const tableId = `data-table-${tableCount++}`;

    return html`
      <div class="forge-data-table-container">
        ${args.toolbar
          ? html`
              <forge-data-table-toolbar table=${tableId} features=${args.toolbarFeatures.join(',')}>
                <span slot="title">Users</span>
              </forge-data-table-toolbar>
            `
          : nothing}
        <forge-data-table
          ${ref(dataTableRef)}
          id=${tableId}
          .data=${args.data}
          .columns=${args.columns}
          ?sortable=${args.sortable}
          ?filterable=${args.filterable}
          ?resizable=${args.resizable}
          ?hideable=${args.hideable}
          ?pinnable=${args.pinnable}
          ?groupable=${args.groupable}
          ?renamable=${args.renamable}
          ?striped=${args.striped}
          ?hover=${args.hover}
          ?dense=${args.dense}
          ?bordered=${args.bordered}
          ?reorderable=${args.reorderable}
          ?always-show-expander-column=${args.alwaysShowExpanderColumn}
          .getSubRows=${args.getSubRows}
          .getRowHasDetail=${args.getRowHasDetail}
          .getRowDetail=${args.getRowDetail}
          .grouping=${args.grouping}
          ?single-group-column=${args.singleGroupColumn}
          ?virtualized=${args.virtualized}
          ?sticky-header=${args.stickyHeader}
          ?sticky-footer=${args.stickyFooter}
          row-selection=${args.rowSelection}
          ?cell-selection=${args.cellSelection}
          ?allow-row-click=${args.allowRowClick}
          ?manual=${args.manual}
          @forge-data-table-sort=${sortAction}
          @forge-data-table-filter=${filterAction}
          @forge-data-table-row-select=${rowSelectAction}
          @forge-data-table-cell-select=${cellSelectAction}
          @forge-data-table-row-click=${rowClickAction}
          @forge-data-table-column-order=${columnOrderAction}
          @forge-data-table-column-visibility=${columnVisibilityAction}
          @forge-data-table-column-rename=${columnRenameAction}
          @forge-data-table-grouping=${groupingAction}>
          ${Object.entries(args.expandedSlots as Record<string, TemplateResult>).map(
            ([rowId, content]) => html`<div slot=${`expanded:row-${rowId}`}>${content}</div>`
          )}
        </forge-data-table>
      </div>
    `;
  },
  argTypes: {
    data: { control: 'object' },
    columns: { control: 'object' },
    sortable: { control: 'boolean' },
    filterable: { control: 'boolean' },
    resizable: HIDDEN_ARG_TYPE,
    hideable: { control: 'boolean' },
    pinnable: { control: 'boolean' },
    groupable: HIDDEN_ARG_TYPE,
    renamable: HIDDEN_ARG_TYPE,
    striped: HIDDEN_ARG_TYPE,
    hover: { control: 'boolean' },
    dense: { control: 'boolean' },
    bordered: HIDDEN_ARG_TYPE,
    reorderable: HIDDEN_ARG_TYPE,
    alwaysShowExpanderColumn: HIDDEN_ARG_TYPE,
    getSubRows: HIDDEN_ARG_TYPE,
    getRowHasDetail: HIDDEN_ARG_TYPE,
    getRowDetail: HIDDEN_ARG_TYPE,
    expandedSlots: HIDDEN_ARG_TYPE,
    grouping: HIDDEN_ARG_TYPE,
    singleGroupColumn: HIDDEN_ARG_TYPE,
    virtualized: { control: 'boolean' },
    stickyHeader: { control: 'boolean' },
    stickyFooter: { control: 'boolean' },
    rowSelection: {
      control: 'select',
      options: ['off', 'single', 'multiple']
    },
    cellSelection: HIDDEN_ARG_TYPE,
    allowRowClick: { control: 'boolean' },
    manual: { control: 'boolean' },
    toolbar: { control: 'boolean' },
    toolbarFeatures: { control: 'multi-select', options: TOOLBAR_FEATURES, if: { arg: 'toolbar' } }
  },
  args: {
    data: sampleData,
    columns: sampleDataColumns,
    sortable: false,
    filterable: false,
    resizable: false,
    hideable: false,
    pinnable: false,
    groupable: false,
    renamable: false,
    striped: false,
    hover: false,
    dense: false,
    bordered: false,
    reorderable: false,
    alwaysShowExpanderColumn: false,
    getSubRows: undefined,
    getRowHasDetail: undefined,
    getRowDetail: undefined,
    expandedSlots: {},
    grouping: [],
    singleGroupColumn: false,
    virtualized: false,
    stickyHeader: false,
    stickyFooter: false,
    rowSelection: 'off',
    cellSelection: false,
    allowRowClick: false,
    manual: false,
    toolbar: false,
    toolbarFeatures: TOOLBAR_FEATURES
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

// Basic story
export const Basic: Story = {
  args: {}
};

// Interactive story with all features enabled
export const Interactive: Story = {
  args: {
    sortable: true,
    filterable: true,
    hideable: true,
    pinnable: true,
    hover: true,
    rowSelection: 'multiple',
    allowRowClick: true
  }
};

// Story with the table toolbar
export const Toolbar: Story = {
  args: {
    toolbar: true,
    sortable: true
  }
};

// Story with sorting enabled
export const Sortable: Story = {
  args: {
    sortable: true
  }
};

// Story with row selection
export const RowSelection: Story = {
  args: {
    rowSelection: 'multiple'
  }
};

// Story with row clicking that selects the row
export const RowClickSelection: Story = {
  args: {
    allowRowClick: true,
    rowSelection: 'multiple'
  },
  parameters: {
    docs: {
      description: {
        story:
          'Rows that can be selected are clickable: clicking anywhere on the row selects or deselects it, the same as its checkbox. Hover or press a row to see the state layer.'
      }
    }
  }
};

// Story with row clicking that expands the row
export const RowClickExpansion: Story = {
  tags: UNRELEASED_STORY_TAGS,
  args: {
    allowRowClick: true,
    getRowHasDetail: () => true
  },
  parameters: {
    docs: {
      description: {
        story:
          'Rows that can expand but not be selected are clickable too: clicking anywhere on the row expands or collapses it, the same as its toggle button. When the table also has `rowSelection`, selecting wins.'
      }
    }
  }
};

// Story with cell selection
export const CellSelection: Story = {
  tags: UNRELEASED_STORY_TAGS,
  args: {
    cellSelection: true
  }
};

// Story highlighting column visibility controls
export const ColumnVisibility: Story = {
  args: {
    columns: [
      { header: 'ID', accessor: 'id' },
      { header: 'Name', accessor: 'name', hidden: true },
      { header: 'Email', accessor: 'email' },
      { header: 'Status', accessor: 'status', hideable: false },
      { header: 'Created Date', accessor: 'createdAt' }
    ]
  }
};

// Story with dense styles
export const Dense: Story = {
  args: {
    columns: sampleDataColumns,
    dense: true
  }
};

// Story with expandable rows
export const ExpandableRows: Story = {
  tags: UNRELEASED_STORY_TAGS,
  args: {
    getRowHasDetail: () => true
  }
};

// Story with virtualization
export const Virtualization: Story = {
  args: {
    data: largeDataset,
    virtualized: true
  },
  render: args => html`
    <div style="height: 400px;">
      <forge-data-table
        .data=${args.data}
        .columns=${args.columns}
        ?virtualized=${args.virtualized}
        ?sortable=${args.sortable}
        ?striped=${args.striped}
        ?hover=${args.hover}>
      </forge-data-table>
    </div>
  `
};

export const StickyHeader: Story = {
  args: {
    stickyHeader: true
  }
};

export const StickyFooter: Story = {
  args: {
    stickyFooter: true,
    columns: sampleDataColumns.map((column, index) => (index === 0 ? { ...column, footer: 'Footer' } : column))
  }
};

type CellStoryOptions = Pick<Story, 'args'> & { code: string; description?: string; language?: string };

const exampleStory = ({ args, code, description, language = 'ts' }: CellStoryOptions): Story => ({
  args: { data: employeeData, ...args },
  argTypes: { data: { control: false }, columns: { control: false } },
  parameters: {
    docs: {
      description: { story: description },
      source: { code, language }
    }
  }
});

const STATUS_BADGES: Record<EmployeeStatus, { text: string; icon: string; theme: 'success' | 'warning' | 'danger' }> = {
  Active: { text: 'Active', icon: 'check_circle', theme: 'success' },
  'On leave': { text: 'On leave', icon: 'pause_circle', theme: 'warning' },
  Terminated: { text: 'Terminated', icon: 'block', theme: 'danger' }
};

const employeeColumn = <K extends keyof EmployeeData>(property: K, header: string, rest: Partial<ColumnDef<EmployeeData>> = {}): ColumnDef<EmployeeData> => ({
  header,
  accessor: property,
  ...rest
});

// Cell templates

export const BadgeCell: Story = exampleStory({
  description:
    'Use `badgeCell()` to render the value as a `forge-badge`. Pass `badges` to return a config (or an array of them) with `text`, `theme`, `icon` and `strong` for each cell.',
  args: {
    columns: [
      employeeColumn('name', 'Name'),
      employeeColumn('department', 'Department', { cell: badgeCell() }),
      employeeColumn('status', 'Status', {
        cell: badgeCell({ badges: ({ cell }) => STATUS_BADGES[cell.getValue() as EmployeeStatus] })
      }),
      employeeColumn('rating', 'Highlights', {
        id: 'highlights',
        cell: badgeCell({
          badges: ({ cell }) => {
            const { rating, utilization } = cell.row.original as EmployeeData;
            return [
              ...(rating >= 4.5 ? [{ text: 'Top rated', theme: 'primary' as const, strong: true }] : []),
              ...(utilization >= 85 ? [{ text: 'High utilization', theme: 'tertiary' as const }] : [])
            ];
          }
        })
      })
    ]
  },
  code: `import { badgeCell } from '@tylertech/forge-table';

const columns: ColumnDef<Employee>[] = [
  { header: 'Department', accessor: 'department', cell: badgeCell() },
  {
    header: 'Status',
    accessor: 'status',
    cell: badgeCell({
      badges: ({ cell }) => {
        switch (cell.getValue()) {
          case 'Active':
            return { text: 'Active', icon: 'check_circle', theme: 'success' };
          case 'On leave':
            return { text: 'On leave', icon: 'pause_circle', theme: 'warning' };
          default:
            return { text: 'Terminated', icon: 'block', theme: 'danger' };
        }
      }
    })
  },
  {
    header: 'Highlights',
    accessor: 'rating',
    cell: badgeCell({
      // Return an array to render several badges in one cell
      badges: ({ cell }) => {
        const { rating, utilization } = cell.row.original;
        return [
          ...(rating >= 4.5 ? [{ text: 'Top rated', theme: 'primary', strong: true }] : []),
          ...(utilization >= 85 ? [{ text: 'High utilization', theme: 'tertiary' }] : [])
        ];
      }
    })
  }
];`
});

export const LinkCell: Story = exampleStory({
  description:
    'Use `linkCell()` to render the value as an anchor. The `type` option adds the `mailto:` or `tel:` prefix, and `text` replaces the visible text with a string or a function of the value.',
  args: {
    columns: [
      employeeColumn('name', 'Name'),
      employeeColumn('email', 'Email', { width: 256, cell: linkCell({ type: 'email' }) }),
      employeeColumn('phone', 'Phone', { cell: linkCell({ type: 'phone' }) }),
      employeeColumn('website', 'Website', {
        width: 256,
        cell: linkCell({ text: value => value.replace(/^https?:\/\//, ''), target: '_blank', rel: 'noopener noreferrer' })
      })
    ]
  },
  code: `import { linkCell } from '@tylertech/forge-table';

const columns: ColumnDef<Employee>[] = [
  { header: 'Email', accessor: 'email', cell: linkCell({ type: 'email' }) },
  { header: 'Phone', accessor: 'phone', cell: linkCell({ type: 'phone' }) },
  {
    header: 'Website',
    accessor: 'website',
    cell: linkCell({
      text: value => value.replace(/^https?:\\/\\//, ''),
      target: '_blank',
      rel: 'noopener noreferrer'
    })
  }
];`
});

export const MeterCell: Story = exampleStory({
  description:
    'Use `meterCell()` to render the value as a small `forge-meter` with a tooltip. It accepts the meter `min`, `max`, `low`, `high`, `optimum`, `valueMode` and styling properties.',
  args: {
    columns: [
      employeeColumn('name', 'Name'),
      employeeColumn('utilization', 'Utilization', {
        width: 160,
        cell: meterCell({ min: 0, max: 100, low: 40, high: 75, optimum: 100, valueMode: 'percentage' })
      }),
      employeeColumn('salary', 'Salary', { width: 160, cell: meterCell({ min: 0, max: 160000 }) })
    ]
  },
  code: `import { meterCell } from '@tylertech/forge-table';

const columns: ColumnDef<Employee>[] = [
  {
    header: 'Utilization',
    accessor: 'utilization',
    cell: meterCell({ min: 0, max: 100, low: 40, high: 75, optimum: 100, valueMode: 'percentage' })
  },
  { header: 'Salary', accessor: 'salary', cell: meterCell({ min: 0, max: 160000 }) }
];`
});

export const RatingCell: Story = exampleStory({
  description:
    'Use `ratingCell()` to map the value from the `min`/`max` range onto a row of `steps` stars. In-between values partially fill a star, and a tooltip shows the value.',
  args: {
    columns: [
      employeeColumn('name', 'Name'),
      employeeColumn('rating', 'Rating', { cell: ratingCell({ min: 0, max: 5, steps: 5 }) }),
      employeeColumn('utilization', 'Utilization', { cell: ratingCell({ min: 0, max: 100, steps: 10 }) })
    ]
  },
  code: `import { ratingCell } from '@tylertech/forge-table';

const columns: ColumnDef<Employee>[] = [
  { header: 'Rating', accessor: 'rating', cell: ratingCell({ min: 0, max: 5, steps: 5 }) },
  { header: 'Utilization', accessor: 'utilization', cell: ratingCell({ min: 0, max: 100, steps: 10 }) }
];`
});

export const ActionCell: Story = exampleStory({
  description:
    'Use `actionCell()` to render buttons in a cell. Each config is an icon button (with a tooltip) by default, or a text button when `type` is `button`. `text` can be a function of the row, and `onClick` receives the TanStack row, the clicked element and the click event.',
  args: {
    columns: [
      employeeColumn('name', 'Name'),
      employeeColumn('department', 'Department'),
      {
        id: 'actions',
        header: 'Actions',
        width: 200,
        align: 'end',
        cell: actionCell([
          { text: row => `View ${row.original.name}`, icon: 'visibility', onClick: ({ row }) => actionCellClickAction('view', row.original) },
          { text: row => `Email ${row.original.name}`, icon: 'email', onClick: ({ row }) => actionCellClickAction('email', row.original) },
          { text: 'Edit', icon: 'edit', type: 'button', onClick: ({ row }) => actionCellClickAction('edit', row.original) }
        ])
      }
    ]
  },
  code: `import { actionCell } from '@tylertech/forge-table';

const columns: ColumnDef<Employee>[] = [
  {
    id: 'actions',
    header: 'Actions',
    align: 'end',
    cell: actionCell([
      // Icon buttons use \`text\` as their tooltip and accessible label
      { text: row => \`View \${row.original.name}\`, icon: 'visibility', onClick: ({ row }) => view(row.original) },
      { text: row => \`Email \${row.original.name}\`, icon: 'email', onClick: ({ row }) => email(row.original) },
      // Text buttons use \`text\` as their label
      { text: 'Edit', icon: 'edit', type: 'button', onClick: ({ row }) => edit(row.original) }
    ])
  }
];`
});

export const ActionCellDefaultAction: Story = exampleStory({
  description:
    'Set `defaultAction` on a button config to make it the default action of the row. With `allowRowClick` on, clicking anywhere else on the row clicks that button, and the row gets the clickable styles. Only the first button with `defaultAction` is used. Keyboard and screen reader users reach the same action by tabbing to the button.',
  args: {
    allowRowClick: true,
    columns: [
      employeeColumn('name', 'Name'),
      employeeColumn('department', 'Department'),
      {
        id: 'actions',
        header: 'Actions',
        width: 120,
        align: 'end',
        cell: actionCell([
          { text: row => `Edit ${row.original.name}`, icon: 'edit', defaultAction: true, onClick: ({ row }) => actionCellClickAction('edit', row.original) },
          { text: row => `Delete ${row.original.name}`, icon: 'delete', onClick: ({ row }) => actionCellClickAction('delete', row.original) }
        ])
      }
    ]
  },
  code: `import { actionCell } from '@tylertech/forge-table';

const columns: ColumnDef<Employee>[] = [
  {
    id: 'actions',
    header: 'Actions',
    align: 'end',
    cell: actionCell([
      // Clicking the row clicks this button. Only the first button with \`defaultAction\` is used
      { text: row => \`Edit \${row.original.name}\`, icon: 'edit', defaultAction: true, onClick: ({ row }) => edit(row.original) },
      { text: row => \`Delete \${row.original.name}\`, icon: 'delete', onClick: ({ row }) => remove(row.original) }
    ])
  }
];

table.allowRowClick = true;`
});

export const EditableCell: Story = {
  ...exampleStory({
    description: 'Set `editable` on a column to render a text input that fills each cell. Editable cells are not selectable and do not trigger row clicks.',
    args: {
      columns: [employeeColumn('id', 'ID'), employeeColumn('name', 'Name', { editable: true }), employeeColumn('department', 'Department', { editable: true })]
    },
    code: `const columns: ColumnDef<Employee>[] = [
  { header: 'ID', accessor: 'id' },
  { header: 'Name', accessor: 'name', editable: true },
  { header: 'Department', accessor: 'department', editable: true }
];`
  }),
  tags: UNRELEASED_STORY_TAGS
};

export const CustomTemplate: Story = exampleStory({
  description:
    'A `cell` function receives the TanStack cell context (`table`, `column`, `row`, `cell`, `getValue()` and `renderValue()`) and returns a string, an element or a Lit template. Set `useTemplateSlot` to render the result in the light DOM of the table instead of its shadow DOM, which lets document styles reach it.',
  args: {
    columns: [
      employeeColumn('name', 'Name', {
        cell: ({ getValue }) => {
          const strong = document.createElement('strong');
          strong.textContent = String(getValue());
          return strong;
        }
      }),
      employeeColumn('salary', 'Salary tier', {
        id: 'tier',
        cell: ({ getValue }) => ((getValue() as number) >= 120000 ? 'Senior' : 'Standard')
      }),
      employeeColumn('department', 'Department', {
        useTemplateSlot: true,
        stopRowClickPropagation: true,
        cell: ({ getValue }) => {
          const button = document.createElement('forge-button');
          button.variant = 'outlined';
          button.textContent = String(getValue());
          button.addEventListener('click', () => actionCellClickAction('department', getValue()));
          return button;
        }
      })
    ]
  },
  code: `const columns: ColumnDef<Employee>[] = [
  {
    header: 'Name',
    accessor: 'name',
    cell: ({ getValue }) => {
      const strong = document.createElement('strong');
      strong.textContent = String(getValue());
      return strong;
    }
  },
  {
    id: 'tier',
    header: 'Salary tier',
    accessor: 'salary',
    cell: ({ getValue }) => (getValue() >= 120000 ? 'Senior' : 'Standard')
  },
  {
    // Rendered into the light DOM of the table
    header: 'Department',
    accessor: 'department',
    useTemplateSlot: true,
    stopRowClickPropagation: true,
    cell: ({ getValue }) => {
      const button = document.createElement('forge-button');
      button.variant = 'outlined';
      button.textContent = String(getValue());
      return button;
    }
  }
];`
});

// Formatters

export const Formatters: Story = exampleStory({
  description:
    'Set `format` to a `NumberFormatter`, `CurrencyFormatter` or `DateFormatter` from `@tylertech/forge-core`. Sorting and filtering use the formatted text. To build a value from the whole row, give the column a function `accessor`. Columns that use a number or currency formatter are right-aligned unless `align` is set, and the formatted text is what the CSV export and print use.',
  args: {
    columns: [
      employeeColumn('name', 'Name', { accessor: row => `${row.name} (${row.department})`, id: 'name', width: 256 }),
      employeeColumn('salary', 'Salary', { format: new CurrencyFormatter() }),
      employeeColumn('salary', 'Salary (EUR)', { id: 'salary-eur', format: new CurrencyFormatter({ locale: 'de-DE', currency: 'EUR' }) }),
      employeeColumn('salary', 'Salary (compact)', { id: 'salary-compact', format: new NumberFormatter({ notation: 'compact', maximumFractionDigits: 1 }) }),
      employeeColumn('bonusRate', 'Bonus', { format: new NumberFormatter({ percentage: true, minimumFractionDigits: 1 }) }),
      employeeColumn('hireDate', 'Hire date', { format: new DateFormatter({ pattern: 'MMM d, yyyy', timeZone: 'UTC' }) })
    ]
  },
  code: `import { CurrencyFormatter, DateFormatter, NumberFormatter } from '@tylertech/forge-core';

const columns: ColumnDef<Employee>[] = [
  // A function accessor receives the whole row
  { id: 'name', header: 'Name', accessor: row => \`\${row.name} (\${row.department})\` },
  { header: 'Salary', accessor: 'salary', format: new CurrencyFormatter() },
  {
    id: 'salary-eur',
    header: 'Salary (EUR)',
    accessor: 'salary',
    format: new CurrencyFormatter({ locale: 'de-DE', currency: 'EUR' })
  },
  {
    id: 'salary-compact',
    header: 'Salary (compact)',
    accessor: 'salary',
    format: new NumberFormatter({ notation: 'compact', maximumFractionDigits: 1 })
  },
  { header: 'Bonus', accessor: 'bonusRate', format: new NumberFormatter({ percentage: true, minimumFractionDigits: 1 }) },
  { header: 'Hire date', accessor: 'hireDate', format: new DateFormatter({ pattern: 'MMM d, yyyy', timeZone: 'UTC' }) }
];`
});

// Empty state

export const EmptyState: Story = exampleStory({
  description: 'A table without rows shows an empty state message.',
  args: {
    data: [],
    columns: [employeeColumn('name', 'Name'), employeeColumn('department', 'Department'), employeeColumn('status', 'Status')]
  },
  code: `const columns: ColumnDef<Employee>[] = [
  { header: 'Name', accessor: 'name' },
  { header: 'Department', accessor: 'department' },
  { header: 'Status', accessor: 'status' }
];

table.data = [];
table.columns = columns;`
});

export const EmptyStateFiltered: Story = {
  ...exampleStory({
    description:
      'When a filter removes every row, the empty state says so and offers a **Clear filters** button that restores the rows. This story types a filter that matches nothing.',
    args: {
      filterable: true,
      columns: [employeeColumn('name', 'Name'), employeeColumn('department', 'Department'), employeeColumn('status', 'Status')]
    },
    code: `const columns: ColumnDef<Employee>[] = [
  { header: 'Name', accessor: 'name' },
  { header: 'Department', accessor: 'department' },
  { header: 'Status', accessor: 'status' }
];

table.filterable = true;
table.columns = columns;`
  }),
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector('forge-data-table');
    await table?.updateComplete;
    const input = table?.shadowRoot?.querySelector<HTMLInputElement>('.filter-container input');
    if (input) {
      input.value = 'no matching name';
      input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    }
  }
};

// Aggregation

export const Aggregation: Story = {
  ...exampleStory({
    description:
      'Set `aggregate` on a column to show the result in the footer. These columns use the numeric aggregations: `sum`, `mean`, `median`, `min`, `max` and `extent`. Aggregates are calculated over the filtered rows, so filter the table to see them update. A column with a `Formatter` aggregates the raw value, then formats the result.',
    args: {
      filterable: true,
      columns: [
        employeeColumn('name', 'Name', { footer: 'Totals' }),
        employeeColumn('salary', 'Salary (sum)', { id: 'salary-sum', aggregate: 'sum', format: new CurrencyFormatter() }),
        employeeColumn('salary', 'Salary (mean)', { id: 'salary-mean', aggregate: 'mean', format: new CurrencyFormatter() }),
        employeeColumn('salary', 'Salary (median)', { id: 'salary-median', aggregate: 'median', format: new CurrencyFormatter() }),
        employeeColumn('rating', 'Rating (min)', { id: 'rating-min', aggregate: 'min' }),
        employeeColumn('rating', 'Rating (max)', { id: 'rating-max', aggregate: 'max' }),
        employeeColumn('utilization', 'Utilization (extent)', { aggregate: 'extent', format: new NumberFormatter({ maximumFractionDigits: 0 }) })
      ]
    },
    code: `import { CurrencyFormatter, NumberFormatter } from '@tylertech/forge-core';

const columns: ColumnDef<Employee>[] = [
  // A string footer is shown as-is
  { header: 'Name', accessor: 'name', footer: 'Totals' },
  { id: 'salary-sum', header: 'Salary (sum)', accessor: 'salary', aggregate: 'sum', format: new CurrencyFormatter() },
  { id: 'salary-mean', header: 'Salary (mean)', accessor: 'salary', aggregate: 'mean', format: new CurrencyFormatter() },
  { id: 'salary-median', header: 'Salary (median)', accessor: 'salary', aggregate: 'median', format: new CurrencyFormatter() },
  { id: 'rating-min', header: 'Rating (min)', accessor: 'rating', aggregate: 'min' },
  { id: 'rating-max', header: 'Rating (max)', accessor: 'rating', aggregate: 'max' },
  // \`extent\` shows the range from the lowest to the highest value
  { header: 'Utilization (extent)', accessor: 'utilization', aggregate: 'extent', format: new NumberFormatter({ maximumFractionDigits: 0 }) }
];`
  }),
  tags: UNRELEASED_STORY_TAGS
};

// Row grouping

export const RowGrouping: Story = {
  ...exampleStory({
    description:
      'Set `grouping` to the ids of the columns to group the rows by. Each group is a collapsed row with a toggle, the group name and the number of rows in it. The grouped column moves to the start of the table, and its cells are empty in the rows of the group. Set `groupable` on a column definition to add a **Group** action to its column menu, which groups or ungroups by that column and fires `forge-data-table-grouping`.',
    args: {
      sortable: true,
      grouping: ['department'],
      columns: [
        employeeColumn('name', 'Name', { groupable: true }),
        employeeColumn('department', 'Department', { groupable: true }),
        employeeColumn('status', 'Status', { groupable: true }),
        employeeColumn('salary', 'Salary', { format: new CurrencyFormatter() }),
        employeeColumn('hireDate', 'Hire date', { format: new DateFormatter(), groupable: true })
      ]
    },
    code: `const columns: ColumnDef<Employee>[] = [
  { header: 'Name', accessor: 'name', groupable: true },
  { header: 'Department', accessor: 'department', groupable: true },
  { header: 'Status', accessor: 'status', groupable: true },
  { header: 'Salary', accessor: 'salary', format: new CurrencyFormatter() },
  { header: 'Hire date', accessor: 'hireDate', format: new DateFormatter(), groupable: true }
];

// Group by the id of a column. A column without an \`id\` uses its \`accessor\`.
table.grouping = ['department'];

table.addEventListener('forge-data-table-grouping', ({ detail }) => {
  console.log(detail); // ['department']
});`
  }),
  tags: UNRELEASED_STORY_TAGS
};

export const NestedRowGrouping: Story = {
  ...exampleStory({
    description:
      'Group by more than one column to nest the groups, in the order of the ids. With multiple row selection, a group row has a checkbox that selects every row in the group, including the rows of nested groups. It is indeterminate when only some of them are selected. Only columns that set `groupable` get the **Group** action.',
    args: {
      rowSelection: 'multiple',
      grouping: ['department', 'status'],
      columns: [
        employeeColumn('name', 'Name', { groupable: true }),
        employeeColumn('department', 'Department', { groupable: true }),
        employeeColumn('status', 'Status', { groupable: true }),
        employeeColumn('salary', 'Salary', { format: new CurrencyFormatter() })
      ]
    },
    code: `const columns: ColumnDef<Employee>[] = [
  { header: 'Name', accessor: 'name', groupable: true },
  { header: 'Department', accessor: 'department', groupable: true },
  { header: 'Status', accessor: 'status', groupable: true },
  { header: 'Salary', accessor: 'salary', format: new CurrencyFormatter() }
];

table.rowSelection = 'multiple';
table.grouping = ['department', 'status'];`
  }),
  tags: UNRELEASED_STORY_TAGS
};

export const SingleGroupColumn: Story = {
  ...exampleStory({
    description:
      'Set `singleGroupColumn` to show the grouped columns in one column labelled **Groups** instead of in their own columns. Each group row shows its toggle, label and row count there, nested groups are indented by depth, and the cells in data rows are empty. The column is not shown while nothing is grouped, and the export and print still include the grouped columns.',
    args: {
      singleGroupColumn: true,
      rowSelection: 'multiple',
      grouping: ['department', 'status'],
      columns: [
        employeeColumn('name', 'Name', { groupable: true }),
        employeeColumn('department', 'Department', { groupable: true }),
        employeeColumn('status', 'Status', { groupable: true }),
        employeeColumn('salary', 'Salary', { format: new CurrencyFormatter() })
      ]
    },
    code: `table.singleGroupColumn = true;
table.grouping = ['department', 'status'];`
  }),
  tags: UNRELEASED_STORY_TAGS
};

// Group aggregation

export const GroupAggregation: Story = {
  ...exampleStory({
    description:
      'A group row shows the aggregate of its rows in each column that sets `aggregate`, calculated with the same function as the footer, which still totals every row. Aggregates of nested groups combine their rows. A column with a `Formatter` aggregates the raw value, then formats the result.',
    args: {
      grouping: ['department'],
      columns: [
        employeeColumn('name', 'Name', { groupable: true }),
        employeeColumn('department', 'Department', { footer: 'All employees', groupable: true }),
        employeeColumn('salary', 'Salary (sum)', { id: 'salary-sum', aggregate: 'sum', format: new CurrencyFormatter() }),
        employeeColumn('salary', 'Salary (mean)', { id: 'salary-mean', aggregate: 'mean', format: new CurrencyFormatter() }),
        employeeColumn('rating', 'Rating (mean)', { aggregate: 'mean' }),
        employeeColumn('utilization', 'Utilization (extent)', { aggregate: 'extent', format: new NumberFormatter({ maximumFractionDigits: 0 }) }),
        employeeColumn('status', 'Status', { aggregate: 'uniqueCount', groupable: true })
      ]
    },
    code: `import { CurrencyFormatter, NumberFormatter } from '@tylertech/forge-core';

const columns: ColumnDef<Employee>[] = [
  { header: 'Name', accessor: 'name', groupable: true },
  // A string footer is shown as-is. The grouped column is first, so its footer is too.
  { header: 'Department', accessor: 'department', footer: 'All employees', groupable: true },
  { id: 'salary-sum', header: 'Salary (sum)', accessor: 'salary', aggregate: 'sum', format: new CurrencyFormatter() },
  { id: 'salary-mean', header: 'Salary (mean)', accessor: 'salary', aggregate: 'mean', format: new CurrencyFormatter() },
  { header: 'Rating (mean)', accessor: 'rating', aggregate: 'mean' },
  { header: 'Utilization (extent)', accessor: 'utilization', aggregate: 'extent', format: new NumberFormatter({ maximumFractionDigits: 0 }) },
  // The number of different statuses in each group
  { header: 'Status', accessor: 'status', aggregate: 'uniqueCount', groupable: true }
];

table.grouping = ['department'];`
  }),
  tags: UNRELEASED_STORY_TAGS
};

// Column renaming

export const ColumnRenaming: Story = {
  ...exampleStory({
    description:
      'Set `renamable` on a column to let users rename its header. Choose **Rename** from the column menu, or double-click the header text. Press Enter or move focus away to save, or Escape to cancel. Renames do not change the `columns` you provide, and the table fires `forge-data-table-column-rename` for each one.',
    args: {
      columns: [
        employeeColumn('id', 'ID'),
        employeeColumn('name', 'Name', { renamable: true }),
        employeeColumn('department', 'Department', { renamable: true }),
        employeeColumn('status', 'Status', { renamable: true }),
        employeeColumn('salary', 'Salary', { format: new CurrencyFormatter() })
      ]
    },
    code: `const columns: ColumnDef<Employee>[] = [
  { header: 'ID', accessor: 'id' },
  { header: 'Name', accessor: 'name', renamable: true },
  { header: 'Department', accessor: 'department', renamable: true },
  { header: 'Status', accessor: 'status', renamable: true },
  { header: 'Salary', accessor: 'salary' }
];

table.addEventListener('forge-data-table-column-rename', ({ detail }) => {
  console.log(detail.columnId, detail.header);
});`
  }),
  tags: UNRELEASED_STORY_TAGS
};

// Expandable rows: sub rows and detail rows

type EmployeeWithReports = EmployeeData & { reports?: EmployeeData[] };

const withReports = (manager: EmployeeData, reports: EmployeeData[]): EmployeeWithReports => ({ ...manager, reports });

const employeeHierarchy: EmployeeWithReports[] = [
  withReports(employeeData[0], [employeeData[3]]),
  employeeData[1],
  withReports(employeeData[2], [employeeData[6]]),
  withReports(employeeData[4], [employeeData[7]]),
  employeeData[5]
];

const expandableColumns = [
  employeeColumn('name', 'Name'),
  employeeColumn('department', 'Department'),
  employeeColumn('status', 'Status'),
  employeeColumn('hireDate', 'Hire date', { format: new DateFormatter() })
];

const createEmployeeDetail = (employee: EmployeeData): HTMLElement => {
  const detail = document.createElement('p');
  detail.textContent = `${employee.name} joined ${employee.department} on ${employee.hireDate} and can be reached at ${employee.email}.`;
  return detail;
};

const renderEmployeeDetail = (employee: EmployeeData): TemplateResult => html`
  <p style="margin: 0;">${employee.name} joined ${employee.department} on ${employee.hireDate} and can be reached at ${employee.email}.</p>
`;

export const SubRows: Story = {
  ...exampleStory({
    description:
      'Set `getSubRows` to return the child rows of a row, or `undefined` when it has none. A row that has sub rows gets a toggle, and expanding it shows its sub rows as ordinary rows right after it. Rows without sub rows get no toggle.',
    args: {
      data: employeeHierarchy,
      columns: expandableColumns,
      getSubRows: (row: EmployeeWithReports) => row.reports
    },
    code: `interface Employee {
  name: string;
  // ...
  reports?: Employee[];
}

table.getSubRows = (row: Employee) => row.reports;`
  }),
  tags: UNRELEASED_STORY_TAGS
};

export const DetailRows: Story = {
  ...exampleStory({
    description:
      'Set `getRowHasDetail` to choose which rows have a detail row, and `getRowDetail` to create its content. The detail is a single full-width row below the expanded row. `getRowDetail` is called once when the row is expanded, and the element it returns is kept until the row is collapsed. Here, terminated employees have no detail and no toggle.',
    args: {
      columns: expandableColumns,
      getRowHasDetail: (row: EmployeeData) => row.status !== 'Terminated',
      getRowDetail: createEmployeeDetail
    },
    code: `table.getRowHasDetail = (row: Employee) => row.status !== 'Terminated';
table.getRowDetail = (row: Employee) => {
  const detail = document.createElement('p');
  detail.textContent = \`\${row.name} joined \${row.department} on \${row.hireDate}.\`;
  return detail;
};`
  }),
  tags: UNRELEASED_STORY_TAGS
};

export const DetailRowsSlots: Story = {
  ...exampleStory({
    description:
      'Detail content can also be written as markup. Put an element in the `expanded:row-<id>` slot of the table, where `<id>` is the id of the row (the index of the row in the data, unless the table uses another row id). The element stays in your own DOM, so your styles, templates and event handlers apply to it. A row without slotted content does not expand unless `getRowHasDetail` returns `true` for it.',
    args: {
      columns: expandableColumns,
      expandedSlots: Object.fromEntries(employeeData.map((employee, index) => [String(index), renderEmployeeDetail(employee)]))
    },
    language: 'html',
    code: `<forge-data-table>
  <p slot="expanded:row-0">John Doe joined Engineering on 2019-03-11.</p>
  <p slot="expanded:row-1">Jane Smith joined Design on 2020-07-27.</p>
  <p slot="expanded:row-2">Bob Johnson joined Sales on 2017-11-02.</p>
</forge-data-table>`
  }),
  tags: UNRELEASED_STORY_TAGS
};

export const DetailRowsMixed: Story = {
  ...exampleStory({
    description:
      'A row with content in its `expanded:row-<id>` slot can always expand, whatever `getRowHasDetail` returns for it, so the two ways of providing detail content can be combined. Here, `getRowHasDetail` and `getRowDetail` provide the detail of Engineering employees, and Jane Smith and Charlie Wilson have slotted content. Every other row has neither, so it does not expand. When a row has both, `getRowDetail` is used. The table notices slotted content being added or removed, so toggles appear and disappear with it.',
    args: {
      columns: expandableColumns,
      getRowHasDetail: (row: EmployeeData) => row.department === 'Engineering',
      getRowDetail: createEmployeeDetail,
      expandedSlots: {
        '1': renderEmployeeDetail(employeeData[1]),
        '4': renderEmployeeDetail(employeeData[4])
      }
    },
    language: 'html',
    code: `<forge-data-table>
  <p slot="expanded:row-1">Jane Smith joined Design on 2020-07-27.</p>
  <p slot="expanded:row-4">Charlie Wilson joined Support on 2022-05-09.</p>
</forge-data-table>

<script>
  // Programmatic detail for Engineering. Rows with slotted content expand too.
  table.getRowHasDetail = (row) => row.department === 'Engineering';
  table.getRowDetail = (row) => {
    const detail = document.createElement('p');
    detail.textContent = \`\${row.name} joined \${row.department} on \${row.hireDate}.\`;
    return detail;
  };
</script>`
  }),
  tags: UNRELEASED_STORY_TAGS
};

// Server-side data

const SERVER_ROW_COUNT = 250;
const SERVER_LATENCY_MS = 600;
const SERVER_PAGE_SIZE = 10;
const SERVER_SEARCH_DEBOUNCE_MS = 300;

const serverRows = generateLargeDataset(SERVER_ROW_COUNT);

type ServerRow = (typeof serverRows)[number];

interface ServerQuery {
  sorting: { id: string; desc: boolean }[];
  globalFilter: string;
  pageIndex: number;
  pageSize: number;
}

const serverColumns: ColumnDef<ServerRow>[] = sampleDataColumns;

const queryServer = async ({ sorting, globalFilter, pageIndex, pageSize }: ServerQuery): Promise<{ rows: ServerRow[]; total: number }> => {
  await new Promise(resolve => setTimeout(resolve, SERVER_LATENCY_MS));
  const text = globalFilter.toLowerCase();
  const matches = serverRows.filter(row => !text || [row.name, row.email, row.status].some(value => value.toLowerCase().includes(text)));
  const sorted = [...matches].sort((a, b) => {
    for (const { id, desc } of sorting) {
      const left = a[id as keyof ServerRow];
      const right = b[id as keyof ServerRow];
      const result =
        typeof left === 'number' && typeof right === 'number' ? left - right : String(left).localeCompare(String(right), undefined, { numeric: true });
      if (result !== 0) {
        return desc ? -result : result;
      }
    }
    return 0;
  });
  const start = pageIndex * pageSize;
  return { rows: sorted.slice(start, start + pageSize), total: matches.length };
};

const loadServerData: LoadDataFn<ServerRow> = async ({ sorting, globalFilter, pagination, signal }) => {
  const { rows, total } = await queryServer({ sorting, globalFilter, ...pagination });
  signal.throwIfAborted();
  return { data: rows, rowCount: total };
};

export const ServerSide: Story = {
  argTypes: Object.fromEntries(Object.keys(meta.argTypes ?? {}).map(name => [name, { control: false }])),
  render: () => {
    const tableId = `data-table-${tableCount++}`;
    return html`
      <div class="forge-data-table-container">
        <forge-data-table-search table=${tableId} debounce=${SERVER_SEARCH_DEBOUNCE_MS}></forge-data-table-search>
        <forge-data-table id=${tableId} sortable paginate .loadData=${loadServerData} .columns=${serverColumns} .getRowId=${(row: ServerRow) => String(row.id)}>
          <forge-paginator slot="paginator" page-size=${SERVER_PAGE_SIZE}></forge-paginator>
        </forge-data-table>
      </div>
    `;
  },
  parameters: {
    docs: {
      description: {
        story:
          "Set `loadData` to let the table ask for its rows. It is called when the table first has it and whenever the sorting, filters or page change, with the `sorting`, `columnFilters`, `globalFilter` and `pagination` the user chose, and returns (or resolves with) the rows as `data`, and optionally `rowCount`. The table becomes manual, sets `busy` while it waits, ignores a result that a newer call replaced (and aborts that call's `signal`), and dispatches `forge-data-table-load-error` and keeps its rows when it fails. Changes made in the same task, such as a sort and the return to the first page, are one call. Set `getRowId` so selection and expansion survive a new page, and `debounce` on the search so it does not load on every keystroke. Call `reload()` to load again. The sort, filter and pagination events are still dispatched, for apps that prefer to fetch themselves."
      },
      source: {
        language: 'ts',
        code: `table.getRowId = (row: User) => String(row.id);
table.loadData = async ({ sorting, columnFilters, globalFilter, pagination, signal }) => {
  const response = await fetch(\`/api/users?\${toQueryString({ sorting, columnFilters, globalFilter, pagination })}\`, { signal });
  const { rows, total } = await response.json();
  return { data: rows, rowCount: total };
};`
      }
    }
  }
};
