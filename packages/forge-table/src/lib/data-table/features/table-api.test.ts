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

const DATA: Person[] = [
  { id: 1, name: 'Alice', age: 30 },
  { id: 2, name: 'Bob', age: 25 },
  { id: 3, name: 'Charlie', age: 35 }
];

const COLUMNS: ColumnDef<Person>[] = [
  { id: 'name', header: 'Name', property: 'name' },
  { id: 'age', header: 'Age', property: 'age' }
];

const GROUPED_COLUMNS: ColumnDef<Person>[] = [
  { id: 'name', header: 'Name', property: 'name' },
  { id: 'details', header: 'Details', columns: [{ id: 'age', header: 'Age', property: 'age' }] }
];

const createTable = async (options: Partial<DataTableElement<Person>> = {}): Promise<DataTableElement<Person>> => {
  const screen = render(html`<forge-data-table .data=${DATA} .columns=${COLUMNS} .getRowId=${(row: Person) => `${row.id}`}></forge-data-table>`);
  const element = screen.container.querySelector('forge-data-table') as DataTableElement<Person>;
  await element.updateComplete;
  Object.assign(element, options);
  await element.updateComplete;
  return element;
};

describe('DataTable table API', () => {
  describe('before the first render', () => {
    it('should return empty results', () => {
      const element = document.createElement('forge-data-table') as DataTableElement<Person>;

      expect(element.getAllColumns()).toEqual([]);
      expect(element.getAllFlatColumns()).toEqual([]);
      expect(element.getAllLeafColumns()).toEqual([]);
      expect(element.getVisibleLeafColumns()).toEqual([]);
      expect(element.getColumn('name')).toBeUndefined();
      expect(element.getRowModel()).toBeUndefined();
      expect(element.getCoreRowModel()).toBeUndefined();
      expect(element.getRow('1')).toBeUndefined();
      expect(element.getHeaderGroups()).toEqual([]);
      expect(element.getFooterGroups()).toEqual([]);
      expect(element.getFlatHeaders()).toEqual([]);
      expect(element.getLeafHeaders()).toEqual([]);
    });
  });

  describe('columns', () => {
    it('should return the columns of the table', async () => {
      const element = await createTable();

      expect(element.getAllColumns().map(column => column.id)).toEqual(['name', 'age']);
      expect(element.getAllLeafColumns().map(column => column.id)).toEqual(['name', 'age']);
    });

    it('should return column groups and their columns', async () => {
      const element = await createTable({ columns: GROUPED_COLUMNS });

      expect(element.getAllColumns().map(column => column.id)).toEqual(['name', 'details']);
      expect(element.getAllFlatColumns().map(column => column.id)).toEqual(['name', 'details', 'age']);
      expect(element.getAllLeafColumns().map(column => column.id)).toEqual(['name', 'age']);
    });

    it('should find a column by id', async () => {
      const element = await createTable();

      expect(element.getColumn('age')?.id).toBe('age');
      expect(element.getColumn('missing')).toBeUndefined();
    });

    it('should leave hidden columns out of the visible columns only', async () => {
      const element = await createTable({ columnVisibility: { name: false } });

      expect(element.getAllLeafColumns().map(column => column.id)).toEqual(['name', 'age']);
      expect(element.getVisibleLeafColumns().map(column => column.id)).toEqual(['age']);
    });

    it('should return the visible columns in display order', async () => {
      const element = await createTable({ columnOrder: ['age', 'name'] });

      expect(element.getVisibleLeafColumns().map(column => column.id)).toEqual(['age', 'name']);
    });

    it('should work without any optional feature', async () => {
      const element = await createTable();

      expect(element.getVisibleLeafColumns().map(column => column.id)).toEqual(['name', 'age']);
    });
  });

  describe('rows', () => {
    it('should return the displayed rows', async () => {
      const element = await createTable();

      expect(element.getRowModel()?.rows.map(row => row.original.name)).toEqual(['Alice', 'Bob', 'Charlie']);
    });

    it('should return the displayed rows after sorting and filtering', async () => {
      const element = await createTable({ sortable: true, filterable: true });
      element.setSorting([{ id: 'age', desc: false }]);
      element.globalFilter('li');
      await element.updateComplete;

      expect(element.getRowModel()?.rows.map(row => row.original.name)).toEqual(['Alice', 'Charlie']);
    });

    it('should return every row from the core row model whatever the table shows', async () => {
      const element = await createTable({ filterable: true });
      element.globalFilter('Bob');
      await element.updateComplete;

      expect(element.getRowModel()?.rows).toHaveLength(1);
      expect(element.getCoreRowModel()?.rows.map(row => row.original.name)).toEqual(['Alice', 'Bob', 'Charlie']);
    });

    it('should find a row by id', async () => {
      const element = await createTable();

      expect(element.getRow('2')?.original.name).toBe('Bob');
    });

    it('should find a row that is filtered out', async () => {
      const element = await createTable({ filterable: true });
      element.globalFilter('Bob');
      await element.updateComplete;

      expect(element.getRow('1')?.original.name).toBe('Alice');
    });

    it('should return undefined for a row that does not exist', async () => {
      const element = await createTable();

      expect(element.getRow('99')).toBeUndefined();
    });
  });

  describe('headers', () => {
    it('should return one header group with a header per visible column', async () => {
      const element = await createTable();

      const groups = element.getHeaderGroups();

      expect(groups).toHaveLength(1);
      expect(groups[0].headers.map(header => header.column.id)).toEqual(['name', 'age']);
    });

    it('should return a header group per level of column groups', async () => {
      const element = await createTable({ columns: GROUPED_COLUMNS });

      expect(element.getHeaderGroups()).toHaveLength(2);
      expect(element.getFlatHeaders().map(header => header.column.id)).toContain('details');
      expect(element.getLeafHeaders().map(header => header.column.id)).toContain('age');
    });

    it('should return the header of each visible column as the leaf headers without column groups', async () => {
      const element = await createTable();

      expect(element.getLeafHeaders().map(header => header.column.id)).toEqual(['name', 'age']);
    });

    it('should return the footer groups in the reverse order of the header groups', async () => {
      const element = await createTable({ columns: GROUPED_COLUMNS });

      expect(element.getFooterGroups().map(group => group.id)).toEqual(
        element
          .getHeaderGroups()
          .map(group => group.id)
          .reverse()
      );
    });

    it('should leave hidden columns out of the headers', async () => {
      const element = await createTable({ columnVisibility: { name: false } });

      expect(element.getHeaderGroups()[0].headers.map(header => header.column.id)).toEqual(['age']);
    });
  });
});
