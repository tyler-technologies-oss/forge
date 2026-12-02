/* eslint-disable camelcase -- TanStack exports its built-in filter functions with underscores */
import type { IPaginatorComponent } from '@tylertech/forge';
import { CurrencyFormatter } from '@tylertech/forge-core';
import { html } from 'lit';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-lit';
import '../data-table.js';
import type { ColumnDef, DataTableElement, FacetSource, LoadDataFn, LoadDataQuery, LoadDataResult } from '../data-table.js';
import { filterFn_equals } from './filter-fns.js';

import '@tylertech/forge/paginator';

interface Person {
  id: string;
  name: string;
  department: string;
  salary: number;
  children?: Person[];
}

const PAGE_SIZE = 2;
const TOTAL = 20;
const DEPARTMENTS = ['Sales', 'Support', 'Finance'];

const COLUMNS: ColumnDef<Person>[] = [
  { id: 'name', header: 'Name', property: 'name' },
  { id: 'department', header: 'Department', property: 'department' }
];

const SALARY_STEP = 100;

const createPeople = (start: number, count: number): Person[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `p${start + i}`,
    name: `Person ${start + i}`,
    department: DEPARTMENTS[(start + i) % DEPARTMENTS.length],
    salary: (start + i + 1) * SALARY_STEP
  }));

const getRowId = (row: Person): string => row.id;

async function settle(element: DataTableElement<Person>): Promise<void> {
  await element.updateComplete;
  await new Promise(resolve => setTimeout(resolve));
  await element.updateComplete;
}

type Mode = 'client' | 'server';

interface FixtureOptions {
  mode?: Mode;
  data?: Person[];
  rowCount?: number | null;
  paginate?: boolean;
  rowSelection?: 'off' | 'single' | 'multiple';
  filterable?: boolean;
  withDetails?: boolean;
  getRowIdFn?: ((row: Person) => string) | null;
  columns?: ColumnDef<Person>[];
  aggregates?: Record<string, unknown>;
  facetSource?: FacetSource;
  grouping?: string[];
  lazyChildren?: boolean;
}

class ServerSideHarness {
  public readonly events: { type: string; detail: unknown }[] = [];

  constructor(public readonly element: DataTableElement<Person>) {
    [
      'forge-data-table-sort',
      'forge-data-table-filter',
      'forge-data-table-global-filter',
      'forge-data-table-pagination',
      'forge-data-table-row-select',
      'forge-data-table-expand',
      'forge-data-table-load-error'
    ].forEach(type => element.addEventListener(type, evt => this.events.push({ type, detail: (evt as CustomEvent).detail })));
  }

  public get paginator(): IPaginatorComponent {
    return this.element.querySelector('forge-paginator') as IPaginatorComponent;
  }

  public get names(): string[] {
    const cells = this.element.shadowRoot?.querySelectorAll('tbody:not(.empty-tbody) tr:not(.expanded-row) td[id="name"]') ?? [];
    return Array.from(cells, cell => cell.textContent?.trim() ?? '');
  }

  public get bodyRows(): HTMLTableRowElement[] {
    return Array.from(this.element.shadowRoot?.querySelectorAll('tbody:not(.empty-tbody):not(.page-filler-tbody) tr[part~="body-tr"]') ?? []).filter(
      row => !row.classList.contains('detail-tr') && !row.querySelector('.expanded-content')
    ) as HTMLTableRowElement[];
  }

  public get ariaRowCount(): string | null {
    return this.element.shadowRoot?.querySelector('table')?.getAttribute('aria-rowcount') ?? null;
  }

  public get filterInputs(): HTMLInputElement[] {
    return Array.from(this.element.shadowRoot?.querySelectorAll('.filter-container input') ?? []);
  }

  public get detailCount(): number {
    return this.element.shadowRoot?.querySelectorAll('.expanded-content').length ?? 0;
  }

  public getFooterText(columnId: string): string {
    return this.element.shadowRoot?.querySelector(`tfoot th[data-column-key="${columnId}"]`)?.textContent?.trim() ?? '';
  }

  public getGroupText(columnId: string): string[] {
    const cells = this.element.shadowRoot?.querySelectorAll(`tr.group-row td[data-column-key="${columnId}"]`) ?? [];
    return Array.from(cells, cell => cell.textContent?.trim() ?? '');
  }

  public getFacets(columnId: string): { label: string; count: string }[] {
    const menu = this.element.shadowRoot?.querySelector(`#filter-fn-button-${columnId}`)?.nextElementSibling;
    return Array.from(menu?.querySelectorAll('.facet-value') ?? [], item => ({
      label: Array.from(item.childNodes)
        .filter(node => node.nodeType === Node.TEXT_NODE)
        .map(node => node.textContent?.trim())
        .join(''),
      count: item.querySelector('forge-badge')?.textContent?.trim() ?? ''
    }));
  }

  public get selectOptions(): string[] {
    return Array.from(this.element.shadowRoot?.querySelectorAll('.filter-container forge-option') ?? [], option => option.textContent?.trim() ?? '');
  }

  public eventsOf(type: string): unknown[] {
    return this.events.filter(evt => evt.type === type).map(evt => evt.detail);
  }

  public clearEvents(): void {
    this.events.length = 0;
  }

  public async setData(data: Person[]): Promise<void> {
    this.element.data = data;
    await settle(this.element);
  }

  public async goToNextPage(): Promise<void> {
    this.paginator.goToNextPage();
    await settle(this.element);
  }

  public async typeIntoFilter(index: number, value: string): Promise<void> {
    const input = this.filterInputs[index];
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await settle(this.element);
  }

  public async clickRowCheckbox(rowIndex: number): Promise<void> {
    (this.bodyRows[rowIndex].querySelector('forge-checkbox') as HTMLElement).click();
    await settle(this.element);
  }

  public get headerCheckbox(): HTMLElement & { checked: boolean; indeterminate: boolean } {
    return this.element.shadowRoot?.querySelector('thead forge-checkbox') as HTMLElement & { checked: boolean; indeterminate: boolean };
  }

  public isRowChecked(rowIndex: number): boolean {
    return (this.bodyRows[rowIndex].querySelector('forge-checkbox') as HTMLElement & { checked: boolean }).checked;
  }

  public get expanderCount(): number {
    return this.element.shadowRoot?.querySelectorAll('tbody td[id="EXPANDER_COLUMN_ID"] forge-icon-button').length ?? 0;
  }

  public async expandRow(rowIndex: number): Promise<void> {
    (this.bodyRows[rowIndex].querySelector('td[id="EXPANDER_COLUMN_ID"] forge-icon-button') as HTMLElement).click();
    await settle(this.element);
  }
}

async function createFixture({
  mode = 'server',
  data = mode === 'server' ? createPeople(0, PAGE_SIZE) : createPeople(0, TOTAL),
  rowCount = mode === 'server' ? TOTAL : null,
  paginate = true,
  rowSelection = 'off',
  filterable = false,
  withDetails = false,
  getRowIdFn = getRowId,
  columns = COLUMNS,
  aggregates,
  facetSource,
  grouping = [],
  lazyChildren = false
}: FixtureOptions = {}): Promise<ServerSideHarness> {
  const server = mode === 'server';
  const getRowHasDetail = withDetails ? () => true : undefined;
  const getRowDetail = withDetails
    ? (row: Person): HTMLElement => {
        const detail = document.createElement('div');
        detail.textContent = `Detail ${row.name}`;
        return detail;
      }
    : undefined;

  const screen = render(html`
    <forge-data-table
      .data=${data}
      .columns=${columns}
      .aggregates=${aggregates}
      .facetSource=${facetSource}
      .grouping=${grouping}
      .paginate=${paginate}
      .manualPagination=${server}
      .manualSort=${server}
      .manualFilter=${server}
      .rowCount=${rowCount ?? undefined}
      .getRowId=${getRowIdFn ?? undefined}
      .rowSelection=${rowSelection}
      .filterable=${filterable}
      .sortable=${true}
      .getRowCanExpand=${lazyChildren ? () => true : undefined}
      .getSubRows=${lazyChildren ? (row: Person) => row.children : undefined}
      .getRowHasDetail=${getRowHasDetail}
      .getRowDetail=${getRowDetail}>
      <forge-paginator slot="paginator" page-size=${PAGE_SIZE}></forge-paginator>
    </forge-data-table>
  `);
  const element = screen.container.querySelector('forge-data-table') as DataTableElement<Person>;
  await settle(element);
  return new ServerSideHarness(element);
}

describe('DataTable server-side data', () => {
  describe('pagination', () => {
    it('should show every row of data without cutting pages when manualPagination is true', async () => {
      const harness = await createFixture({ data: createPeople(0, 3) });

      expect(harness.names).toEqual(['Person 0', 'Person 1', 'Person 2']);
    });

    it('should cut pages itself when manualPagination is false', async () => {
      const harness = await createFixture({ mode: 'client', data: createPeople(0, 3) });

      expect(harness.names).toEqual(['Person 0', 'Person 1']);
    });

    it('should set the total of the paginator to rowCount when manualPagination is true', async () => {
      const harness = await createFixture();

      expect(harness.paginator.total).toBe(TOTAL);
    });

    it('should set the total of the paginator to the number of rows when manualPagination is false', async () => {
      const harness = await createFixture({ mode: 'client' });

      expect(harness.paginator.total).toBe(TOTAL);
    });

    it('should count the loaded rows when rowCount is not set', async () => {
      const harness = await createFixture({ rowCount: null });

      expect(harness.paginator.total).toBe(PAGE_SIZE);
    });

    it('should update the total of the paginator when rowCount changes', async () => {
      const harness = await createFixture();

      harness.element.rowCount = 50;
      await settle(harness.element);

      expect(harness.paginator.total).toBe(50);
    });

    it('should set aria-rowcount from rowCount when manualPagination is true', async () => {
      const harness = await createFixture();

      expect(harness.ariaRowCount).toBe(String(1 + TOTAL));
    });

    it('should set aria-rowcount from the number of rows when manualPagination is false', async () => {
      const harness = await createFixture({ mode: 'client' });

      expect(harness.ariaRowCount).toBe(String(1 + TOTAL));
    });

    it('should set aria-rowindex from the page index when manualPagination is true', async () => {
      const harness = await createFixture();

      await harness.goToNextPage();
      await harness.setData(createPeople(PAGE_SIZE, PAGE_SIZE));

      expect(harness.bodyRows.map(row => row.getAttribute('aria-rowindex'))).toEqual(['4', '5']);
    });

    it.each<Mode>(['client', 'server'])('should dispatch forge-data-table-pagination when the page changes in %s mode', async mode => {
      const harness = await createFixture({ mode });

      harness.clearEvents();
      await harness.goToNextPage();

      expect(harness.eventsOf('forge-data-table-pagination')).toEqual([{ pageIndex: 1, pageSize: PAGE_SIZE }]);
    });

    it.each<Mode>(['client', 'server'])('should expose the page through pagination in %s mode', async mode => {
      const harness = await createFixture({ mode });

      await harness.goToNextPage();

      expect(harness.element.pagination).toEqual({ pageIndex: 1, pageSize: PAGE_SIZE });
    });

    it('should not process the page locally when the page changes and data does not', async () => {
      const harness = await createFixture();

      await harness.goToNextPage();

      expect(harness.names).toEqual(['Person 0', 'Person 1']);
    });

    it('should not paginate when paginate is false even if manualPagination is true', async () => {
      const harness = await createFixture({ paginate: false, data: createPeople(0, 5) });

      expect(harness.names).toHaveLength(5);
    });
  });

  describe('returning to the first page', () => {
    it('should return to the first page and dispatch one pagination event when sorting changes in server mode', async () => {
      const harness = await createFixture();
      await harness.goToNextPage();
      harness.clearEvents();

      harness.element.setSorting([{ id: 'name', desc: false }]);
      await settle(harness.element);

      expect(harness.eventsOf('forge-data-table-sort')).toEqual([[{ id: 'name', desc: false }]]);
      expect(harness.eventsOf('forge-data-table-pagination')).toEqual([{ pageIndex: 0, pageSize: PAGE_SIZE }]);
      expect(harness.paginator.pageIndex).toBe(0);
    });

    it('should dispatch the sort event before the pagination event', async () => {
      const harness = await createFixture();
      await harness.goToNextPage();
      harness.clearEvents();

      harness.element.setSorting([{ id: 'name', desc: false }]);

      expect(harness.events.map(evt => evt.type)).toEqual(['forge-data-table-sort', 'forge-data-table-pagination']);
    });

    it('should return to the first page when the global filter changes in server mode', async () => {
      const harness = await createFixture();
      await harness.goToNextPage();
      harness.clearEvents();

      harness.element.globalFilter('bob');
      await settle(harness.element);

      expect(harness.eventsOf('forge-data-table-global-filter')).toEqual(['bob']);
      expect(harness.eventsOf('forge-data-table-pagination')).toEqual([{ pageIndex: 0, pageSize: PAGE_SIZE }]);
    });

    it('should return to the first page when a column filter changes in server mode', async () => {
      const harness = await createFixture({ filterable: true });
      await harness.goToNextPage();
      harness.clearEvents();

      await harness.typeIntoFilter(0, 'ali');

      expect(harness.eventsOf('forge-data-table-filter')).toEqual([[{ id: 'name', value: 'ali' }]]);
      expect(harness.eventsOf('forge-data-table-pagination')).toEqual([{ pageIndex: 0, pageSize: PAGE_SIZE }]);
    });

    it('should return to the first page once when sorting and filters change together', async () => {
      const harness = await createFixture();
      await harness.goToNextPage();
      harness.clearEvents();

      harness.element.setSorting([{ id: 'name', desc: true }]);
      harness.element.globalFilter('bob');
      await settle(harness.element);

      expect(harness.eventsOf('forge-data-table-pagination')).toHaveLength(1);
    });

    it('should not dispatch a pagination event when the table is already on the first page', async () => {
      const harness = await createFixture();
      harness.clearEvents();

      harness.element.setSorting([{ id: 'name', desc: false }]);
      harness.element.globalFilter('bob');
      await settle(harness.element);

      expect(harness.eventsOf('forge-data-table-pagination')).toEqual([]);
    });

    it('should not move the page itself when paginate is false', async () => {
      const harness = await createFixture({ paginate: false });
      harness.clearEvents();

      harness.element.setSorting([{ id: 'name', desc: false }]);
      await settle(harness.element);

      expect(harness.eventsOf('forge-data-table-pagination')).toEqual([]);
    });

    it('should go back to the first page when sorting changes in client mode', async () => {
      const harness = await createFixture({ mode: 'client' });
      await harness.goToNextPage();
      harness.clearEvents();

      harness.element.setSorting([{ id: 'name', desc: true }]);
      await settle(harness.element);

      expect(harness.element.pagination.pageIndex).toBe(0);
      expect(harness.names).toEqual(['Person 19', 'Person 18']);
    });

    it('should expose the column filters through columnFilters', async () => {
      const harness = await createFixture({ filterable: true });

      await harness.typeIntoFilter(0, 'ali');

      expect(harness.element.columnFilters).toEqual([{ id: 'name', value: 'ali' }]);
    });
  });

  describe('server mode does not process rows locally', () => {
    it('should not sort the rows when sorting changes', async () => {
      const harness = await createFixture({ data: createPeople(0, 3) });

      harness.element.setSorting([{ id: 'name', desc: true }]);
      await settle(harness.element);

      expect(harness.names).toEqual(['Person 0', 'Person 1', 'Person 2']);
    });

    it('should sort the rows when sorting changes in client mode', async () => {
      const harness = await createFixture({ mode: 'client', paginate: false, data: createPeople(0, 3) });

      harness.element.setSorting([{ id: 'name', desc: true }]);
      await settle(harness.element);

      expect(harness.names).toEqual(['Person 2', 'Person 1', 'Person 0']);
    });

    it('should not filter the rows when the global filter changes', async () => {
      const harness = await createFixture({ data: createPeople(0, 3) });

      harness.element.globalFilter('Person 2');
      await settle(harness.element);

      expect(harness.names).toHaveLength(3);
    });

    it('should filter the rows when the global filter changes in client mode', async () => {
      const harness = await createFixture({ mode: 'client', paginate: false, data: createPeople(0, 3) });

      harness.element.globalFilter('Person 2');
      await settle(harness.element);

      expect(harness.names).toEqual(['Person 2']);
    });
  });

  describe('row selection', () => {
    it('should keep the selected ids of other pages and mark the rows again when they return', async () => {
      const harness = await createFixture({ rowSelection: 'multiple' });

      await harness.clickRowCheckbox(0);
      await harness.setData(createPeople(PAGE_SIZE, PAGE_SIZE));

      expect(harness.isRowChecked(0)).toBe(false);

      await harness.setData(createPeople(0, PAGE_SIZE));

      expect(harness.isRowChecked(0)).toBe(true);
      expect(harness.eventsOf('forge-data-table-row-select')).toEqual([{ p0: true }]);
    });

    it('should keep the selection when a row moves to another index in server mode', async () => {
      const harness = await createFixture({ rowSelection: 'multiple' });

      await harness.clickRowCheckbox(0);
      await harness.setData([...createPeople(10, 1), ...createPeople(0, 1)]);

      expect(harness.isRowChecked(0)).toBe(false);
      expect(harness.isRowChecked(1)).toBe(true);
    });

    it('should mark whichever row has the index without getRowId', async () => {
      const harness = await createFixture({ rowSelection: 'multiple', getRowIdFn: null });

      await harness.clickRowCheckbox(0);
      await harness.setData([...createPeople(10, 1), ...createPeople(0, 1)]);

      expect(harness.isRowChecked(0)).toBe(true);
      expect(harness.isRowChecked(1)).toBe(false);
    });

    it('should not check the header checkbox for the rows of other pages', async () => {
      const harness = await createFixture({ rowSelection: 'multiple' });

      harness.headerCheckbox.click();
      await settle(harness.element);

      expect(harness.headerCheckbox.checked).toBe(true);
      expect(harness.eventsOf('forge-data-table-row-select')).toEqual([{ p0: true, p1: true }]);

      await harness.setData(createPeople(PAGE_SIZE, PAGE_SIZE));

      expect(harness.headerCheckbox.checked).toBe(false);
    });
  });

  describe('row expansion', () => {
    it('should keep a row expanded when new data holds it at another index in server mode', async () => {
      const harness = await createFixture({ withDetails: true });

      await harness.expandRow(0);
      expect(harness.detailCount).toBe(1);

      await harness.setData([...createPeople(10, 1), ...createPeople(0, 1)]);

      expect(harness.detailCount).toBe(1);
      expect(harness.bodyRows[1].nextElementSibling?.querySelector('.expanded-content')).not.toBeNull();
    });

    it('should collapse the rows when new data replaces them in client mode', async () => {
      const harness = await createFixture({ mode: 'client', withDetails: true });

      await harness.expandRow(0);
      expect(harness.detailCount).toBe(1);

      await harness.setData(createPeople(0, TOTAL));

      expect(harness.detailCount).toBe(0);
    });
  });

  describe('aggregates', () => {
    const SALARY_COLUMNS: ColumnDef<Person>[] = [...COLUMNS, { id: 'salary', header: 'Salary', property: 'salary', aggregate: 'sum' }];
    const LOADED_SUM = 100 + 200;

    it('should total the loaded rows in client mode', async () => {
      const harness = await createFixture({ mode: 'client', paginate: false, data: createPeople(0, 2), columns: SALARY_COLUMNS });

      expect(harness.getFooterText('salary')).toBe(String(LOADED_SUM));
    });

    it('should show an empty footer instead of the total of the loaded rows in server mode', async () => {
      const harness = await createFixture({ data: createPeople(0, 2), columns: SALARY_COLUMNS });

      expect(harness.getFooterText('salary')).toBe('');
    });

    it('should show the aggregate it is given in server mode', async () => {
      const harness = await createFixture({ data: createPeople(0, 2), columns: SALARY_COLUMNS, aggregates: { salary: 54321 } });

      expect(harness.getFooterText('salary')).toBe((54321).toLocaleString());
    });

    it('should show the aggregate it is given in client mode', async () => {
      const harness = await createFixture({
        mode: 'client',
        paginate: false,
        data: createPeople(0, 2),
        columns: SALARY_COLUMNS,
        aggregates: { salary: 54321 }
      });

      expect(harness.getFooterText('salary')).toBe((54321).toLocaleString());
    });

    it('should update the footer when new aggregates arrive', async () => {
      const harness = await createFixture({ data: createPeople(0, 2), columns: SALARY_COLUMNS, aggregates: { salary: 1 } });

      harness.element.aggregates = { salary: 2000 };
      await settle(harness.element);

      expect(harness.getFooterText('salary')).toBe((2000).toLocaleString());
    });

    it('should only use the supplied value of the columns it has one for', async () => {
      const columns: ColumnDef<Person>[] = [...SALARY_COLUMNS, { id: 'bonus', header: 'Bonus', property: 'salary', aggregate: 'sum' }];
      const harness = await createFixture({ data: createPeople(0, 2), columns, aggregates: { salary: 7 } });

      expect(harness.getFooterText('salary')).toBe('7');
      expect(harness.getFooterText('bonus')).toBe('');
    });

    it('should run the supplied raw value through the formatter of the column', async () => {
      const formatter = new CurrencyFormatter();
      const columns: ColumnDef<Person>[] = [...COLUMNS, { id: 'salary', header: 'Salary', property: 'salary', aggregate: 'sum', format: formatter }];
      const harness = await createFixture({ data: createPeople(0, 2), columns, aggregates: { salary: 1234.5 } });

      expect(harness.getFooterText('salary')).toBe(String(formatter.format(1234.5)));
    });

    it('should still total the loaded rows of a group in server mode', async () => {
      const harness = await createFixture({ data: createPeople(0, 6), paginate: false, columns: SALARY_COLUMNS, grouping: ['department'] });

      expect(harness.getGroupText('salary')).toEqual([String(100 + 400), String(200 + 500), String(300 + 600)]);
    });
  });

  describe('facets', () => {
    const FACET_COLUMNS: ColumnDef<Person>[] = [COLUMNS[0], { ...COLUMNS[1], facet: true }];

    it('should list the counts of the rows of the loaded page in client mode', async () => {
      const harness = await createFixture({ mode: 'client', paginate: false, data: createPeople(0, 4), columns: FACET_COLUMNS, filterable: true });

      expect(harness.getFacets('department')).toEqual([
        { label: 'Sales', count: '2' },
        { label: 'Finance', count: '1' },
        { label: 'Support', count: '1' }
      ]);
    });

    it('should list only what facetSource supplies in server mode', async () => {
      const facetSource: FacetSource = {
        uniqueValues: columnId =>
          columnId === 'department'
            ? [
                ['Sales', 40],
                ['Support', 25]
              ]
            : undefined
      };
      const harness = await createFixture({ data: createPeople(0, 4), columns: FACET_COLUMNS, filterable: true, facetSource });

      expect(harness.getFacets('department')).toEqual([
        { label: 'Sales', count: '40' },
        { label: 'Support', count: '25' }
      ]);
    });

    it('should list no counts of the loaded page and warn once when facetSource supplies nothing in server mode', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const harness = await createFixture({ data: createPeople(0, 4), columns: FACET_COLUMNS, filterable: true });
      harness.element.requestUpdate();
      await settle(harness.element);

      expect(harness.getFacets('department')).toEqual([]);
      expect(warn).toHaveBeenCalledTimes(1);
      expect(String(warn.mock.calls[0][0])).toContain('department');
      warn.mockRestore();
    });

    it('should leave a column to the table when facetSource returns undefined in client mode', async () => {
      const facetSource: FacetSource = { uniqueValues: () => undefined };
      const harness = await createFixture({ mode: 'client', paginate: false, data: createPeople(0, 4), columns: FACET_COLUMNS, filterable: true, facetSource });

      expect(harness.getFacets('department')).toHaveLength(3);
    });

    it('should refresh the menu when a new facetSource arrives', async () => {
      const harness = await createFixture({
        columns: FACET_COLUMNS,
        filterable: true,
        facetSource: { uniqueValues: () => [['Sales', 40]] }
      });

      harness.element.facetSource = {
        uniqueValues: () => [
          ['Finance', 7],
          ['Sales', 3]
        ]
      };
      await settle(harness.element);

      expect(harness.getFacets('department')).toEqual([
        { label: 'Finance', count: '7' },
        { label: 'Sales', count: '3' }
      ]);
    });
  });

  describe('column filters', () => {
    const SELECT_COLUMNS: ColumnDef<Person>[] = [
      COLUMNS[0],
      { id: 'department', header: 'Department', property: 'department', filter: { filterFn: filterFn_equals, field: { type: 'select' } } }
    ];
    const SALARY_FILTER_COLUMNS: ColumnDef<Person>[] = [...COLUMNS, { id: 'salary', header: 'Salary', property: 'salary' }];

    it('should derive the options of a select field from the loaded rows in client mode', async () => {
      const harness = await createFixture({ mode: 'client', paginate: false, data: createPeople(0, 4), columns: SELECT_COLUMNS, filterable: true });

      expect(harness.selectOptions).toEqual(['', 'Sales', 'Support', 'Finance']);
    });

    it('should take the options of a select field from facetSource in server mode', async () => {
      const facetSource: FacetSource = {
        uniqueValues: () => [
          ['Sales', 40],
          ['Legal', 2]
        ]
      };
      const harness = await createFixture({ data: createPeople(0, 4), columns: SELECT_COLUMNS, filterable: true, facetSource });

      expect(harness.selectOptions).toEqual(['', 'Sales', 'Legal']);
    });

    it('should not derive the options of a select field from the loaded rows in server mode', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const harness = await createFixture({ data: createPeople(0, 4), columns: SELECT_COLUMNS, filterable: true });

      expect(harness.selectOptions).toEqual(['']);
      warn.mockRestore();
    });

    it('should keep the inferred data type of a column when a response has no rows in server mode', async () => {
      const harness = await createFixture({ data: createPeople(0, 2), columns: SALARY_FILTER_COLUMNS, filterable: true });
      const getInput = (): HTMLInputElement => harness.element.shadowRoot?.querySelector('input[name="filter-salary"]') as HTMLInputElement;
      expect(getInput().getAttribute('inputmode')).toBe('decimal');

      await harness.setData([]);

      expect(getInput().getAttribute('inputmode')).toBe('decimal');
    });

    it('should infer the data type again from the rows in client mode', async () => {
      const harness = await createFixture({ mode: 'client', paginate: false, data: createPeople(0, 2), columns: SALARY_FILTER_COLUMNS, filterable: true });
      const getInput = (): HTMLInputElement => harness.element.shadowRoot?.querySelector('input[name="filter-salary"]') as HTMLInputElement;
      expect(getInput().getAttribute('inputmode')).toBe('decimal');

      await harness.setData([]);

      expect(getInput().getAttribute('inputmode')).toBeNull();
    });
  });

  describe('row expansion events', () => {
    it.each<Mode>(['client', 'server'])('should dispatch forge-data-table-expand with the expanded rows in %s mode', async mode => {
      const harness = await createFixture({ mode, withDetails: true });

      await harness.expandRow(0);
      await harness.expandRow(1);

      expect(harness.eventsOf('forge-data-table-expand')).toEqual([{ p0: true }, { p0: true, p1: true }]);
    });

    it.each<Mode>(['client', 'server'])('should dispatch forge-data-table-expand when a row is collapsed in %s mode', async mode => {
      const harness = await createFixture({ mode, withDetails: true });
      await harness.expandRow(0);
      harness.clearEvents();

      await harness.expandRow(0);

      expect(harness.eventsOf('forge-data-table-expand')).toHaveLength(1);
      expect(harness.element.expanded).toEqual({});
    });

    it.each<Mode>(['client', 'server'])('should expose the expanded rows through expanded in %s mode', async mode => {
      const harness = await createFixture({ mode, withDetails: true });

      await harness.expandRow(1);

      expect(harness.element.expanded).toEqual({ p1: true });
    });

    it('should not dispatch forge-data-table-expand when new data keeps nothing expanded', async () => {
      const harness = await createFixture({ mode: 'client', withDetails: true });
      harness.clearEvents();

      await harness.setData(createPeople(0, TOTAL));

      expect(harness.eventsOf('forge-data-table-expand')).toEqual([]);
    });

    it('should dispatch forge-data-table-expand with nothing expanded when new data collapses the rows in client mode', async () => {
      const harness = await createFixture({ mode: 'client', withDetails: true });
      await harness.expandRow(0);
      harness.clearEvents();

      await harness.setData(createPeople(0, TOTAL));

      expect(harness.eventsOf('forge-data-table-expand')).toEqual([{}]);
    });

    it('should not dispatch forge-data-table-expand when new data arrives in server mode', async () => {
      const harness = await createFixture({ withDetails: true });
      await harness.expandRow(0);
      harness.clearEvents();

      await harness.setData(createPeople(0, PAGE_SIZE));

      expect(harness.eventsOf('forge-data-table-expand')).toEqual([]);
    });
  });

  describe('rows whose children are not loaded', () => {
    it('should show a toggle for every row when getRowCanExpand returns true', async () => {
      const harness = await createFixture({ lazyChildren: true });

      expect(harness.expanderCount).toBe(PAGE_SIZE);
    });

    it('should not show a toggle for rows without loaded children when getRowCanExpand is not set', async () => {
      const harness = await createFixture({});

      expect(harness.expanderCount).toBe(0);
    });

    it('should dispatch forge-data-table-expand and render no extra rows when a row without loaded children is expanded', async () => {
      const harness = await createFixture({ lazyChildren: true });

      await harness.expandRow(0);

      expect(harness.eventsOf('forge-data-table-expand')).toEqual([{ p0: true }]);
      expect(harness.bodyRows).toHaveLength(PAGE_SIZE);
    });

    it('should show the children that arrive in new data under the row that stays expanded in server mode', async () => {
      const harness = await createFixture({ lazyChildren: true });
      await harness.expandRow(0);

      const [parent, other] = createPeople(0, PAGE_SIZE);
      await harness.setData([{ ...parent, children: createPeople(100, 2) }, other]);

      expect(harness.names).toEqual(['Person 0', 'Person 100', 'Person 101', 'Person 1']);
    });

    it('should collapse the row when new data arrives in client mode', async () => {
      const harness = await createFixture({ mode: 'client', lazyChildren: true });
      await harness.expandRow(0);

      const [parent, other] = createPeople(0, PAGE_SIZE);
      await harness.setData([{ ...parent, children: createPeople(100, 2) }, other]);

      expect(harness.names).toEqual(['Person 0', 'Person 1']);
    });
  });

  describe('loadData', () => {
    interface Deferred {
      query: LoadDataQuery;
      resolve: (result: LoadDataResult<Person>) => void;
      reject: (error: unknown) => void;
    }

    const createLoader = (): { loadData: LoadDataFn<Person>; calls: Deferred[]; queries: LoadDataQuery[] } => {
      const calls: Deferred[] = [];
      const loadData: LoadDataFn<Person> = query =>
        new Promise<LoadDataResult<Person>>((resolve, reject) => {
          calls.push({ query, resolve, reject });
        });
      return {
        loadData,
        calls,
        get queries() {
          return calls.map(call => call.query);
        }
      };
    };

    const page = (start = 0, extra: Partial<LoadDataResult<Person>> = {}): LoadDataResult<Person> => ({
      data: createPeople(start, PAGE_SIZE),
      rowCount: TOTAL,
      ...extra
    });

    async function createLoaderFixture(
      loadData: LoadDataFn<Person> | undefined,
      { columns = COLUMNS, filterable = false }: { columns?: ColumnDef<Person>[]; filterable?: boolean } = {}
    ): Promise<ServerSideHarness> {
      const screen = render(html`
        <forge-data-table .columns=${columns} .loadData=${loadData} .getRowId=${getRowId} .paginate=${true} .sortable=${true} .filterable=${filterable}>
          <forge-paginator slot="paginator" page-size=${PAGE_SIZE}></forge-paginator>
        </forge-data-table>
      `);
      const element = screen.container.querySelector('forge-data-table') as DataTableElement<Person>;
      await settle(element);
      return new ServerSideHarness(element);
    }

    it('should call loadData once with the default query when the table first renders', async () => {
      const loader = createLoader();

      await createLoaderFixture(loader.loadData);

      expect(loader.calls).toHaveLength(1);
      expect(loader.calls[0].query).toMatchObject({ sorting: [], columnFilters: [], globalFilter: '', pagination: { pageIndex: 0, pageSize: PAGE_SIZE } });
    });

    it('should show the rows, the total and the aggregates it resolves with', async () => {
      const loader = createLoader();
      const columns: ColumnDef<Person>[] = [...COLUMNS, { id: 'salary', header: 'Salary', property: 'salary', aggregate: 'sum' }];
      const harness = await createLoaderFixture(loader.loadData, { columns });

      loader.calls[0].resolve(page(0, { aggregates: { salary: 777 } }));
      await settle(harness.element);

      expect(harness.names).toEqual(['Person 0', 'Person 1']);
      expect(harness.paginator.total).toBe(TOTAL);
      expect(harness.getFooterText('salary')).toBe('777');
    });

    it('should keep the values that the result does not contain', async () => {
      const loader = createLoader();
      const harness = await createLoaderFixture(loader.loadData);
      loader.calls[0].resolve(page());
      await settle(harness.element);

      await harness.goToNextPage();
      loader.calls[1].resolve({ data: createPeople(PAGE_SIZE, PAGE_SIZE) });
      await settle(harness.element);

      expect(harness.names).toEqual(['Person 2', 'Person 3']);
      expect(harness.element.rowCount).toBe(TOTAL);
    });

    it('should be busy while it waits and stop being busy when the result arrives', async () => {
      const loader = createLoader();
      const harness = await createLoaderFixture(loader.loadData);
      expect(harness.element.busy).toBe(true);

      loader.calls[0].resolve(page());
      await settle(harness.element);

      expect(harness.element.busy).toBe(false);
    });

    it('should call loadData once with the first page when sorting changes on another page', async () => {
      const loader = createLoader();
      const harness = await createLoaderFixture(loader.loadData);
      loader.calls[0].resolve(page());
      await settle(harness.element);
      await harness.goToNextPage();
      loader.calls[1].resolve(page(PAGE_SIZE));
      await settle(harness.element);

      harness.element.setSorting([{ id: 'name', desc: true }]);
      await settle(harness.element);

      expect(loader.calls).toHaveLength(3);
      expect(loader.calls[2].query).toMatchObject({ sorting: [{ id: 'name', desc: true }], pagination: { pageIndex: 0, pageSize: PAGE_SIZE } });
    });

    it('should call loadData with the page that was chosen', async () => {
      const loader = createLoader();
      const harness = await createLoaderFixture(loader.loadData);
      loader.calls[0].resolve(page());
      await settle(harness.element);

      await harness.goToNextPage();

      expect(loader.calls[1].query.pagination).toEqual({ pageIndex: 1, pageSize: PAGE_SIZE });
    });

    it('should call loadData with the global filter text', async () => {
      const loader = createLoader();
      const harness = await createLoaderFixture(loader.loadData);

      harness.element.globalFilter('bob');
      await settle(harness.element);

      expect(loader.calls[1].query.globalFilter).toBe('bob');
    });

    it('should call loadData with the column filters', async () => {
      const loader = createLoader();
      const harness = await createLoaderFixture(loader.loadData, { filterable: true });

      await harness.typeIntoFilter(0, 'ali');

      expect(loader.calls[1].query.columnFilters).toEqual([{ id: 'name', value: 'ali' }]);
    });

    it('should call loadData once for changes made in the same task', async () => {
      const loader = createLoader();
      const harness = await createLoaderFixture(loader.loadData);
      const calls = loader.calls.length;

      harness.element.setSorting([{ id: 'name', desc: false }]);
      harness.element.globalFilter('bob');
      await settle(harness.element);

      expect(loader.calls).toHaveLength(calls + 1);
    });

    it('should ignore the result of a request that a newer one replaced and abort its signal', async () => {
      const loader = createLoader();
      const harness = await createLoaderFixture(loader.loadData);

      harness.element.globalFilter('bob');
      await settle(harness.element);
      expect(loader.calls[0].query.signal.aborted).toBe(true);
      expect(loader.calls[1].query.signal.aborted).toBe(false);

      loader.calls[1].resolve({ data: createPeople(10, 1), rowCount: 1 });
      await settle(harness.element);
      loader.calls[0].resolve(page());
      await settle(harness.element);

      expect(harness.names).toEqual(['Person 10']);
      expect(harness.element.rowCount).toBe(1);
      expect(harness.element.busy).toBe(false);
    });

    it('should dispatch forge-data-table-load-error, keep its rows and stop being busy when loadData rejects', async () => {
      const loader = createLoader();
      const harness = await createLoaderFixture(loader.loadData);
      loader.calls[0].resolve(page());
      await settle(harness.element);
      const error = new Error('offline');

      harness.element.reload();
      await settle(harness.element);
      loader.calls[1].reject(error);
      await settle(harness.element);

      expect(harness.eventsOf('forge-data-table-load-error')).toEqual([error]);
      expect(harness.names).toEqual(['Person 0', 'Person 1']);
      expect(harness.element.busy).toBe(false);
    });

    it('should accept a loadData that returns the result without a promise', async () => {
      const harness = await createLoaderFixture(() => page());

      expect(harness.names).toEqual(['Person 0', 'Person 1']);
    });

    it('should not process the rows locally, as if the manual properties were on', async () => {
      const harness = await createLoaderFixture(() => ({ data: createPeople(0, 3), rowCount: 3 }));

      harness.element.setSorting([{ id: 'name', desc: true }]);
      await settle(harness.element);

      expect(harness.names).toEqual(['Person 0', 'Person 1', 'Person 2']);
    });

    it('should still dispatch the sort and pagination events', async () => {
      const harness = await createLoaderFixture(() => page());
      harness.clearEvents();

      await harness.goToNextPage();
      harness.element.setSorting([{ id: 'name', desc: true }]);

      expect(harness.eventsOf('forge-data-table-pagination')).toEqual([
        { pageIndex: 1, pageSize: PAGE_SIZE },
        { pageIndex: 0, pageSize: PAGE_SIZE }
      ]);
      expect(harness.eventsOf('forge-data-table-sort')).toHaveLength(1);
    });

    it('should call loadData again when reload is called', async () => {
      const loader = createLoader();
      const harness = await createLoaderFixture(loader.loadData);

      harness.element.reload();
      await settle(harness.element);

      expect(loader.calls).toHaveLength(2);
      expect(loader.calls[1].query.pagination).toEqual(loader.calls[0].query.pagination);
    });

    it('should call the new loadData and ignore the old one when loadData is replaced', async () => {
      const first = createLoader();
      const second = createLoader();
      const harness = await createLoaderFixture(first.loadData);

      harness.element.loadData = second.loadData;
      await settle(harness.element);
      first.calls[0].resolve(page());
      await settle(harness.element);

      expect(second.calls).toHaveLength(1);
      expect(harness.names).toEqual([]);
    });

    it('should stop being busy and process the rows itself again when loadData is removed', async () => {
      const loader = createLoader();
      const harness = await createLoaderFixture(loader.loadData);

      harness.element.loadData = undefined;
      harness.element.data = createPeople(0, 3);
      await settle(harness.element);
      harness.element.setSorting([{ id: 'name', desc: true }]);
      await settle(harness.element);

      expect(harness.element.busy).toBe(false);
      expect(loader.calls).toHaveLength(1);
    });

    it('should do nothing when reload is called without loadData', async () => {
      const harness = await createLoaderFixture(undefined);

      harness.element.reload();
      await settle(harness.element);

      expect(harness.element.busy).toBe(false);
    });

    it('should apply loadData set through the config object', async () => {
      const harness = await createLoaderFixture(undefined);

      harness.element.config = { loadData: () => page() };
      await settle(harness.element);

      expect(harness.names).toEqual(['Person 0', 'Person 1']);
    });
  });
});
