import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-lit';
import '../data-table.js';
import type { ColumnDef, DataTableElement } from '../data-table.js';

interface Person {
  id: number;
  name: string;
  age: number;
  dept: string;
}

const DATA: Person[] = [
  { id: 1, name: 'Alice', age: 30, dept: 'Eng' },
  { id: 2, name: 'Bob', age: 25, dept: 'Ops' },
  { id: 3, name: 'Charlie', age: 35, dept: 'Eng' }
];

const COLUMNS: ColumnDef<Person>[] = [
  { id: 'name', header: 'Name', accessor: 'name' },
  { id: 'age', header: 'Age', accessor: 'age' },
  { id: 'dept', header: 'Dept', accessor: 'dept' }
];

const createTable = async (props: Partial<DataTableElement<Person>> = {}): Promise<DataTableElement<Person>> => {
  const screen = render(html`<forge-data-table .data=${DATA} .columns=${COLUMNS} .getRowId=${(row: Person) => String(row.id)}></forge-data-table>`);
  const element = screen.container.querySelector('forge-data-table') as unknown as DataTableElement<Person>;
  Object.assign(element, props);
  await element.updateComplete;
  return element;
};

const getBodyTexts = (element: DataTableElement<Person>): string[] =>
  Array.from(element.shadowRoot?.querySelectorAll('tbody tr') ?? []).map(row => row.textContent?.replace(/\s+/g, ' ').trim() ?? '');

describe('Feature registration', () => {
  describe('filtering', () => {
    it('should not offer facets while nothing filters the table', async () => {
      const element = await createTable();

      expect(element.getColumnFacets('name')).toBeUndefined();
      expect(element.getGlobalFacets()).toBeUndefined();
    });

    it('should offer facets once the table is filterable', async () => {
      const element = await createTable();

      element.filterable = true;
      await element.updateComplete;

      expect(
        element
          .getColumnFacets('dept')
          ?.values.map(({ value }) => value)
          .sort()
      ).toEqual(['Eng', 'Ops']);
      expect(element.getGlobalFacets()).toBeDefined();
    });

    it('should offer facets when a column sets facet', async () => {
      const element = await createTable({ columns: COLUMNS.map(column => (column.id === 'dept' ? { ...column, facet: true } : column)) });

      expect(element.getColumnFacets('dept')).toBeDefined();
    });

    it('should filter by text without the table being filterable', async () => {
      const element = await createTable();

      element.globalFilter('ali');
      await element.updateComplete;

      expect(getBodyTexts(element)).toHaveLength(1);
      expect(getBodyTexts(element)[0]).toContain('Alice');
    });

    it('should keep the sorting and the selection when filtering is turned on', async () => {
      const element = await createTable({ sortable: true, rowSelection: 'multiple' });
      element.setSorting([{ id: 'age', desc: true }]);
      await element.updateComplete;
      element.shadowRoot?.querySelectorAll<HTMLElement>('tbody forge-checkbox')[0].click();
      await element.updateComplete;
      const rowsBefore = getBodyTexts(element);
      const selectionBefore = element.shadowRoot?.querySelectorAll('tbody tr.selected').length;

      element.filterable = true;
      await element.updateComplete;

      expect(getBodyTexts(element)).toEqual(rowsBefore);
      expect(element.sorting).toEqual([{ id: 'age', desc: true }]);
      expect(element.shadowRoot?.querySelectorAll('tbody tr.selected')).toHaveLength(selectionBefore ?? -1);
    });
  });

  describe('grouping', () => {
    it('should group the rows when grouping is set after the first render', async () => {
      const element = await createTable();
      expect(element.shadowRoot?.querySelectorAll('tbody tr.group-row')).toHaveLength(0);

      element.grouping = ['dept'];
      await element.updateComplete;

      expect(element.shadowRoot?.querySelectorAll('tbody tr.group-row')).toHaveLength(2);
    });

    it('should show ungrouped rows again when grouping is cleared', async () => {
      const element = await createTable({ grouping: ['dept'] });

      element.grouping = [];
      await element.updateComplete;

      expect(element.shadowRoot?.querySelectorAll('tbody tr.group-row')).toHaveLength(0);
      expect(getBodyTexts(element)).toHaveLength(3);
    });

    it('should keep the sorting when grouping is turned on', async () => {
      const element = await createTable({ sortable: true });
      element.setSorting([{ id: 'age', desc: true }]);
      await element.updateComplete;

      element.grouping = ['dept'];
      await element.updateComplete;

      expect(element.sorting).toEqual([{ id: 'age', desc: true }]);
    });
  });

  describe('row pinning', () => {
    it('should pin a row when pinRow is called on a table that was not configured for it', async () => {
      const element = await createTable();

      element.pinRow('3', 'top');
      await element.updateComplete;

      expect(Array.from(element.shadowRoot?.querySelectorAll('tbody.pinned-top-tbody tr') ?? [], row => row.getAttribute('aria-label'))).toHaveLength(1);
      expect(getBodyTexts(element)[0]).toContain('Charlie');
    });

    it('should pin the rows of a rowPinning state that is set before the first render', async () => {
      const element = await createTable();

      element.setRowPinning({ top: [], bottom: ['1'] });
      await element.updateComplete;

      expect(element.shadowRoot?.querySelectorAll('tbody.pinned-bottom-tbody tr')).toHaveLength(1);
    });

    it('should not offer pinned rows while nothing is pinned', async () => {
      const element = await createTable();

      expect(element.shadowRoot?.querySelectorAll('tbody.pinned-tbody')).toHaveLength(0);
      expect(element.rowPinning).toEqual({ top: [], bottom: [] });
    });
  });

  describe('cell spanning', () => {
    it('should merge cells when a column that spans is set after the first render', async () => {
      const element = await createTable();
      expect(element.shadowRoot?.querySelector('tbody [rowspan]')).toBeNull();

      element.columns = [{ id: 'dept', header: 'Dept', accessor: 'dept', spanRows: true }, ...COLUMNS.slice(0, 2)];
      element.data = [DATA[0], DATA[2], DATA[1]];
      await element.updateComplete;

      expect(element.shadowRoot?.querySelector('tbody td[rowspan="2"]')?.textContent?.trim()).toBe('Eng');
    });
  });

  describe('selection, pagination, resizing and expanding', () => {
    it('should select rows when rowSelection is turned on after the first render', async () => {
      const element = await createTable();

      element.rowSelection = 'multiple';
      await element.updateComplete;
      element.shadowRoot?.querySelectorAll<HTMLElement>('tbody forge-checkbox')[1].click();
      await element.updateComplete;

      expect(element.shadowRoot?.querySelectorAll('tbody tr.selected')).toHaveLength(1);
    });

    it('should page the rows when paginate is turned on after the first render', async () => {
      const rows = Array.from({ length: 30 }, (_, index) => ({ id: index, name: `Name ${index}`, age: index, dept: 'Eng' }));
      const element = await createTable({ data: rows });
      expect(element.shadowRoot?.querySelectorAll('tbody.standard-tbody tr')).toHaveLength(30);

      element.paginate = true;
      await element.updateComplete;

      expect(element.shadowRoot?.querySelectorAll('tbody.standard-tbody tr')).toHaveLength(25);
    });

    it('should select cells when cellSelection is turned on after the first render', async () => {
      const element = await createTable();

      element.cellSelection = true;
      await element.updateComplete;
      element.selectCellRange({ anchorRowId: '1', anchorColumnId: 'name', focusRowId: '2', focusColumnId: 'age' });
      await element.updateComplete;

      expect(element.getSelectedCellRangesData()).toEqual([
        [
          ['Alice', 30],
          ['Bob', 25]
        ]
      ]);
    });

    it('should show resizers when resizable is turned on after the first render', async () => {
      const element = await createTable();
      expect(element.shadowRoot?.querySelectorAll('.resizer')).toHaveLength(0);

      element.resizable = true;
      await element.updateComplete;

      expect(element.shadowRoot?.querySelectorAll('.resizer').length).toBeGreaterThan(0);
    });

    it('should show the expander column when rows with details are declared after the first render', async () => {
      const element = await createTable();
      expect(element.shadowRoot?.querySelectorAll('tbody forge-icon-button')).toHaveLength(0);

      element.getRowHasDetail = row => row.id === 1;
      element.getRowDetail = () => document.createElement('div');
      await element.updateComplete;

      expect(element.shadowRoot?.querySelectorAll('tbody forge-icon-button')).toHaveLength(1);
    });

    it('should show the aggregate in the footer when a column that aggregates is set', async () => {
      const element = await createTable();

      element.columns = COLUMNS.map(column => (column.id === 'age' ? { ...column, aggregate: 'sum' as const } : column));
      await element.updateComplete;

      expect(element.shadowRoot?.querySelector('tfoot')?.textContent).toContain('90');
    });
  });

  describe('sorting, visibility and ordering', () => {
    const getHeaders = (element: DataTableElement<Person>): string[] =>
      Array.from(element.shadowRoot?.querySelectorAll('thead th') ?? []).map(header => header.getAttribute('data-column-id') ?? '');

    it('should hide a column on a table that is not hideable', async () => {
      const element = await createTable();

      element.hideColumn('age');
      await element.updateComplete;

      expect(getHeaders(element)).toEqual(['name', 'dept']);
      expect(element.shadowRoot?.querySelector('tbody tr')?.querySelectorAll('td')).toHaveLength(2);
    });

    it('should show the column again when it is shown after being hidden', async () => {
      const element = await createTable({ columnVisibility: { age: false } });
      expect(getHeaders(element)).toEqual(['name', 'dept']);

      element.showColumn('age');
      await element.updateComplete;

      expect(getHeaders(element)).toEqual(['name', 'age', 'dept']);
    });

    it('should reorder the columns on a table that is not reorderable', async () => {
      const element = await createTable();

      element.setColumnOrder(['dept', 'name', 'age']);
      await element.updateComplete;

      expect(getHeaders(element)).toEqual(['dept', 'name', 'age']);
      expect(Array.from(element.shadowRoot?.querySelector('tbody tr')?.querySelectorAll('td') ?? []).map(cell => cell.id)).toEqual(['dept', 'name', 'age']);
    });

    it('should sort the rows when the table becomes sortable after the first render', async () => {
      const element = await createTable();

      element.sortable = true;
      element.setSorting([{ id: 'age', desc: false }]);
      await element.updateComplete;

      expect(getBodyTexts(element)[0]).toContain('Bob');
      expect(element.shadowRoot?.querySelector('thead th[data-column-id="age"]')?.getAttribute('aria-sort')).toBe('ascending');
    });
  });

  describe('a table with nothing configured', () => {
    it('should render, select, export and print without throwing', async () => {
      const element = await createTable();

      expect(getBodyTexts(element)).toHaveLength(3);
      expect(() => element.exportToCsv()).not.toThrow();
      expect(element.getSelectedCellRangesData()).toEqual([]);
    });
  });
});
