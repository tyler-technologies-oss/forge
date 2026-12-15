import { html } from 'lit';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { render } from 'vitest-browser-lit';
import '../data-table.js';
import type { ColumnDef, DataTableElement } from '../data-table.js';

interface Item {
  id: number;
  region: string | null;
  team: string;
  name: string;
  amount: number;
  summary?: boolean;
  [key: string]: unknown;
}

const ITEMS: Item[] = [
  { id: 1, region: 'North', team: 'A', name: 'Ann', amount: 10 },
  { id: 2, region: 'North', team: 'A', name: 'Bob', amount: 20 },
  { id: 3, region: 'North', team: 'B', name: 'Cy', amount: 30 },
  { id: 4, region: 'South', team: 'B', name: 'Di', amount: 40 },
  { id: 5, region: 'South', team: 'B', name: 'Ed', amount: 50 },
  { id: 6, region: null, team: 'C', name: 'Flo', amount: 60 },
  { id: 7, region: null, team: 'C', name: 'Gus', amount: 70 }
];

const COLUMNS: ColumnDef<Item>[] = [
  { id: 'region', header: 'Region', accessor: 'region', spanRows: true },
  { id: 'team', header: 'Team', accessor: 'team', spanRows: true },
  { id: 'name', header: 'Name', accessor: 'name' },
  { id: 'amount', header: 'Amount', accessor: 'amount' }
];

const SCATTERED_ITEMS: Item[] = [
  { id: 1, region: 'North', team: 'A', name: 'Ann', amount: 10 },
  { id: 2, region: 'North', team: 'B', name: 'Bob', amount: 20 },
  { id: 3, region: 'North', team: 'A', name: 'Cy', amount: 30 }
];

const TEAM_COLUMNS: ColumnDef<Item>[] = [{ id: 'team', header: 'Team', accessor: 'team', spanRows: true }, ...COLUMNS.slice(2)];

const settle = async (element: DataTableElement<Item>): Promise<void> => {
  await element.updateComplete;
  await new Promise(resolve => setTimeout(resolve));
  await element.updateComplete;
};

const frames = async (element: DataTableElement<Item>, count = 4): Promise<void> => {
  for (let i = 0; i < count; i++) {
    await new Promise(resolve => requestAnimationFrame(resolve));
    await settle(element);
  }
};

interface FixtureOptions {
  items?: Item[];
  columns?: ColumnDef<Item>[];
  enableCellSpanning?: boolean;
  virtualized?: boolean;
  virtualizedColumns?: boolean;
  paginate?: boolean;
  cellSelection?: boolean;
  sortable?: boolean;
  memoizeRows?: boolean;
  grouping?: string[];
  rowSelection?: 'off' | 'single' | 'multiple';
  getRowDetail?: (row: Item) => HTMLElement;
}

const createFixture = async ({
  items = ITEMS,
  columns = COLUMNS,
  enableCellSpanning = true,
  virtualized = false,
  virtualizedColumns = false,
  paginate = false,
  cellSelection = false,
  sortable = false,
  memoizeRows = false,
  grouping = [],
  rowSelection = 'off',
  getRowDetail
}: FixtureOptions = {}): Promise<DataTableElement<Item>> => {
  const screen = render(html`
    <div>
      <forge-data-table
        .data=${items}
        .columns=${columns}
        .enableCellSpanning=${enableCellSpanning}
        .virtualized=${virtualized}
        .virtualizedColumns=${virtualizedColumns}
        .paginate=${paginate}
        .cellSelection=${cellSelection}
        .sortable=${sortable}
        .memoizeRows=${memoizeRows}
        .grouping=${grouping}
        .rowSelection=${rowSelection}
        .getRowId=${(item: Item) => String(item.id)}
        .getRowHasDetail=${getRowDetail ? () => true : undefined}
        .getRowDetail=${getRowDetail}>
        ${paginate ? html`<forge-paginator slot="paginator" page-size="3"></forge-paginator>` : ''}
      </forge-data-table>
    </div>
  `);
  const element = screen.container.querySelector('forge-data-table') as DataTableElement<Item>;
  await settle(element);
  if (virtualized || virtualizedColumns) {
    const container = element.shadowRoot?.querySelector('.table-container') as HTMLElement;
    container.style.height = '400px';
    if (virtualizedColumns) {
      container.style.width = '600px';
    }
    await frames(element);
  }
  return element;
};

const getRows = (element: DataTableElement<Item>): HTMLElement[] =>
  Array.from(element.shadowRoot?.querySelectorAll<HTMLElement>('tbody tr:not([part~="detail-tr"])') ?? []);

const getCell = (element: DataTableElement<Item>, rowPosition: number, columnId: string): HTMLElement | null =>
  getRows(element)[rowPosition]?.querySelector<HTMLElement>(`:scope > [data-column-key="${columnId}"]`) ?? null;

const getColumnIds = (row: HTMLElement): string[] =>
  Array.from(row.querySelectorAll<HTMLElement>(':scope > [data-column-key]'), cell => cell.dataset.columnKey ?? '');

describe('Cell spanning', () => {
  describe('rows', () => {
    it('should merge adjacent rows that have the same value in a column', async () => {
      const element = await createFixture();

      expect(getCell(element, 0, 'region')?.getAttribute('rowspan')).toBe('3');
      expect(getCell(element, 0, 'region')?.textContent?.trim()).toBe('North');
      expect(getCell(element, 3, 'region')?.getAttribute('rowspan')).toBe('2');
    });

    it('should leave out the cells that a merged cell covers', async () => {
      const element = await createFixture();

      expect(getCell(element, 1, 'region')).toBeNull();
      expect(getCell(element, 2, 'region')).toBeNull();
      expect(getColumnIds(getRows(element)[1])).toEqual(['name', 'amount']);
    });

    it('should lay the merged cells out in the table grid', async () => {
      const element = await createFixture();

      const merged = getCell(element, 0, 'region') as HTMLElement;
      const third = getRows(element)[2].getBoundingClientRect();
      expect(merged.getBoundingClientRect().bottom).toBeCloseTo(third.bottom, 0);
      const nameCells = [0, 1, 2].map(row => getCell(element, row, 'name')?.getBoundingClientRect().left);
      expect(new Set(nameCells).size).toBe(1);
    });

    it('should not merge empty values', async () => {
      const element = await createFixture();

      expect(getCell(element, 5, 'region')?.hasAttribute('rowspan')).toBe(false);
      expect(getCell(element, 6, 'region')).not.toBeNull();
    });

    it('should merge the rows a function decides to merge, empty values included', async () => {
      const columns: ColumnDef<Item>[] = [
        { id: 'region', header: 'Region', accessor: 'region', spanRows: ({ value, anchorValue }) => value === anchorValue },
        ...COLUMNS.slice(2)
      ];
      const element = await createFixture({ columns });

      expect(getCell(element, 5, 'region')?.getAttribute('rowspan')).toBe('2');
      expect(getCell(element, 6, 'region')).toBeNull();
    });

    it('should merge the runs of each column on their own', async () => {
      const element = await createFixture();

      expect(getCell(element, 0, 'team')?.getAttribute('rowspan')).toBe('2');
      expect(getCell(element, 2, 'team')?.getAttribute('rowspan')).toBe('3');
      expect(getCell(element, 3, 'team')).toBeNull();
      expect(getCell(element, 5, 'team')?.getAttribute('rowspan')).toBe('2');
    });

    it('should merge again when the rows are sorted', async () => {
      const element = await createFixture({ items: SCATTERED_ITEMS, sortable: true, columns: TEAM_COLUMNS });
      expect(getCell(element, 0, 'team')?.hasAttribute('rowspan')).toBe(false);

      element.setSorting([{ id: 'team', desc: false }]);
      await settle(element);

      expect(getCell(element, 0, 'team')?.getAttribute('rowspan')).toBe('2');
      expect(getCell(element, 1, 'team')).toBeNull();
    });

    it('should not merge rows across a page', async () => {
      const element = await createFixture({ paginate: true });

      expect(getRows(element)).toHaveLength(3);
      expect(getCell(element, 0, 'region')?.getAttribute('rowspan')).toBe('3');

      const paginator = element.querySelector('forge-paginator') as HTMLElement & { pageIndex: number };
      paginator.pageIndex = 1;
      paginator.dispatchEvent(new CustomEvent('forge-paginator-change', { detail: { pageIndex: 1, pageSize: 3 }, bubbles: true }));
      await settle(element);

      expect(getCell(element, 0, 'region')?.getAttribute('rowspan')).toBe('2');
      expect(getCell(element, 0, 'region')?.textContent?.trim()).toBe('South');
    });

    it('should not merge group rows', async () => {
      const element = await createFixture({ grouping: ['team'] });

      expect(element.shadowRoot?.querySelectorAll('tbody tr.group-row').length).toBeGreaterThan(0);
      element.shadowRoot?.querySelectorAll('tbody tr.group-row > [rowspan]').forEach(() => expect.unreachable());
    });

    it('should not merge a run that has an open detail row inside it, because the detail row could not go around it', async () => {
      const createDetail = (row: Item): HTMLElement => {
        const detail = document.createElement('div');
        detail.textContent = `Detail ${row.id}`;
        return detail;
      };
      const element = await createFixture({ getRowDetail: createDetail });
      expect(getCell(element, 0, 'region')?.getAttribute('rowspan')).toBe('3');

      element.getRow('1')?.toggleExpanded(true);
      await settle(element);

      expect(getCell(element, 0, 'region')?.hasAttribute('rowspan')).toBe(false);
      expect(getCell(element, 1, 'region')).not.toBeNull();

      element.getRow('1')?.toggleExpanded(false);
      await settle(element);
      expect(getCell(element, 0, 'region')?.getAttribute('rowspan')).toBe('3');
    });

    it('should still merge a run when the detail row is below its last row', async () => {
      const createDetail = (row: Item): HTMLElement => {
        const detail = document.createElement('div');
        detail.textContent = `Detail ${row.id}`;
        return detail;
      };
      const element = await createFixture({ getRowDetail: createDetail });

      element.getRow('3')?.toggleExpanded(true);
      await settle(element);

      expect(getCell(element, 0, 'region')?.getAttribute('rowspan')).toBe('3');
    });

    it('should keep merged cells right when rows are memoized and the order changes', async () => {
      const element = await createFixture({ items: SCATTERED_ITEMS, memoizeRows: true, sortable: true, columns: TEAM_COLUMNS });
      expect(getCell(element, 0, 'team')?.hasAttribute('rowspan')).toBe(false);

      element.setSorting([{ id: 'team', desc: false }]);
      await settle(element);
      expect(getCell(element, 0, 'team')?.getAttribute('rowspan')).toBe('2');
      expect(getCell(element, 1, 'team')).toBeNull();

      element.setSorting([{ id: 'name', desc: false }]);
      await settle(element);
      expect(getCell(element, 0, 'team')?.hasAttribute('rowspan')).toBe(false);
      expect(getCell(element, 1, 'team')).not.toBeNull();
    });
  });

  describe('turning it off', () => {
    it('should show every cell when the table does not enable cell spanning', async () => {
      const element = await createFixture({ enableCellSpanning: false });

      getRows(element).forEach(row => expect(getColumnIds(row)).toEqual(['region', 'team', 'name', 'amount']));
      expect(element.shadowRoot?.querySelector('tbody [rowspan]')).toBeNull();
    });

    it('should show the cells of a column that opts out', async () => {
      const columns: ColumnDef<Item>[] = [
        { id: 'region', header: 'Region', accessor: 'region', spanRows: true, enableCellSpanning: false },
        ...COLUMNS.slice(1)
      ];
      const element = await createFixture({ columns });

      expect(getCell(element, 1, 'region')).not.toBeNull();
      expect(getCell(element, 0, 'team')?.getAttribute('rowspan')).toBe('2');
    });

    it('should merge again when it is turned back on', async () => {
      const element = await createFixture({ enableCellSpanning: false });

      element.enableCellSpanning = true;
      await settle(element);

      expect(getCell(element, 0, 'region')?.getAttribute('rowspan')).toBe('3');
    });
  });

  describe('columns', () => {
    const SUMMARY_ITEMS: Item[] = [...ITEMS.slice(0, 2), { id: 8, region: 'Total', team: '', name: '', amount: 0, summary: true }];
    const summaryColumns = (span: number | ((context: { row: { original: Item } }) => number), extra: Partial<ColumnDef<Item>> = {}): ColumnDef<Item>[] => [
      { id: 'region', header: 'Region', accessor: 'region', spanColumns: span as never, ...extra },
      ...COLUMNS.slice(1)
    ];

    it('should span the columns a function asks for in a row and skip the cells it covers', async () => {
      const element = await createFixture({ items: SUMMARY_ITEMS, columns: summaryColumns(({ row }) => (row.original.summary ? 3 : 1)) });

      const summary = getRows(element)[2];
      expect(getColumnIds(summary)).toEqual(['region', 'amount']);
      expect(getCell(element, 2, 'region')?.getAttribute('colspan')).toBe('3');
      expect(getColumnIds(getRows(element)[0])).toEqual(['region', 'team', 'name', 'amount']);
    });

    it('should span the rest of the columns for Infinity', async () => {
      const element = await createFixture({ items: SUMMARY_ITEMS, columns: summaryColumns(({ row }) => (row.original.summary ? Infinity : 1)) });

      expect(getColumnIds(getRows(element)[2])).toEqual(['region']);
      expect(getCell(element, 2, 'region')?.getAttribute('colspan')).toBe('4');
    });

    it('should not span across the boundary of the pinned columns', async () => {
      const columns = summaryColumns(({ row }) => (row.original.summary ? Infinity : 1), { pin: 'start' });
      columns[1] = { ...columns[1], pin: 'start' };
      const element = await createFixture({ items: SUMMARY_ITEMS, columns });

      expect(getCell(element, 2, 'region')?.getAttribute('colspan')).toBe('2');
      expect(getColumnIds(getRows(element)[2])).toEqual(['region', 'name', 'amount']);
    });

    it('should stick a cell that spans the columns pinned to the end by the columns after the last one it covers', async () => {
      const columns: ColumnDef<Item>[] = [
        { id: 'region', header: 'Region', accessor: 'region' },
        { id: 'team', header: 'Team', accessor: 'team', pin: 'end', spanColumns: ({ row }) => (row.original.summary ? 2 : 1) },
        { id: 'name', header: 'Name', accessor: 'name', pin: 'end' },
        { id: 'amount', header: 'Amount', accessor: 'amount', pin: 'end' }
      ];
      const element = await createFixture({ items: SUMMARY_ITEMS, columns });

      const merged = getCell(element, 2, 'team') as HTMLElement;
      expect(merged.getAttribute('colspan')).toBe('2');
      expect(parseFloat(merged.style.insetInlineEnd)).toBe((getCell(element, 2, 'amount') as HTMLElement).getBoundingClientRect().width);
    });

    it('should not count hidden columns', async () => {
      const element = await createFixture({ items: SUMMARY_ITEMS, columns: summaryColumns(2) });
      element.hideColumn('team');
      await settle(element);

      expect(getColumnIds(getRows(element)[0])).toEqual(['region', 'amount']);
    });

    it('should not span the cells of group rows', async () => {
      const element = await createFixture({ items: SUMMARY_ITEMS, columns: summaryColumns(3), grouping: ['team'] });

      element.shadowRoot?.querySelectorAll('tbody tr.group-row > [colspan]').forEach(() => expect.unreachable());
    });

    it('should size the spanning cell to the columns it covers in a table that is laid out as a table', async () => {
      const element = await createFixture({ items: SUMMARY_ITEMS, columns: summaryColumns(({ row }) => (row.original.summary ? 2 : 1)) });

      const merged = getCell(element, 2, 'region') as HTMLElement;
      const region = getCell(element, 0, 'region') as HTMLElement;
      const team = getCell(element, 0, 'team') as HTMLElement;
      expect(merged.getBoundingClientRect().width).toBeCloseTo(region.getBoundingClientRect().width + team.getBoundingClientRect().width, 0);
    });
  });

  describe('header column cells', () => {
    it('should merge the row header cells of a column that spans rows', async () => {
      const columns: ColumnDef<Item>[] = [{ id: 'region', header: 'Region', accessor: 'region', spanRows: true, headerColumn: true }, ...COLUMNS.slice(1)];
      const element = await createFixture({ columns });

      const merged = element.shadowRoot?.querySelector('tbody th[data-column-key="region"]');
      expect(merged?.getAttribute('rowspan')).toBe('3');
      expect(merged?.getAttribute('scope')).toBe('row');
    });
  });

  describe('a virtualized table', () => {
    let consoleError: MockInstance<typeof console.error>;

    beforeEach(() => {
      consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    afterEach(() => {
      consoleError.mockRestore();
    });

    it('should ignore spanRows and report the column once', async () => {
      const element = await createFixture({ virtualized: true });
      element.requestUpdate();
      await frames(element);

      expect(element.shadowRoot?.querySelector('tbody [rowspan]')).toBeNull();
      expect(getRows(element)).toHaveLength(ITEMS.length);
      getRows(element).forEach(row => expect(getColumnIds(row)).toEqual(['region', 'team', 'name', 'amount']));
      const messages = consoleError.mock.calls.map(([message]) => String(message));
      expect(messages.filter(message => message.includes('"region"'))).toHaveLength(1);
      expect(messages.filter(message => message.includes('"team"'))).toHaveLength(1);
    });

    it('should span columns, as wide as the columns it covers', async () => {
      const columns: ColumnDef<Item>[] = [
        { id: 'region', header: 'Region', accessor: 'region', width: 100, spanColumns: ({ row }) => (row.original.id === 1 ? 2 : 1) },
        { id: 'team', header: 'Team', accessor: 'team', width: 120 },
        { id: 'name', header: 'Name', accessor: 'name', width: 140 },
        { id: 'amount', header: 'Amount', accessor: 'amount', width: 160 }
      ];
      const element = await createFixture({ virtualized: true, columns: columns.map(column => ({ ...column, resizable: true })) });

      const merged = getCell(element, 0, 'region') as HTMLElement;
      expect(merged.getAttribute('aria-colspan')).toBe('2');
      expect(getCell(element, 0, 'team')).toBeNull();
      expect(merged.getBoundingClientRect().width).toBeCloseTo(220, 0);
      expect(getCell(element, 0, 'name')?.getBoundingClientRect().left).toBeCloseTo(merged.getBoundingClientRect().right, 0);
    });
  });

  describe('with column virtualization', () => {
    const WIDE_COUNT = 30;
    const WIDTH = 200;
    const wideColumns = (spanColumns: ColumnDef<Item>['spanColumns']): ColumnDef<Item>[] =>
      Array.from({ length: WIDE_COUNT }, (_, index) => ({
        id: `c${index}`,
        header: `C${index}`,
        accessor: `c${index}`,
        width: WIDTH,
        ...(index === 1 && { spanColumns })
      }));
    const wideItems = (): Item[] =>
      ITEMS.slice(0, 3).map(item => ({
        ...item,
        ...Object.fromEntries(Array.from({ length: WIDE_COUNT }, (_, index) => [`c${index}`, `${item.id}:${index}`]))
      }));

    it('should render a spanning cell whose anchor is out of view when a column it covers is in view', async () => {
      const element = await createFixture({ items: wideItems(), columns: wideColumns(15), virtualizedColumns: true });
      (element.shadowRoot?.querySelector('.table-container') as HTMLElement).scrollLeft = WIDTH * 10;
      await frames(element);

      const cell = getCell(element, 0, 'c1') as HTMLElement;
      expect(cell).not.toBeNull();
      const left = cell.getBoundingClientRect().left;
      const rowLeft = (element.shadowRoot?.querySelector('tbody tr') as HTMLElement).getBoundingClientRect().left;
      expect(left - rowLeft).toBeGreaterThanOrEqual(WIDTH);
      expect(cell.getAttribute('colspan')).toBeTruthy();
      expect(cell.getAttribute('aria-colindex')).not.toBe('2');
    });

    it('should not render a spanning cell whose columns are all out of view', async () => {
      const element = await createFixture({ items: wideItems(), columns: wideColumns(3), virtualizedColumns: true });
      (element.shadowRoot?.querySelector('.table-container') as HTMLElement).scrollLeft = WIDTH * 20;
      await frames(element);

      expect(getCell(element, 0, 'c1')).toBeNull();
      expect(getCell(element, 0, 'c20')).not.toBeNull();
    });

    it('should keep the row as wide as the table', async () => {
      const element = await createFixture({ items: wideItems(), columns: wideColumns(15), virtualizedColumns: true });

      const row = element.shadowRoot?.querySelector('tbody tr') as HTMLElement;
      expect(row.getBoundingClientRect().width).toBe(WIDE_COUNT * WIDTH);
    });
  });

  describe('cell selection', () => {
    it('should select a merged cell as one cell and give the cells of the range their own values', async () => {
      const element = await createFixture({ cellSelection: true });

      element.selectCellRange({ anchorRowId: '1', anchorColumnId: 'region', focusRowId: '2', focusColumnId: 'name' });
      await settle(element);

      expect(getCell(element, 0, 'region')?.classList.contains('cell-selected')).toBe(true);
      const data = element.getSelectedCellRangesData();
      expect(data.flat(2).filter(value => value === 'North').length).toBeGreaterThan(0);
      expect(data.flat(2)).toContain('Bob');
    });

    it('should move focus across a merged cell with the arrow keys', async () => {
      const element = await createFixture({ cellSelection: true });
      const press = async (key: string): Promise<void> => {
        (element.shadowRoot?.activeElement as HTMLElement).dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true })
        );
        await frames(element, 2);
      };

      (getCell(element, 0, 'name') as HTMLElement).focus();
      await frames(element, 2);
      await press('ArrowLeft');
      await press('ArrowLeft');

      expect((element.shadowRoot?.activeElement as HTMLElement).dataset.columnId).toBe('region');
      expect((element.shadowRoot?.activeElement as HTMLElement).textContent?.trim()).toBe('North');
    });
  });
});
