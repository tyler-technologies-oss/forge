import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-lit';
import '../data-table.js';
import type { ColumnDef, DataTableElement } from '../data-table.js';

interface Person {
  id: number;
  name: string;
  age: number;
}

const createRows = (count: number): Person[] => Array.from({ length: count }, (_, index) => ({ id: index + 1, name: `Person ${index + 1}`, age: 20 + index }));

const nextFrame = (): Promise<void> => new Promise(resolve => requestAnimationFrame(() => resolve()));

describe('Render performance', () => {
  describe('memoizeRows', () => {
    const createTable = async (
      memoizeRows: boolean,
      props: Partial<DataTableElement<Person>> = {}
    ): Promise<{ element: DataTableElement<Person>; renders: Map<number, number> }> => {
      const renders = new Map<number, number>();
      const columns: ColumnDef<Person>[] = [
        {
          id: 'name',
          header: 'Name',
          accessor: 'name',
          template: ({ cell }) => {
            const person = cell.row.original as Person;
            renders.set(person.id, (renders.get(person.id) ?? 0) + 1);
            return person.name;
          }
        },
        { id: 'age', header: 'Age', accessor: 'age' }
      ];
      const screen = render(
        html`<forge-data-table
          .data=${createRows(5)}
          .columns=${columns}
          .getRowId=${(row: Person) => String(row.id)}
          row-selection="multiple"
          sortable
          ?memoize-rows=${memoizeRows}></forge-data-table>`
      );
      const element = screen.container.querySelector('forge-data-table') as unknown as DataTableElement<Person>;
      Object.assign(element, props);
      await element.updateComplete;
      return { element, renders };
    };

    const toggleRow = async (element: DataTableElement<Person>, position: number): Promise<void> => {
      element.shadowRoot?.querySelectorAll<HTMLElement>('tbody tr forge-checkbox')[position].click();
      await element.updateComplete;
    };

    const snapshot = (renders: Map<number, number>): Record<number, number> => Object.fromEntries(renders);

    it('should render every row again when a row is selected and rows are not memoized', async () => {
      const { element, renders } = await createTable(false);
      const before = snapshot(renders);

      await toggleRow(element, 1);

      expect(Object.keys(before)).toHaveLength(5);
      [1, 2, 3, 4, 5].forEach(id => expect(renders.get(id)).toBeGreaterThan(before[id]));
    });

    it('should only render the row that was selected when rows are memoized', async () => {
      const { element, renders } = await createTable(true);
      const before = snapshot(renders);

      await toggleRow(element, 1);

      expect(renders.get(2)).toBeGreaterThan(before[2]);
      [1, 3, 4, 5].forEach(id => expect(renders.get(id)).toBe(before[id]));
      expect(element.shadowRoot?.querySelectorAll('tbody tr')[1].classList.contains('selected')).toBe(true);
    });

    it('should only render the row that was deselected when rows are memoized', async () => {
      const { element, renders } = await createTable(true);
      await toggleRow(element, 1);
      await toggleRow(element, 3);
      const before = snapshot(renders);

      await toggleRow(element, 1);

      expect(renders.get(2)).toBeGreaterThan(before[2]);
      [1, 3, 4, 5].forEach(id => expect(renders.get(id)).toBe(before[id]));
      expect(element.shadowRoot?.querySelectorAll('tbody tr')[1].classList.contains('selected')).toBe(false);
      expect(element.shadowRoot?.querySelectorAll('tbody tr')[3].classList.contains('selected')).toBe(true);
    });

    it('should move the rows without rendering them when the sorting changes and rows are memoized', async () => {
      const { element, renders } = await createTable(true);
      const before = snapshot(renders);

      element.setSorting([{ id: 'age', desc: true }]);
      await element.updateComplete;

      expect(snapshot(renders)).toEqual(before);
      const names = Array.from(element.shadowRoot?.querySelectorAll('tbody tr') ?? []).map(row =>
        row.querySelector('td[data-column-key="name"]')?.textContent?.trim()
      );
      expect(names).toEqual(['Person 5', 'Person 4', 'Person 3', 'Person 2', 'Person 1']);
    });

    it('should render every row again when a property of the table changes', async () => {
      const { element, renders } = await createTable(true);
      const before = snapshot(renders);

      element.striped = true;
      await element.updateComplete;

      [1, 2, 3, 4, 5].forEach(id => expect(renders.get(id)).toBeGreaterThan(before[id]));
    });

    it('should render every row again when an update is requested', async () => {
      const { element, renders } = await createTable(true);
      const before = snapshot(renders);

      element.requestUpdate();
      await element.updateComplete;

      [1, 2, 3, 4, 5].forEach(id => expect(renders.get(id)).toBeGreaterThan(before[id]));
    });

    it('should render the rows of new data', async () => {
      const { element } = await createTable(true);

      element.data = createRows(5).map(row => ({ ...row, name: `Renamed ${row.id}` }));
      await element.updateComplete;

      const names = Array.from(element.shadowRoot?.querySelectorAll('tbody tr td[data-column-key="name"]') ?? []).map(cell => cell.textContent?.trim());
      expect(names).toEqual(['Renamed 1', 'Renamed 2', 'Renamed 3', 'Renamed 4', 'Renamed 5']);
    });

    it('should render a row again when it is expanded and not the others', async () => {
      const { element, renders } = await createTable(true, {
        getRowHasDetail: () => true,
        getRowDetail: row => Object.assign(document.createElement('div'), { textContent: `Detail ${row.id}` })
      });
      const before = snapshot(renders);

      element.shadowRoot?.querySelectorAll<HTMLElement>('tbody tr forge-icon-button')[2].click();
      await element.updateComplete;

      expect(renders.get(3)).toBeGreaterThan(before[3]);
      [1, 2, 4, 5].forEach(id => expect(renders.get(id)).toBe(before[id]));
      expect(element.shadowRoot?.querySelector('.expanded-content')?.textContent).toBe('Detail 3');
    });
  });

  describe('virtualization', () => {
    it('should render only the rows in view when the table is given a height by its parent', async () => {
      const screen = render(html`<div style="height: 300px"><forge-data-table virtualized></forge-data-table></div>`);
      const element = screen.container.querySelector('forge-data-table') as unknown as DataTableElement<Person>;
      element.columns = [{ id: 'name', header: 'Name', accessor: 'name' }];
      element.data = createRows(1000);
      await element.updateComplete;
      await nextFrame();
      await nextFrame();
      await element.updateComplete;

      const container = element.shadowRoot?.querySelector('.table-container') as HTMLElement;
      expect(container.clientHeight).toBeLessThanOrEqual(300);
      expect(container.scrollHeight).toBeGreaterThan(300);
      const rendered = element.shadowRoot?.querySelectorAll('tbody tr').length ?? 0;
      expect(rendered).toBeGreaterThan(0);
      expect(rendered).toBeLessThan(50);
    });

    it('should render only the rows in view when the table itself is given a height', async () => {
      const screen = render(html`<forge-data-table virtualized style="height: 300px"></forge-data-table>`);
      const element = screen.container.querySelector('forge-data-table') as unknown as DataTableElement<Person>;
      element.columns = [{ id: 'name', header: 'Name', accessor: 'name' }];
      element.data = createRows(1000);
      await element.updateComplete;
      await nextFrame();
      await nextFrame();
      await element.updateComplete;

      expect(element.shadowRoot?.querySelectorAll('tbody tr').length).toBeLessThan(50);
    });

    it('should have the virtualized rows when the update completes', async () => {
      const screen = render(html`<div style="height: 300px"><forge-data-table virtualized></forge-data-table></div>`);
      const element = screen.container.querySelector('forge-data-table') as unknown as DataTableElement<Person>;
      element.columns = [{ id: 'name', header: 'Name', accessor: 'name' }];
      element.data = createRows(100);
      await element.updateComplete;
      await nextFrame();
      await element.updateComplete;

      expect(element.shadowRoot?.querySelector('tbody.virtualized-tbody tr')).not.toBeNull();
    });

    it('should stop virtualizing when virtualized is turned off', async () => {
      const screen = render(html`<div style="height: 300px"><forge-data-table virtualized></forge-data-table></div>`);
      const element = screen.container.querySelector('forge-data-table') as unknown as DataTableElement<Person>;
      element.columns = [{ id: 'name', header: 'Name', accessor: 'name' }];
      element.data = createRows(100);
      await element.updateComplete;
      await nextFrame();
      await element.updateComplete;

      element.virtualized = false;
      await element.updateComplete;

      expect(element.shadowRoot?.querySelector('tbody.virtualized-tbody')).toBeNull();
      expect(element.shadowRoot?.querySelectorAll('tbody tr')).toHaveLength(100);
    });
  });
  describe('column virtualization', () => {
    const COLUMN_COUNT = 400;
    const ROW_COUNT = 100;
    const createWideColumns = (): ColumnDef<Record<string, unknown>>[] =>
      Array.from({ length: COLUMN_COUNT }, (_, index) => ({ id: `c${index}`, header: `Column ${index}`, accessor: `c${index}`, width: 150 }));
    const createWideRows = (): Record<string, unknown>[] =>
      Array.from({ length: ROW_COUNT }, (_, id) => ({
        id,
        ...Object.fromEntries(Array.from({ length: COLUMN_COUNT }, (__, index) => [`c${index}`, `${id}:${index}`]))
      }));

    const createWideTable = async (virtualizedColumns: boolean): Promise<{ element: DataTableElement<Record<string, unknown>>; milliseconds: number }> => {
      const screen = render(
        html`<div style="width: 800px; height: 400px"><forge-data-table .virtualizedColumns=${virtualizedColumns}></forge-data-table></div>`
      );
      const element = screen.container.querySelector('forge-data-table') as unknown as DataTableElement<Record<string, unknown>>;
      element.columns = createWideColumns();
      const start = performance.now();
      element.data = createWideRows();
      await element.updateComplete;
      await nextFrame();
      await nextFrame();
      await element.updateComplete;
      return { element, milliseconds: performance.now() - start };
    };

    it('should render a small fraction of the cells of a wide table', async () => {
      const { element } = await createWideTable(true);

      const cells = element.shadowRoot?.querySelectorAll('tbody td[data-column-key]').length ?? 0;
      expect(cells).toBeGreaterThan(0);
      expect(cells).toBeLessThan(ROW_COUNT * 20);
    });

    it('should render a wide table faster than one that renders every column', async () => {
      const full = await createWideTable(false);
      const windowed = await createWideTable(true);
      expect(windowed.milliseconds).toBeLessThan(full.milliseconds);
    });
  });
});
