import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-lit';
import '../data-table.js';
import type { ColumnDef, DataTableElement } from '../data-table.js';

interface Item {
  id: number;
  name: string;
  height: number;
  kind?: string;
  children?: Item[];
}

const TABLE_HEIGHT = 400;
const ROW_HEIGHT = 48;
const DENSE_ROW_HEIGHT = 32;
const DETAIL_HEIGHT = 90;
const TOLERANCE = 1;
const LONG_TEXT = 'A long piece of text that wraps onto several lines when the column is narrow, and so makes its row taller than a normal row.';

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

const createItems = (heights: number[]): Item[] => heights.map((height, id) => ({ id, name: `Item ${id}`, height }));

const COLUMNS: ColumnDef<Item>[] = [
  { id: 'id', header: 'ID', property: 'id' },
  { id: 'kind', header: 'Kind', property: 'kind' },
  {
    id: 'name',
    header: 'Name',
    property: 'name',
    template: ({ row }) => html`<div class="content" style="height: ${row.original.height}px">${row.original.name}</div>`
  }
];

const WRAPPING_COLUMNS: ColumnDef<Item>[] = [
  { id: 'id', header: 'ID', property: 'id', resizable: true },
  { id: 'name', header: 'Name', property: 'name', resizable: true, template: () => html`<div class="content" style="white-space: normal">${LONG_TEXT}</div>` }
];

interface FixtureOptions {
  items?: Item[];
  columns?: ColumnDef<Item>[];
  variableRowHeight?: boolean;
  dense?: boolean;
  getRowDetail?: (row: Item) => HTMLElement;
  getSubRows?: (row: Item) => Item[] | undefined;
  grouping?: string[];
  cellSelection?: boolean;
  sortable?: boolean;
}

const createFixture = async ({
  items = createItems([20, 120, 20, 20, 20, 20]),
  columns = COLUMNS,
  variableRowHeight = true,
  dense = false,
  getRowDetail,
  getSubRows,
  grouping = [],
  cellSelection = false,
  sortable = false
}: FixtureOptions = {}): Promise<DataTableElement<Item>> => {
  const screen = render(html`
    <div>
      <forge-data-table
        .data=${items}
        .columns=${columns}
        .virtualized=${true}
        .variableRowHeight=${variableRowHeight}
        .dense=${dense}
        .getRowId=${(item: Item) => String(item.id)}
        .getRowHasDetail=${getRowDetail ? () => true : undefined}
        .getRowDetail=${getRowDetail}
        .getSubRows=${getSubRows}
        .grouping=${grouping}
        .cellSelection=${cellSelection}
        .sortable=${sortable}></forge-data-table>
    </div>
  `);
  const element = screen.container.querySelector('forge-data-table') as DataTableElement<Item>;
  await settle(element);
  (element.shadowRoot?.querySelector('.table-container') as HTMLElement).style.height = `${TABLE_HEIGHT}px`;
  await frames(element);
  return element;
};

const getRows = (element: DataTableElement<Item>): HTMLElement[] =>
  Array.from(element.shadowRoot?.querySelectorAll<HTMLElement>('tbody.virtualized-tbody tr.virtualized-tr') ?? []);

const getDataRows = (element: DataTableElement<Item>): HTMLElement[] => getRows(element).filter(row => !row.matches('[part~="detail-tr"]'));

const getRowByName = (element: DataTableElement<Item>, name: string): HTMLElement | undefined =>
  getDataRows(element).find(row => row.textContent?.includes(name));

const getDetailRows = (element: DataTableElement<Item>): HTMLElement[] => getRows(element).filter(row => row.matches('[part~="detail-tr"]'));

const getTop = (row: HTMLElement): number => Number(/translateY\(([\d.]+)px\)/.exec(row.style.transform)?.[1]);

const getTotalHeight = (element: DataTableElement<Item>): number =>
  parseFloat((element.shadowRoot?.querySelector('tbody.virtualized-tbody') as HTMLElement).style.height);

const createDetail = (row: Item): HTMLElement => {
  const detail = document.createElement('div');
  detail.className = 'detail';
  detail.style.height = `${DETAIL_HEIGHT}px`;
  detail.textContent = `Detail ${row.id}`;
  return detail;
};

const expand = async (element: DataTableElement<Item>, id: string): Promise<void> => {
  element.getRow(id)?.toggleExpanded(true);
  await frames(element);
};

describe('Variable row height', () => {
  describe('when it is off', () => {
    it('should give every row the fixed height of a row', async () => {
      const element = await createFixture({ variableRowHeight: false });

      const rows = getRows(element);
      expect(rows.length).toBeGreaterThan(0);
      rows.forEach(row => expect(row.style.height).toBe(`${ROW_HEIGHT}px`));
    });

    it('should not render the detail rows of expanded rows', async () => {
      const element = await createFixture({ variableRowHeight: false, getRowDetail: createDetail });

      await expand(element, '1');

      expect(getDetailRows(element)).toHaveLength(0);
    });

    it('should keep the rows the same height when their content is taller', async () => {
      const element = await createFixture({ variableRowHeight: false });

      expect(getTop(getRowByName(element, 'Item 2') as HTMLElement)).toBe(2 * ROW_HEIGHT);
    });
  });

  describe('row heights', () => {
    it('should render short rows at the height of a normal row', async () => {
      const element = await createFixture();

      expect(getRowByName(element, 'Item 0')?.offsetHeight).toBe(ROW_HEIGHT);
    });

    it('should render short rows at the height of a dense row when dense', async () => {
      const element = await createFixture({ dense: true, items: createItems([4, 4, 4]) });

      expect(getRowByName(element, 'Item 0')?.offsetHeight).toBe(DENSE_ROW_HEIGHT);
    });

    it('should size a row to its content when it is taller than a normal row', async () => {
      const element = await createFixture();

      expect(getRowByName(element, 'Item 1')?.offsetHeight).toBeGreaterThan(120);
    });

    it('should place a row below the tall row before it', async () => {
      const element = await createFixture();

      const tall = getRowByName(element, 'Item 1') as HTMLElement;
      const next = getRowByName(element, 'Item 2') as HTMLElement;

      expect(Math.abs(getTop(next) - (getTop(tall) + tall.offsetHeight))).toBeLessThanOrEqual(TOLERANCE);
    });

    it('should make the body as tall as the rows it measured', async () => {
      const element = await createFixture({ items: createItems([20, 120, 20]) });

      const rows = getDataRows(element);
      const expected = rows.reduce((total, row) => total + row.offsetHeight, 0);

      expect(Math.abs(getTotalHeight(element) - expected)).toBeLessThanOrEqual(TOLERANCE * rows.length);
    });

    it('should move the rows below a row when its content grows', async () => {
      const element = await createFixture();
      const before = getTop(getRowByName(element, 'Item 2') as HTMLElement);

      const content = getRowByName(element, 'Item 0')?.querySelector<HTMLElement>('.content') as HTMLElement;
      content.style.height = '200px';
      await frames(element);

      expect(getTop(getRowByName(element, 'Item 2') as HTMLElement)).toBeGreaterThan(before + 100);
    });

    it('should move the rows below a row when its content shrinks', async () => {
      const element = await createFixture();
      const before = getTop(getRowByName(element, 'Item 2') as HTMLElement);

      const content = getRowByName(element, 'Item 1')?.querySelector<HTMLElement>('.content') as HTMLElement;
      content.style.height = '20px';
      await frames(element);

      expect(getTop(getRowByName(element, 'Item 2') as HTMLElement)).toBeLessThan(before - 50);
    });

    it('should measure the rows again when a column is resized', async () => {
      const element = await createFixture({ columns: WRAPPING_COLUMNS, items: createItems([0, 0, 0]) });
      const table = element.getColumn('name')?.table;
      table?.setColumnSizing({ name: 900 });
      await frames(element);
      const wide = getDataRows(element)[0].offsetHeight;

      table?.setColumnSizing({ name: 160 });
      await frames(element);

      expect(getDataRows(element)[0].offsetHeight).toBeGreaterThan(wide);
    });

    it('should keep each size with its row when the rows are sorted', async () => {
      const items = createItems([20, 150, 20, 90, 20, 20]);
      const element = await createFixture({ items, sortable: true });

      element.setSorting([{ id: 'id', desc: true }]);
      await frames(element);

      const rows = getDataRows(element);
      expect(rows.map(row => row.textContent?.match(/Item \d/)?.[0])).toEqual(['Item 5', 'Item 4', 'Item 3', 'Item 2', 'Item 1', 'Item 0']);
      rows.slice(1).forEach((row, index) => {
        const previous = rows[index];
        expect(Math.abs(getTop(row) - (getTop(previous) + previous.offsetHeight))).toBeLessThanOrEqual(TOLERANCE);
      });
      expect(getRowByName(element, 'Item 1')?.offsetHeight).toBeGreaterThan(150);
    });

    it('should go back to fixed heights when it is turned off', async () => {
      const element = await createFixture();

      element.variableRowHeight = false;
      await frames(element);

      expect(getTop(getRowByName(element, 'Item 2') as HTMLElement)).toBe(2 * ROW_HEIGHT);
      getRows(element).forEach(row => expect(row.style.height).toBe(`${ROW_HEIGHT}px`));
    });

    it('should render only the rows in view', async () => {
      const element = await createFixture({ items: createItems(Array.from({ length: 500 }, () => 20)) });

      expect(getRows(element).length).toBeLessThan(40);
    });
  });

  describe('detail rows', () => {
    it('should render the detail of an expanded row when it is on', async () => {
      const element = await createFixture({ getRowDetail: createDetail });

      await expand(element, '0');

      expect(getDetailRows(element)).toHaveLength(1);
      expect(getDetailRows(element)[0].querySelector('.detail')?.textContent).toBe('Detail 0');
    });

    it('should place the detail row directly below its row', async () => {
      const element = await createFixture({ getRowDetail: createDetail });

      await expand(element, '0');

      const row = getRowByName(element, 'Item 0') as HTMLElement;
      const detail = getDetailRows(element)[0];
      expect(Math.abs(getTop(detail) - (getTop(row) + row.offsetHeight))).toBeLessThanOrEqual(TOLERANCE);
    });

    it('should fill the width of the table with the detail', async () => {
      const element = await createFixture({ getRowDetail: createDetail });

      await expand(element, '0');

      const container = element.shadowRoot?.querySelector('.table-container') as HTMLElement;
      const detail = getDetailRows(element)[0].querySelector('.expanded-content') as HTMLElement;
      expect(detail.offsetWidth).toBeGreaterThan(container.clientWidth * 0.8);
    });

    it('should move the rows below it down by the height of the detail', async () => {
      const element = await createFixture({ getRowDetail: createDetail });
      const before = getTop(getRowByName(element, 'Item 1') as HTMLElement);

      await expand(element, '0');

      expect(Math.abs(getTop(getRowByName(element, 'Item 1') as HTMLElement) - (before + DETAIL_HEIGHT))).toBeLessThanOrEqual(TOLERANCE * 2);
    });

    it('should move the rows back up when the row collapses', async () => {
      const element = await createFixture({ getRowDetail: createDetail });
      const before = getTop(getRowByName(element, 'Item 1') as HTMLElement);
      await expand(element, '0');

      element.getRow('0')?.toggleExpanded(false);
      await frames(element);

      expect(getDetailRows(element)).toHaveLength(0);
      expect(getTop(getRowByName(element, 'Item 1') as HTMLElement)).toBe(before);
    });

    it('should move the rows below it when the detail changes height after it renders', async () => {
      const element = await createFixture({ getRowDetail: createDetail });
      await expand(element, '0');
      const before = getTop(getRowByName(element, 'Item 1') as HTMLElement);

      (getDetailRows(element)[0].querySelector('.detail') as HTMLElement).style.height = `${DETAIL_HEIGHT + 60}px`;
      await frames(element);

      expect(getTop(getRowByName(element, 'Item 1') as HTMLElement)).toBeGreaterThanOrEqual(before + 60 - TOLERANCE);
    });

    it('should render the details of several expanded rows', async () => {
      const element = await createFixture({ getRowDetail: createDetail });

      await expand(element, '0');
      await expand(element, '2');

      expect(getDetailRows(element).map(row => row.textContent?.trim())).toEqual(['Detail 0', 'Detail 2']);
    });

    it('should number the rows by their position, not counting the details', async () => {
      const element = await createFixture({ getRowDetail: createDetail });
      const indexOf = (name: string): string | null => getRowByName(element, name)?.getAttribute('aria-rowindex') ?? null;
      const before = indexOf('Item 2');

      await expand(element, '0');
      await expand(element, '1');

      expect(indexOf('Item 2')).toBe(before);
      expect(getDetailRows(element)[0].hasAttribute('aria-rowindex')).toBe(false);
    });

    it('should not toggle the row when its detail is clicked', async () => {
      const element = await createFixture({ getRowDetail: createDetail });
      element.allowRowClick = true;
      element.rowSelection = 'single';
      await expand(element, '0');

      (getDetailRows(element)[0].querySelector('.detail') as HTMLElement).click();
      await frames(element, 2);

      expect(getRowByName(element, 'Item 0')?.classList.contains('selected')).toBe(false);
    });
  });

  describe('sub rows and groups', () => {
    it('should render the sub rows of an expanded row as measured rows', async () => {
      const parent: Item = { id: 0, name: 'Parent', height: 20, children: [{ id: 10, name: 'Child', height: 100 }] };
      const element = await createFixture({
        items: [parent, ...createItems([20, 20]).map(item => ({ ...item, id: item.id + 1 }))],
        getSubRows: row => row.children
      });

      await expand(element, '0');

      const child = getRowByName(element, 'Child') as HTMLElement;
      expect(child.offsetHeight).toBeGreaterThan(100);
      const parentRow = getRowByName(element, 'Parent') as HTMLElement;
      expect(Math.abs(getTop(child) - (getTop(parentRow) + parentRow.offsetHeight))).toBeLessThanOrEqual(TOLERANCE);
    });

    it('should render group rows and measure the rows of an expanded group', async () => {
      const items = [
        { id: 0, name: 'Item 0', kind: 'Alpha', height: 20 },
        { id: 1, name: 'Item 1', kind: 'Alpha', height: 130 },
        { id: 2, name: 'Item 2', kind: 'Beta', height: 20 }
      ];
      const element = await createFixture({ items, grouping: ['kind'] });

      expect(element.shadowRoot?.querySelectorAll('tr.group-row')).toHaveLength(2);

      element.getRowModel()?.rows[0].toggleExpanded(true);
      await frames(element);

      const tall = getRows(element).find(row => row.querySelector('.content[style*="130px"]'));
      expect(tall?.offsetHeight).toBeGreaterThan(130);
    });
  });

  describe('keyboard navigation', () => {
    it('should scroll to a row that has not been rendered when cell selection moves to it', async () => {
      const items = createItems(Array.from({ length: 200 }, (_, index) => (index % 7 === 0 ? 90 : 20)));
      const element = await createFixture({ items, cellSelection: true, getRowDetail: createDetail });
      Array.from({ length: 30 }, (_, index) => element.getRow(String(index))?.toggleExpanded(true));
      await frames(element);
      const firstCell = element.shadowRoot?.querySelector<HTMLElement>('tbody tr td[data-row-id="0"][data-column-id="id"]') as HTMLElement;
      firstCell.focus();
      element.selectCellRange({ anchorRowId: '120', anchorColumnId: 'id', focusRowId: '120', focusColumnId: 'id' });
      await frames(element, 2);

      firstCell.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, composed: true }));
      await frames(element, 8);

      const active = element.shadowRoot?.activeElement as HTMLElement | null;
      expect(active?.getAttribute('data-row-id')).toBe('119');
    });
  });

  describe('row pinning', () => {
    it('should render a pinned row outside the measured rows', async () => {
      const element = await createFixture();

      element.pinRow('1', 'top');
      await frames(element);

      expect(getRowByName(element, 'Item 1')).toBeUndefined();
      expect(element.shadowRoot?.querySelector('tbody.pinned-top-tbody')?.textContent).toContain('Item 1');
    });

    it('should measure the rows again when a pinned row is unpinned', async () => {
      const element = await createFixture();
      element.pinRow('1', 'top');
      await frames(element);

      element.unpinRow('1');
      await frames(element);

      expect(getRowByName(element, 'Item 1')).toBeDefined();
      expect(element.shadowRoot?.querySelector('tbody.pinned-top-tbody')).toBeNull();
    });
  });
});
