import type { IPaginatorComponent } from '@tylertech/forge';
import { html } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-lit';
import '../data-table.js';
import type { ColumnDef, DataTableElement, RowPinningState } from '../data-table.js';

import '@tylertech/forge/paginator';

interface Person {
  id: number;
  name: string;
  dept: string;
}

const PEOPLE: Person[] = [
  { id: 1, name: 'Alice', dept: 'Eng' },
  { id: 2, name: 'Bob', dept: 'Ops' },
  { id: 3, name: 'Charlie', dept: 'Eng' },
  { id: 4, name: 'Dana', dept: 'Ops' },
  { id: 5, name: 'Eve', dept: 'Eng' },
  { id: 6, name: 'Frank', dept: 'Ops' },
  { id: 7, name: 'Grace', dept: 'Eng' },
  { id: 8, name: 'Heidi', dept: 'Ops' }
];

const COLUMNS: ColumnDef<Person>[] = [
  { id: 'name', header: 'Name', property: 'name' },
  { id: 'dept', header: 'Dept', property: 'dept' }
];

const ROW_HEIGHT = 48;

const settle = async (element: DataTableElement<Person>): Promise<void> => {
  await element.updateComplete;
  await new Promise(resolve => requestAnimationFrame(resolve));
  await element.updateComplete;
};

interface FixtureOptions {
  rows?: Person[];
  columns?: ColumnDef<Person>[];
  props?: Partial<DataTableElement<Person>>;
  paginatorPageSize?: number;
  containerHeight?: number;
}

const createFixture = async ({ rows = PEOPLE, columns = COLUMNS, props = {}, paginatorPageSize, containerHeight }: FixtureOptions = {}): Promise<
  DataTableElement<Person>
> => {
  const screen = render(html`
    <forge-data-table .data=${rows} .columns=${columns} .getRowId=${(person: Person) => String(person.id)}>
      ${paginatorPageSize ? html`<forge-paginator slot="paginator" page-size=${paginatorPageSize}></forge-paginator>` : null}
    </forge-data-table>
  `);
  const element = screen.container.querySelector('forge-data-table') as DataTableElement<Person>;
  Object.assign(element, props);
  await element.updateComplete;
  if (containerHeight) {
    const container = element.shadowRoot?.querySelector('.table-container') as HTMLElement;
    container.style.height = `${containerHeight}px`;
    container.style.overflow = 'auto';
  }
  await settle(element);
  return element;
};

const getNames = (element: DataTableElement<Person>, selector: string): string[] =>
  Array.from(element.shadowRoot?.querySelectorAll(selector) ?? [], row => row.querySelector('td, th')?.textContent?.trim() ?? '');

const getTopNames = (element: DataTableElement<Person>): string[] => getNames(element, 'tbody.pinned-top-tbody tr');
const getBottomNames = (element: DataTableElement<Person>): string[] => getNames(element, 'tbody.pinned-bottom-tbody tr');
const getCenterNames = (element: DataTableElement<Person>): string[] => getNames(element, 'tbody.standard-tbody tr');

const getContainer = (element: DataTableElement<Person>): HTMLElement => element.shadowRoot?.querySelector('.table-container') as HTMLElement;

const pin = async (element: DataTableElement<Person>, rowId: string, position: 'top' | 'bottom'): Promise<void> => {
  element.pinRow(rowId, position);
  await settle(element);
};

const scrollTo = async (element: DataTableElement<Person>, top: number): Promise<void> => {
  getContainer(element).scrollTop = top;
  await settle(element);
};

describe('Row pinning', () => {
  describe('rendering', () => {
    it('should show a row pinned to the top before the other rows', async () => {
      const element = await createFixture();

      await pin(element, '3', 'top');

      expect(getTopNames(element)).toEqual(['Charlie']);
      expect(getCenterNames(element)).toEqual(['Alice', 'Bob', 'Dana', 'Eve', 'Frank', 'Grace', 'Heidi']);
    });

    it('should show a row pinned to the bottom after the other rows', async () => {
      const element = await createFixture();

      await pin(element, '2', 'bottom');

      expect(getBottomNames(element)).toEqual(['Bob']);
      expect(getCenterNames(element)).not.toContain('Bob');
    });

    it('should place the pinned regions around the rows in the DOM', async () => {
      const element = await createFixture();
      await pin(element, '1', 'top');
      await pin(element, '8', 'bottom');

      const bodies = Array.from(element.shadowRoot?.querySelectorAll('tbody') ?? [], body => body.className.split(' ')[0]);

      expect(bodies).toEqual(['pinned-tbody', 'standard-tbody', 'pinned-tbody']);
      expect(element.shadowRoot?.querySelector('tbody.pinned-tbody:first-of-type')?.classList.contains('pinned-top-tbody')).toBe(true);
    });

    it('should keep the rows of a region in the order they were pinned', async () => {
      const element = await createFixture();

      await pin(element, '5', 'top');
      await pin(element, '2', 'top');
      await pin(element, '7', 'top');

      expect(getTopNames(element)).toEqual(['Eve', 'Bob', 'Grace']);
    });

    it('should move a pinned row to the other region when it is pinned there', async () => {
      const element = await createFixture();
      await pin(element, '4', 'top');

      await pin(element, '4', 'bottom');

      expect(getTopNames(element)).toEqual([]);
      expect(getBottomNames(element)).toEqual(['Dana']);
    });

    it('should return a row to its place among the others when it is unpinned', async () => {
      const element = await createFixture();
      await pin(element, '3', 'top');

      element.unpinRow('3');
      await settle(element);

      expect(getTopNames(element)).toEqual([]);
      expect(getCenterNames(element)).toEqual(['Alice', 'Bob', 'Charlie', 'Dana', 'Eve', 'Frank', 'Grace', 'Heidi']);
      expect(element.shadowRoot?.querySelectorAll('tbody.pinned-tbody')).toHaveLength(0);
    });

    it('should show the cells of the visible columns in a pinned row', async () => {
      const element = await createFixture();

      await pin(element, '3', 'top');

      const cells = Array.from(element.shadowRoot?.querySelectorAll('tbody.pinned-top-tbody tr td') ?? [], cell => cell.textContent?.trim());
      expect(cells).toEqual(['Charlie', 'Eng']);
    });

    it('should show the pinned rows when every row is pinned', async () => {
      const element = await createFixture();

      element.setRowPinning({ top: PEOPLE.map(({ id }) => String(id)), bottom: [] });
      await settle(element);

      expect(getTopNames(element)).toHaveLength(PEOPLE.length);
      expect(element.shadowRoot?.querySelector('.empty-state')).toBeNull();
    });

    it('should apply the order of a state that is set', async () => {
      const element = await createFixture();

      element.setRowPinning({ top: ['6', '1'], bottom: ['3'] });
      await settle(element);

      expect(getTopNames(element)).toEqual(['Frank', 'Alice']);
      expect(getBottomNames(element)).toEqual(['Charlie']);
    });
  });

  describe('state and events', () => {
    const listen = (element: DataTableElement<Person>): ReturnType<typeof vi.fn<(evt: CustomEvent<RowPinningState>) => void>> => {
      const handler = vi.fn<(evt: CustomEvent<RowPinningState>) => void>();
      element.addEventListener('forge-data-table-row-pinning', handler as EventListener);
      return handler;
    };

    it('should expose the pinned row ids', async () => {
      const element = await createFixture();

      await pin(element, '3', 'top');
      await pin(element, '6', 'bottom');

      expect(element.rowPinning).toEqual({ top: ['3'], bottom: ['6'] });
    });

    it('should dispatch the state when a row is pinned', async () => {
      const element = await createFixture();
      const handler = listen(element);

      await pin(element, '3', 'top');

      expect(handler).toHaveBeenCalledTimes(1);
      expect(handler.mock.calls[0][0].detail).toEqual({ top: ['3'], bottom: [] });
    });

    it('should dispatch the state when a row is unpinned', async () => {
      const element = await createFixture();
      await pin(element, '3', 'top');
      const handler = listen(element);

      element.unpinRow('3');

      expect(handler).toHaveBeenCalledTimes(1);
      expect(handler.mock.calls[0][0].detail).toEqual({ top: [], bottom: [] });
    });

    it('should not dispatch when a row is pinned where it already is', async () => {
      const element = await createFixture();
      await pin(element, '3', 'top');
      const handler = listen(element);

      element.pinRow('3', 'top');

      expect(handler).not.toHaveBeenCalled();
    });

    it('should not dispatch when an unpinned row is unpinned', async () => {
      const element = await createFixture();
      const handler = listen(element);

      element.unpinRow('3');

      expect(handler).not.toHaveBeenCalled();
    });

    it('should not dispatch when the state that is set equals the current one', async () => {
      const element = await createFixture();
      element.setRowPinning({ top: ['1'], bottom: ['2'] });
      const handler = listen(element);

      element.setRowPinning({ top: ['1'], bottom: ['2'] });

      expect(handler).not.toHaveBeenCalled();
    });

    it('should pin a row that is in both lists of a state to the top only', async () => {
      const element = await createFixture();

      element.setRowPinning({ top: ['1', '1'], bottom: ['1', '2'] });

      expect(element.rowPinning).toEqual({ top: ['1'], bottom: ['2'] });
    });

    it('should not change the state it was given', async () => {
      const element = await createFixture();
      const state: RowPinningState = { top: ['1'], bottom: [] };

      element.setRowPinning(state);
      await pin(element, '2', 'top');

      expect(state).toEqual({ top: ['1'], bottom: [] });
    });
  });

  describe('which rows can be pinned', () => {
    it('should ignore an id that matches no row', async () => {
      const element = await createFixture();

      await pin(element, 'missing', 'top');

      expect(element.rowPinning).toEqual({ top: [], bottom: [] });
    });

    it('should not pin a row that getRowCanPin rejects', async () => {
      const element = await createFixture({ props: { getRowCanPin: person => person.dept === 'Eng' } });

      await pin(element, '2', 'top');
      await pin(element, '3', 'top');

      expect(getTopNames(element)).toEqual(['Charlie']);
    });

    it('should keep an id that setRowPinning is given for a row that is not loaded', async () => {
      const element = await createFixture({ rows: PEOPLE.slice(0, 3) });

      element.setRowPinning({ top: ['6'], bottom: [] });
      await settle(element);
      expect(getTopNames(element)).toEqual([]);

      element.data = PEOPLE;
      await settle(element);

      expect(getTopNames(element)).toEqual(['Frank']);
    });

    it('should not pin a group row', async () => {
      const element = await createFixture({ props: { grouping: ['dept'] } });
      const groupRowId = element.getRowModel()?.rows[0].id as string;

      await pin(element, groupRowId, 'top');

      expect(element.rowPinning).toEqual({ top: [], bottom: [] });
    });

    it('should not show a group row that setRowPinning is given', async () => {
      const element = await createFixture({ props: { grouping: ['dept'] } });
      const groupRowId = element.getRowModel()?.rows[0].id as string;

      element.setRowPinning({ top: [groupRowId], bottom: [] });
      await settle(element);

      expect(element.shadowRoot?.querySelectorAll('tbody.pinned-top-tbody tr')).toHaveLength(0);
    });
  });

  describe('sorting and filtering', () => {
    it('should keep the pinned rows in pin order when the table is sorted', async () => {
      const element = await createFixture({ props: { sortable: true } });
      await pin(element, '5', 'top');
      await pin(element, '2', 'top');

      element.setSorting([{ id: 'name', desc: true }]);
      await settle(element);

      expect(getTopNames(element)).toEqual(['Eve', 'Bob']);
      expect(getCenterNames(element)).toEqual(['Heidi', 'Grace', 'Frank', 'Dana', 'Charlie', 'Alice']);
    });

    it('should keep a pinned row that the filter leaves out by default', async () => {
      const element = await createFixture();
      await pin(element, '2', 'top');

      element.globalFilter('Eng');
      await settle(element);

      expect(getTopNames(element)).toEqual(['Bob']);
      expect(getCenterNames(element)).toEqual(['Alice', 'Charlie', 'Eve', 'Grace']);
    });

    it('should hide a pinned row that the filter leaves out when keepPinnedRows is false', async () => {
      const element = await createFixture({ props: { keepPinnedRows: false } });
      await pin(element, '2', 'top');

      element.globalFilter('Eng');
      await settle(element);

      expect(getTopNames(element)).toEqual([]);
    });

    it('should show a hidden pinned row again when keepPinnedRows is turned on', async () => {
      const element = await createFixture({ props: { keepPinnedRows: false } });
      await pin(element, '2', 'top');
      element.globalFilter('Eng');
      await settle(element);

      element.keepPinnedRows = true;
      await settle(element);

      expect(getTopNames(element)).toEqual(['Bob']);
    });

    it('should show the empty state next to the pinned rows when the filter leaves nothing else', async () => {
      const element = await createFixture();
      await pin(element, '2', 'top');

      element.globalFilter('no match');
      await settle(element);

      expect(getTopNames(element)).toEqual(['Bob']);
      expect(element.shadowRoot?.querySelector('tbody.empty-tbody')).not.toBeNull();
    });
  });

  describe('pagination', () => {
    it('should keep a pinned row of another page on every page by default', async () => {
      const element = await createFixture({ props: { paginate: true }, paginatorPageSize: 3 });

      await pin(element, '7', 'top');

      expect(getTopNames(element)).toEqual(['Grace']);
      expect(getCenterNames(element)).toEqual(['Alice', 'Bob', 'Charlie']);
    });

    it('should leave the pinned row out of the page it belongs to', async () => {
      const element = await createFixture({ props: { paginate: true }, paginatorPageSize: 3 });

      await pin(element, '2', 'top');

      expect(getTopNames(element)).toEqual(['Bob']);
      expect(getCenterNames(element)).toEqual(['Alice', 'Charlie']);
    });

    it('should show a pinned row of another page only while it is on the page when keepPinnedRows is false', async () => {
      const element = await createFixture({ props: { paginate: true, keepPinnedRows: false }, paginatorPageSize: 3 });

      await pin(element, '7', 'top');

      expect(getTopNames(element)).toEqual([]);

      (element.querySelector('forge-paginator') as IPaginatorComponent).goToLastPage();
      await settle(element);

      expect(getTopNames(element)).toEqual(['Grace']);
    });

    it('should number the rows of the table around the pinned rows', async () => {
      const element = await createFixture({ props: { paginate: true }, paginatorPageSize: 3 });
      await pin(element, '7', 'top');
      await pin(element, '8', 'bottom');

      const table = element.shadowRoot?.querySelector('table') as HTMLTableElement;
      const indexes = (selector: string): (string | null)[] =>
        Array.from(element.shadowRoot?.querySelectorAll(selector) ?? [], row => row.getAttribute('aria-rowindex'));

      expect(table.getAttribute('aria-rowcount')).toBe('11');
      expect(indexes('tbody.pinned-top-tbody tr')).toEqual(['2']);
      expect(indexes('tbody.standard-tbody tr')).toEqual(['3', '4', '5']);
      expect(indexes('tbody.pinned-bottom-tbody tr')).toEqual(['11']);
    });
  });

  describe('server mode', () => {
    it('should show a pinned row that is in the loaded rows', async () => {
      const element = await createFixture({ rows: PEOPLE.slice(0, 4), props: { manual: true, paginate: true, rowCount: 100 } });

      await pin(element, '3', 'top');

      expect(getTopNames(element)).toEqual(['Charlie']);
      expect(getCenterNames(element)).toEqual(['Alice', 'Bob', 'Dana']);
    });

    it('should keep the id of a pinned row that is not in the loaded rows and show it when it is loaded', async () => {
      const element = await createFixture({ rows: PEOPLE.slice(0, 4), props: { manual: true } });
      await pin(element, '3', 'top');

      element.data = PEOPLE.slice(4, 8);
      await settle(element);
      expect(element.rowPinning.top).toEqual(['3']);
      expect(getTopNames(element)).toEqual([]);

      element.data = PEOPLE.slice(0, 4);
      await settle(element);

      expect(getTopNames(element)).toEqual(['Charlie']);
    });
  });

  describe('row selection', () => {
    it('should select a pinned row with its checkbox', async () => {
      const element = await createFixture({ props: { rowSelection: 'multiple' } });
      await pin(element, '3', 'top');

      (element.shadowRoot?.querySelector('tbody.pinned-top-tbody forge-checkbox') as HTMLElement).click();
      await settle(element);

      expect(element.shadowRoot?.querySelector('tbody.pinned-top-tbody tr')?.classList.contains('selected')).toBe(true);
    });

    it('should keep a row selected when it is pinned', async () => {
      const element = await createFixture({ props: { rowSelection: 'multiple' } });
      element.getRow('3')?.toggleSelected(true);
      await settle(element);

      await pin(element, '3', 'top');

      expect(element.shadowRoot?.querySelector('tbody.pinned-top-tbody tr')?.classList.contains('selected')).toBe(true);
    });

    it('should dispatch the row click of a pinned row', async () => {
      const element = await createFixture({ props: { allowRowClick: true, rowSelection: 'multiple' } });
      await pin(element, '3', 'top');
      const handler = vi.fn();
      element.addEventListener('forge-data-table-row-click', handler);

      (element.shadowRoot?.querySelector('tbody.pinned-top-tbody tr td:last-child') as HTMLElement).click();
      await settle(element);

      expect(handler).toHaveBeenCalledTimes(1);
      expect((handler.mock.calls[0][0] as CustomEvent).detail.data).toEqual(PEOPLE[2]);
      expect(element.getRow('3')?.getIsSelected()).toBe(true);
    });
  });

  describe('cell selection', () => {
    it('should not make the cells of a pinned row selectable', async () => {
      const element = await createFixture({ props: { cellSelection: true } });
      await pin(element, '3', 'top');

      expect(element.shadowRoot?.querySelectorAll('tbody.pinned-top-tbody td[data-row-id]')).toHaveLength(0);
      expect(element.shadowRoot?.querySelectorAll('tbody.standard-tbody td[data-row-id]').length).toBeGreaterThan(0);
    });

    it('should keep a tab stop in the rows that are not pinned', async () => {
      const element = await createFixture({ props: { cellSelection: true } });

      await pin(element, '1', 'top');

      expect(element.shadowRoot?.querySelector('tbody.standard-tbody td[tabindex="0"]')).not.toBeNull();
    });
  });

  describe('export', () => {
    const exportCsvLines = async (element: DataTableElement<Person>): Promise<string[]> => {
      const createObjectURL = vi.spyOn(URL, 'createObjectURL').mockImplementation(() => 'blob:test');
      const revokeObjectURL = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
      const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
      try {
        element.exportToCsv();
        const blob = createObjectURL.mock.calls[0][0] as Blob;
        return (await blob.text()).replace(/^\uFEFF/, '').split('\r\n');
      } finally {
        createObjectURL.mockRestore();
        revokeObjectURL.mockRestore();
        click.mockRestore();
      }
    };

    it('should export the pinned rows first and last, and every row once', async () => {
      const element = await createFixture();
      await pin(element, '3', 'top');
      await pin(element, '1', 'bottom');

      const lines = await exportCsvLines(element);

      expect(lines.map(line => line.split(',')[0])).toEqual(['Name', 'Charlie', 'Bob', 'Dana', 'Eve', 'Frank', 'Grace', 'Heidi', 'Alice']);
    });
  });

  describe('memoized rows', () => {
    it('should render the rows after one is pinned and unpinned', async () => {
      const element = await createFixture({ props: { memoizeRows: true } });

      await pin(element, '2', 'top');
      expect(getCenterNames(element)).toEqual(['Alice', 'Charlie', 'Dana', 'Eve', 'Frank', 'Grace', 'Heidi']);

      element.unpinRow('2');
      await settle(element);
      expect(getCenterNames(element)).toEqual(PEOPLE.map(({ name }) => name));
    });
  });

  describe('sticky position', () => {
    const MANY_ROWS: Person[] = Array.from({ length: 30 }, (_, index) => ({ id: index + 1, name: `Person ${index + 1}`, dept: 'Eng' }));

    afterEach(() => {
      document.body.style.removeProperty('height');
    });

    it('should keep a row pinned to the top at the top of the container when the rows scroll', async () => {
      const element = await createFixture({ rows: MANY_ROWS, containerHeight: 240 });
      await pin(element, '5', 'top');

      await scrollTo(element, 6 * ROW_HEIGHT);

      const containerTop = getContainer(element).getBoundingClientRect().top;
      const rowTop = (element.shadowRoot?.querySelector('tbody.pinned-top-tbody tr') as HTMLElement).getBoundingClientRect().top;
      expect(Math.abs(rowTop - containerTop)).toBeLessThanOrEqual(1);
    });

    it('should keep a row pinned to the bottom at the bottom of the container when the rows scroll', async () => {
      const element = await createFixture({ rows: MANY_ROWS, containerHeight: 240 });
      await pin(element, '5', 'bottom');

      await scrollTo(element, 0);

      const containerBottom = getContainer(element).getBoundingClientRect().bottom;
      const rowBottom = (element.shadowRoot?.querySelector('tbody.pinned-bottom-tbody tr') as HTMLElement).getBoundingClientRect().bottom;
      expect(Math.abs(rowBottom - containerBottom)).toBeLessThanOrEqual(1);
    });

    it('should stick below a sticky header', async () => {
      const element = await createFixture({ rows: MANY_ROWS, containerHeight: 240, props: { stickyHeader: true } });
      await pin(element, '5', 'top');

      await scrollTo(element, 6 * ROW_HEIGHT);

      const header = element.shadowRoot?.querySelector('thead th') as HTMLElement;
      const rowTop = (element.shadowRoot?.querySelector('tbody.pinned-top-tbody tr') as HTMLElement).getBoundingClientRect().top;
      expect(Math.abs(rowTop - header.getBoundingClientRect().bottom)).toBeLessThanOrEqual(1);
    });

    it('should stick above a sticky footer', async () => {
      const columns: ColumnDef<Person>[] = [{ id: 'name', header: 'Name', property: 'name', footer: 'Footer' }, COLUMNS[1]];
      const element = await createFixture({ rows: MANY_ROWS, columns, containerHeight: 240, props: { stickyFooter: true } });
      await pin(element, '5', 'bottom');

      await scrollTo(element, 0);

      const footer = element.shadowRoot?.querySelector('tfoot th') as HTMLElement;
      const rowBottom = (element.shadowRoot?.querySelector('tbody.pinned-bottom-tbody tr') as HTMLElement).getBoundingClientRect().bottom;
      expect(Math.abs(rowBottom - footer.getBoundingClientRect().top)).toBeLessThanOrEqual(1);
    });
  });

  describe('virtualized tables', () => {
    const MANY_ROWS: Person[] = Array.from({ length: 200 }, (_, index) => ({ id: index + 1, name: `Person ${index + 1}`, dept: 'Eng' }));

    const getVirtualizedNames = (element: DataTableElement<Person>): string[] => getNames(element, 'tbody.virtualized-tbody tr');

    it('should show the pinned rows outside the virtualized rows', async () => {
      const element = await createFixture({ rows: MANY_ROWS, containerHeight: 240, props: { virtualized: true } });

      await pin(element, '3', 'top');
      await pin(element, '150', 'bottom');

      expect(getTopNames(element)).toEqual(['Person 3']);
      expect(getBottomNames(element)).toEqual(['Person 150']);
      expect(getVirtualizedNames(element)).not.toContain('Person 3');
      expect(getVirtualizedNames(element).length).toBeLessThan(MANY_ROWS.length);
    });

    it('should number the virtualized rows after the rows pinned to the top', async () => {
      const element = await createFixture({ rows: MANY_ROWS, containerHeight: 240, props: { virtualized: true } });
      await pin(element, '3', 'top');

      const indexes = Array.from(element.shadowRoot?.querySelectorAll('tbody.virtualized-tbody tr') ?? [], row => row.getAttribute('aria-rowindex'));

      expect(element.shadowRoot?.querySelector('tbody.pinned-top-tbody tr')?.getAttribute('aria-rowindex')).toBe('2');
      expect(indexes[0]).toBe('3');
    });

    it('should keep a pinned row in view when the virtualized rows scroll', async () => {
      const element = await createFixture({ rows: MANY_ROWS, containerHeight: 240, props: { virtualized: true } });
      await pin(element, '3', 'top');

      await scrollTo(element, 40 * ROW_HEIGHT);

      const containerTop = getContainer(element).getBoundingClientRect().top;
      const rowTop = (element.shadowRoot?.querySelector('tbody.pinned-top-tbody tr') as HTMLElement).getBoundingClientRect().top;
      expect(Math.abs(rowTop - containerTop)).toBeLessThanOrEqual(1);
    });
  });
});
