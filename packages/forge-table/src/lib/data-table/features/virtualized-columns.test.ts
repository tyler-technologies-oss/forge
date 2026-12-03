import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-lit';
import '../data-table.js';
import type { ColumnDef, DataTableElement } from '../data-table.js';

interface Item {
  id: number;
  [key: string]: unknown;
}

const COLUMN_COUNT = 40;
const COLUMN_WIDTH = 200;
const CONTAINER_WIDTH = 600;
const CONTAINER_HEIGHT = 300;
const ROW_COUNT = 8;
const MAX_RENDERED_COLUMNS = 10;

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

const createItems = (count = ROW_COUNT): Item[] =>
  Array.from({ length: count }, (_, id) => ({
    id,
    ...Object.fromEntries(Array.from({ length: COLUMN_COUNT }, (__, index) => [`c${index}`, `r${id}c${index}`]))
  }));

const createColumns = (overrides: Record<string, Partial<ColumnDef<Item>>> = {}): ColumnDef<Item>[] =>
  Array.from({ length: COLUMN_COUNT }, (_, index) => ({
    id: `c${index}`,
    header: `Column ${index}`,
    property: `c${index}`,
    width: COLUMN_WIDTH,
    ...overrides[`c${index}`]
  }));

interface FixtureOptions {
  columns?: ColumnDef<Item>[];
  virtualized?: boolean;
  virtualizedColumns?: boolean;
  cellSelection?: boolean;
  rowSelection?: 'off' | 'single' | 'multiple';
  items?: Item[];
  showFooter?: boolean;
}

const createFixture = async ({
  columns = createColumns(),
  virtualized = false,
  virtualizedColumns = true,
  cellSelection = false,
  rowSelection = 'off',
  items = createItems()
}: FixtureOptions = {}): Promise<DataTableElement<Item>> => {
  const screen = render(html`
    <div>
      <forge-data-table
        .data=${items}
        .columns=${columns}
        .virtualized=${virtualized}
        .virtualizedColumns=${virtualizedColumns}
        .cellSelection=${cellSelection}
        .rowSelection=${rowSelection}
        .getRowId=${(item: Item) => String(item.id)}></forge-data-table>
    </div>
  `);
  const element = screen.container.querySelector('forge-data-table') as DataTableElement<Item>;
  await settle(element);
  const container = element.shadowRoot?.querySelector('.table-container') as HTMLElement;
  container.style.width = `${CONTAINER_WIDTH}px`;
  container.style.height = `${CONTAINER_HEIGHT}px`;
  await frames(element);
  return element;
};

const getContainer = (element: DataTableElement<Item>): HTMLElement => element.shadowRoot?.querySelector('.table-container') as HTMLElement;

const scrollTo = async (element: DataTableElement<Item>, left: number): Promise<void> => {
  getContainer(element).scrollLeft = left;
  await frames(element);
};

const getColumnIds = (cells: Iterable<Element>): string[] =>
  Array.from(cells)
    .filter(cell => !cell.classList.contains('column-spacer'))
    .map(cell => (cell as HTMLElement).dataset.columnKey ?? (cell as HTMLElement).dataset.columnId ?? '');

const getHeaderColumnIds = (element: DataTableElement<Item>): string[] => getColumnIds(element.shadowRoot?.querySelectorAll('thead tr:last-child > th') ?? []);

const getBodyColumnIds = (element: DataTableElement<Item>, rowIndex = 0): string[] =>
  getColumnIds(element.shadowRoot?.querySelectorAll('tbody tr')[rowIndex]?.querySelectorAll(':scope > td, :scope > th') ?? []);

const getSpacers = (row: Element): HTMLElement[] => Array.from(row.querySelectorAll<HTMLElement>(':scope > .column-spacer'));

describe('Virtualized columns', () => {
  describe('when it is off', () => {
    it('should render every column', async () => {
      const element = await createFixture({ virtualizedColumns: false });

      expect(getBodyColumnIds(element)).toHaveLength(COLUMN_COUNT);
      expect(element.shadowRoot?.querySelector('.column-spacer')).toBeNull();
      expect(element.shadowRoot?.querySelector('table')?.hasAttribute('aria-colcount')).toBe(false);
    });
  });

  describe('when it is on', () => {
    it('should render only the columns in view and a few more', async () => {
      const element = await createFixture();

      const rendered = getBodyColumnIds(element);
      expect(rendered.length).toBeGreaterThan(0);
      expect(rendered.length).toBeLessThanOrEqual(MAX_RENDERED_COLUMNS);
      expect(rendered[0]).toBe('c0');
      expect(getHeaderColumnIds(element)).toEqual(rendered);
    });

    it('should give every column its size', async () => {
      const element = await createFixture();

      const cell = element.shadowRoot?.querySelector('tbody td') as HTMLElement;
      expect(cell.getBoundingClientRect().width).toBe(COLUMN_WIDTH);
      expect(element.shadowRoot?.querySelectorAll('colgroup > col')).toHaveLength(COLUMN_COUNT);
    });

    it('should keep the row as wide as the whole table with a spacer for the columns it does not render', async () => {
      const element = await createFixture();

      const row = element.shadowRoot?.querySelector('tbody tr') as HTMLElement;
      const spacers = getSpacers(row);
      expect(spacers).toHaveLength(1);
      expect(spacers[0].getBoundingClientRect().width).toBe((COLUMN_COUNT - getBodyColumnIds(element).length) * COLUMN_WIDTH);
      expect(row.getBoundingClientRect().width).toBe(COLUMN_COUNT * COLUMN_WIDTH);
    });

    it('should set aria-colcount and aria-colindex from the position among all the columns', async () => {
      const element = await createFixture();

      expect(element.shadowRoot?.querySelector('table')?.getAttribute('aria-colcount')).toBe(String(COLUMN_COUNT));
      await scrollTo(element, COLUMN_WIDTH * 20);
      const cell = element.shadowRoot?.querySelector<HTMLElement>('tbody td[data-column-key="c20"]');
      expect(cell?.getAttribute('aria-colindex')).toBe('21');
      expect(element.shadowRoot?.querySelector('thead th[data-column-id="c20"]')?.getAttribute('aria-colindex')).toBe('21');
    });

    it('should render the columns that scroll into view and remove the ones that scrolled out', async () => {
      const element = await createFixture();

      await scrollTo(element, COLUMN_WIDTH * 20);

      const rendered = getBodyColumnIds(element);
      expect(rendered).toContain('c20');
      expect(rendered).not.toContain('c0');
      expect(rendered.length).toBeLessThanOrEqual(MAX_RENDERED_COLUMNS);
      expect(getHeaderColumnIds(element)).toEqual(rendered);
      expect(element.shadowRoot?.querySelector('tbody td[data-column-key="c20"]')?.textContent?.trim()).toBe('r0c20');
    });

    it('should render the last column at the end of the table', async () => {
      const element = await createFixture();

      await scrollTo(element, COLUMN_WIDTH * COLUMN_COUNT);

      const rendered = getBodyColumnIds(element);
      expect(rendered.at(-1)).toBe(`c${COLUMN_COUNT - 1}`);
      const row = element.shadowRoot?.querySelector('tbody tr') as HTMLElement;
      expect(row.getBoundingClientRect().width).toBe(COLUMN_COUNT * COLUMN_WIDTH);
    });

    it('should keep the element of a cell while it stays in the window', async () => {
      const element = await createFixture();
      const cell = element.shadowRoot?.querySelector('tbody td[data-column-key="c2"]');

      await scrollTo(element, COLUMN_WIDTH);

      expect(element.shadowRoot?.querySelector('tbody td[data-column-key="c2"]')).toBe(cell);
    });

    it('should always render the columns pinned to either side', async () => {
      const element = await createFixture({ columns: createColumns({ c0: { pin: 'start' }, c1: { pin: 'end' } }) });

      await scrollTo(element, COLUMN_WIDTH * 20);

      const rendered = getBodyColumnIds(element);
      expect(rendered).toContain('c0');
      expect(rendered).toContain('c1');
      expect(rendered).toContain('c20');
      expect(rendered).not.toContain('c5');
    });

    it('should always render the row selection column', async () => {
      const element = await createFixture({ rowSelection: 'multiple' });

      await scrollTo(element, COLUMN_WIDTH * 20);

      expect(element.shadowRoot?.querySelector('tbody tr td.select-column')).not.toBeNull();
      expect(element.shadowRoot?.querySelector('thead th.select-column')).not.toBeNull();
      expect(getBodyColumnIds(element)).toContain('c20');
    });

    it('should clip a column group header to the columns in view', async () => {
      const groupedColumns: ColumnDef<Item>[] = [
        { id: 'group-a', header: 'Group A', columns: createColumns().slice(0, 20) },
        { id: 'group-b', header: 'Group B', columns: createColumns().slice(20) }
      ];
      const element = await createFixture({ columns: groupedColumns });

      const groupHeaders = Array.from(element.shadowRoot?.querySelectorAll<HTMLElement>('thead tr:first-child > th') ?? []);
      expect(groupHeaders).toHaveLength(1);
      expect(groupHeaders[0].textContent).toContain('Group A');
      expect(Number(groupHeaders[0].getAttribute('colspan'))).toBe(getBodyColumnIds(element).length);

      await scrollTo(element, COLUMN_WIDTH * 20 - CONTAINER_WIDTH / 2);

      const groupNames = Array.from(element.shadowRoot?.querySelectorAll<HTMLElement>('thead tr:first-child > th') ?? []).map(header =>
        header.textContent?.trim()
      );
      expect(groupNames.some(name => name?.includes('Group A'))).toBe(true);
      expect(groupNames.some(name => name?.includes('Group B'))).toBe(true);
    });

    it('should render the columns in view of a virtualized table, where rows are flex rows', async () => {
      const element = await createFixture({ virtualized: true });

      const row = element.shadowRoot?.querySelector('tbody.virtualized-tbody tr') as HTMLElement;
      expect(getSpacers(row)).toHaveLength(1);
      expect(row.getBoundingClientRect().width).toBe(COLUMN_COUNT * COLUMN_WIDTH);

      await scrollTo(element, COLUMN_WIDTH * 20);

      const rendered = getBodyColumnIds(element);
      expect(rendered).toContain('c20');
      expect(rendered).not.toContain('c0');
      const scrolledRow = element.shadowRoot?.querySelector('tbody.virtualized-tbody tr') as HTMLElement;
      expect(scrolledRow.getBoundingClientRect().width).toBe(COLUMN_COUNT * COLUMN_WIDTH);
      const cell = scrolledRow.querySelector<HTMLElement>('td[data-column-key="c20"]') as HTMLElement;
      expect(cell.getBoundingClientRect().left - scrolledRow.getBoundingClientRect().left).toBe(COLUMN_WIDTH * 20);
    });

    it('should render the columns again after it is turned off and on', async () => {
      const element = await createFixture();

      element.virtualizedColumns = false;
      await frames(element);
      expect(getBodyColumnIds(element)).toHaveLength(COLUMN_COUNT);

      element.virtualizedColumns = true;
      await frames(element);
      expect(getBodyColumnIds(element).length).toBeLessThanOrEqual(MAX_RENDERED_COLUMNS);
    });

    it('should lay out the columns again when one is resized', async () => {
      const element = await createFixture({ columns: createColumns({ c1: { resizable: true } }) });

      element.getColumn('c1')?.table.setColumnSizing({ c1: 400 });
      await frames(element);

      const row = element.shadowRoot?.querySelector('tbody tr') as HTMLElement;
      expect(row.getBoundingClientRect().width).toBe(COLUMN_COUNT * COLUMN_WIDTH + 200);
    });
  });

  describe('footer and column order', () => {
    it('should render the footer cells of the columns in view with spacers for the others', async () => {
      const columns = createColumns().map(column => ({ ...column, footer: `Footer ${column.id}` }));
      const element = await createFixture({ columns });

      const footerRow = element.shadowRoot?.querySelector('tfoot tr') as HTMLElement;
      expect(getSpacers(footerRow)).toHaveLength(1);
      expect(footerRow.querySelectorAll(':scope > th').length).toBe(getBodyColumnIds(element).length);
      expect(footerRow.getBoundingClientRect().width).toBe(COLUMN_COUNT * COLUMN_WIDTH);
    });

    it('should render the columns in view in the new order when the column order changes', async () => {
      const element = await createFixture();

      element.setColumnOrder(['c1', 'c0']);
      await frames(element);

      expect(getBodyColumnIds(element).slice(0, 2)).toEqual(['c1', 'c0']);
      expect(getHeaderColumnIds(element).slice(0, 2)).toEqual(['c1', 'c0']);
    });
  });

  describe('cell selection', () => {
    const press = async (element: DataTableElement<Item>, key: string): Promise<void> => {
      const target = element.shadowRoot?.activeElement as HTMLElement;
      target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true }));
      await frames(element, 2);
    };

    it('should move the focus to a cell in a column that was not rendered', async () => {
      const element = await createFixture({ cellSelection: true });
      (element.shadowRoot?.querySelector('tbody td[data-column-id="c0"]') as HTMLElement).focus();
      await frames(element, 2);

      const steps = 14;
      for (let i = 0; i < steps; i++) {
        await press(element, 'ArrowRight');
      }

      const focused = element.shadowRoot?.activeElement as HTMLElement;
      expect(focused.dataset.columnId).toBe(`c${steps}`);
      expect(getBodyColumnIds(element)).toContain(`c${steps}`);
    });

    it('should keep the cell with focus rendered when it is scrolled out of view', async () => {
      const element = await createFixture({ cellSelection: true });
      const cell = element.shadowRoot?.querySelector('tbody td[data-column-id="c0"]') as HTMLElement;
      cell.focus();
      await frames(element, 2);

      await scrollTo(element, COLUMN_WIDTH * 25);

      expect(getBodyColumnIds(element)).toContain('c0');
    });

    it('should keep the column of the tab stop rendered so the grid can be tabbed into', async () => {
      const element = await createFixture({ cellSelection: true });

      await scrollTo(element, COLUMN_WIDTH * 25);

      expect(element.shadowRoot?.querySelector('tbody td[tabindex="0"]')).not.toBeNull();
    });

    it('should select a range across columns that are not rendered', async () => {
      const element = await createFixture({ cellSelection: true });

      element.selectCellRange({ anchorRowId: '0', anchorColumnId: 'c0', focusRowId: '1', focusColumnId: 'c30' });
      await frames(element);

      const data = element.getSelectedCellRangesData();
      expect(data[0]).toHaveLength(2);
      expect(data[0][0]).toHaveLength(31);
    });
  });

  describe('slotted cells', () => {
    const slotted = (): Record<string, Partial<ColumnDef<Item>>> =>
      Object.fromEntries(Array.from({ length: COLUMN_COUNT }, (_, index) => [`c${index}`, { useTemplateSlot: true, template: () => `slotted` }]));

    it('should keep the light DOM cells of the columns that scrolled out of view out of the host', async () => {
      const element = await createFixture({ columns: createColumns(slotted()) });
      const renderedCells = (): number => element.shadowRoot?.querySelectorAll('tbody td[data-column-key]').length ?? 0;

      expect(element.querySelectorAll(':scope > [data-custom-cell]')).toHaveLength(renderedCells());

      await scrollTo(element, COLUMN_WIDTH * 20);
      await scrollTo(element, COLUMN_WIDTH * 30);

      expect(element.querySelectorAll(':scope > [data-custom-cell]')).toHaveLength(renderedCells());
    });

    it('should render the slotted content of a column that scrolls back into view', async () => {
      const element = await createFixture({ columns: createColumns(slotted()) });

      await scrollTo(element, COLUMN_WIDTH * 20);
      await scrollTo(element, 0);

      const cell = element.shadowRoot?.querySelector('tbody td[data-column-key="c0"]');
      const slot = cell?.querySelector('slot') as HTMLSlotElement;
      expect(slot.assignedNodes()[0]?.textContent).toBe('slotted');
    });
  });

  describe('features that read every column', () => {
    it('should list every column through the public API', async () => {
      const element = await createFixture();

      expect(element.getVisibleLeafColumns()).toHaveLength(COLUMN_COUNT);
    });
  });
});
