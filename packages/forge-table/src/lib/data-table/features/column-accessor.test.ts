/* eslint-disable camelcase -- TanStack exports its built-in filter functions with underscores */
import { filterFn_equals } from '@tanstack/lit-table';
import { CurrencyFormatter } from '@tylertech/forge-core';
import { html } from 'lit';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-lit';
import '../data-table.js';
import type { ColumnDef, DataTableElement } from '../data-table.js';

interface Person {
  name: string;
  address: { city: string };
  tags: string[];
  pay: { salary: number };
}

const PEOPLE: Person[] = [
  { name: 'Alice', address: { city: 'Paris' }, tags: ['admin', 'dev'], pay: { salary: 1000 } },
  { name: 'Bob', address: { city: 'Austin' }, tags: ['ops', 'qa'], pay: { salary: 2500 } },
  { name: 'Carol', address: { city: 'Berlin' }, tags: ['dev', 'ux'], pay: { salary: 500 } }
];

type Tuple = [string, number];

const TUPLES: Tuple[] = [
  ['first', 3],
  ['second', 1],
  ['third', 2]
];

async function settle(element: DataTableElement<any>): Promise<void> {
  await element.updateComplete;
  await new Promise(resolve => setTimeout(resolve));
  await element.updateComplete;
}

async function createFixture<TData extends object>(
  data: TData[],
  columns: ColumnDef<TData>[],
  props: { sortable?: boolean; filterable?: boolean } = {}
): Promise<DataTableElement<TData>> {
  const screen = render(
    html`<forge-data-table .data=${data} .columns=${columns} .sortable=${props.sortable ?? false} .filterable=${props.filterable ?? false}></forge-data-table>`
  );
  const element = screen.container.querySelector('forge-data-table') as DataTableElement<TData>;
  await settle(element);
  return element;
}

const getColumnTexts = (element: Element, columnIndex: number): string[] =>
  Array.from(element.shadowRoot?.querySelectorAll('tbody tr') ?? [], row => row.querySelectorAll('td, th')[columnIndex]?.textContent?.trim() ?? '');

const getFilterInputs = (element: Element): HTMLInputElement[] => Array.from(element.shadowRoot?.querySelectorAll('.filter-container input') ?? []);

const getFooterTexts = (element: Element): string[] =>
  Array.from(element.shadowRoot?.querySelectorAll('tfoot td, tfoot th') ?? [], cell => cell.textContent?.trim() ?? '');

describe('ColumnDef accessor', () => {
  describe('string accessor', () => {
    it('should read the value from an object key', async () => {
      const element = await createFixture(PEOPLE, [{ header: 'Name', accessor: 'name' }]);

      expect(getColumnTexts(element, 0)).toEqual(['Alice', 'Bob', 'Carol']);
    });

    it('should read the value from a deep key', async () => {
      const element = await createFixture(PEOPLE, [{ header: 'City', accessor: 'address.city' }]);

      expect(getColumnTexts(element, 0)).toEqual(['Paris', 'Austin', 'Berlin']);
    });

    it('should read the value from an array index inside a deep key', async () => {
      const element = await createFixture(PEOPLE, [{ header: 'First tag', accessor: 'tags.0' }]);

      expect(getColumnTexts(element, 0)).toEqual(['admin', 'ops', 'dev']);
    });

    it('should read the value from an array index when the rows are arrays', async () => {
      const element = await createFixture(TUPLES, [
        { id: 'label', header: 'Label', accessor: '0' },
        { id: 'rank', header: 'Rank', accessor: '1' }
      ]);

      expect(getColumnTexts(element, 0)).toEqual(['first', 'second', 'third']);
      expect(getColumnTexts(element, 1)).toEqual(['3', '1', '2']);
    });

    it('should render an empty cell when part of a deep key is missing', async () => {
      const rows = [{ name: 'Alice', address: { city: 'Paris' } }, { name: 'Bob' }] as Person[];
      const element = await createFixture(rows, [{ header: 'City', accessor: 'address.city' }]);

      expect(getColumnTexts(element, 0)).toEqual(['Paris', '']);
    });

    it('should use the accessor as the column id when no id is provided', async () => {
      const element = await createFixture(PEOPLE, [{ header: 'Name', accessor: 'name' }]);

      expect(element.getColumn('name')).toBeDefined();
    });

    it('should replace the dots of a deep key with underscores in the column id', async () => {
      const element = await createFixture(PEOPLE, [{ header: 'City', accessor: 'address.city' }]);

      expect(element.getColumn('address_city')).toBeDefined();
    });

    it('should prefer an explicit id over the accessor', async () => {
      const element = await createFixture(PEOPLE, [{ id: 'town', header: 'City', accessor: 'address.city' }]);

      expect(element.getColumn('town')).toBeDefined();
      expect(element.getColumn('address_city')).toBeUndefined();
    });

    it('should sort by the value of a deep key', async () => {
      const element = await createFixture(PEOPLE, [{ header: 'City', accessor: 'address.city' }], { sortable: true });

      element.setSorting([{ id: 'address_city', desc: false }]);
      await settle(element);

      expect(getColumnTexts(element, 0)).toEqual(['Austin', 'Berlin', 'Paris']);
    });
  });

  describe('types', () => {
    it('should only accept a string that is a path of the row', () => {
      const valid: ColumnDef<Person>[] = [{ accessor: 'name' }, { accessor: 'address.city' }, { accessor: 'tags.0' }, { accessor: 'pay.salary' }];
      // @ts-expect-error -- 'address.zip' is not a path of Person
      const invalid: ColumnDef<Person> = { accessor: 'address.zip' };

      expect(valid).toHaveLength(4);
      expect(invalid.accessor).toBe('address.zip');
    });
  });

  describe('function accessor', () => {
    it('should read the value from the function', async () => {
      const element = await createFixture(PEOPLE, [{ id: 'summary', header: 'Summary', accessor: row => `${row.name} (${row.address.city})` }]);

      expect(getColumnTexts(element, 0)).toEqual(['Alice (Paris)', 'Bob (Austin)', 'Carol (Berlin)']);
    });

    it('should call the function with the row index', async () => {
      const accessor = vi.fn((row: Person, index: number) => `${index}:${row.name}`);
      const element = await createFixture(PEOPLE, [{ id: 'indexed', header: 'Indexed', accessor }]);

      expect(getColumnTexts(element, 0)).toEqual(['0:Alice', '1:Bob', '2:Carol']);
      expect(accessor).toHaveBeenCalledWith(PEOPLE[1], 1);
    });

    it('should derive the column id from the header when no id is provided', async () => {
      const element = await createFixture(PEOPLE, [{ header: 'Full Name', accessor: row => row.name }]);

      expect(element.getColumn('full-name')).toBeDefined();
    });

    it('should sort by the value of the function', async () => {
      const element = await createFixture(PEOPLE, [{ id: 'salary', header: 'Salary', accessor: row => row.pay.salary }], { sortable: true });

      element.setSorting([{ id: 'salary', desc: true }]);
      await settle(element);

      expect(getColumnTexts(element, 0)).toEqual(['2500', '1000', '500']);
    });

    it('should format the value of the function with a Formatter', async () => {
      const element = await createFixture(PEOPLE, [{ id: 'salary', header: 'Salary', accessor: row => row.pay.salary, format: new CurrencyFormatter() }]);

      expect(getColumnTexts(element, 0)).toEqual(['$1,000.00', '$2,500.00', '$500.00']);
    });
  });

  describe('format', () => {
    it('should format the value of a deep key with a Formatter', async () => {
      const element = await createFixture(PEOPLE, [{ header: 'Salary', accessor: 'pay.salary', format: new CurrencyFormatter() }]);

      expect(getColumnTexts(element, 0)).toEqual(['$1,000.00', '$2,500.00', '$500.00']);
    });

    it('should build the value from the row when format is a function, whatever the accessor is', async () => {
      const element = await createFixture(PEOPLE, [{ header: 'Name', accessor: 'name', format: row => row.name.toUpperCase() }]);

      expect(getColumnTexts(element, 0)).toEqual(['ALICE', 'BOB', 'CAROL']);
    });
  });

  describe('aggregate', () => {
    it('should aggregate the raw value of a deep key when the column has a Formatter', async () => {
      const element = await createFixture(PEOPLE, [{ header: 'Salary', accessor: 'pay.salary', aggregate: 'sum', format: new CurrencyFormatter() }]);

      expect(getFooterTexts(element)).toEqual(['$4,000.00']);
    });

    it('should aggregate the raw value of a function accessor when the column has a Formatter', async () => {
      const element = await createFixture(PEOPLE, [
        { id: 'salary', header: 'Salary', accessor: row => row.pay.salary, aggregate: 'sum', format: new CurrencyFormatter() }
      ]);

      expect(getFooterTexts(element)).toEqual(['$4,000.00']);
    });
  });

  describe('footer', () => {
    it('should pass the column id to the footer callback', async () => {
      const footer = vi.fn(() => 'footer');
      await createFixture(PEOPLE, [{ header: 'City', accessor: 'address.city', footer }]);

      expect(footer).toHaveBeenCalledWith(expect.objectContaining({ columnId: 'address_city' }));
    });

    it('should pass the column id to the footer callback when the accessor is a function', async () => {
      const footer = vi.fn(() => 'footer');
      await createFixture(PEOPLE, [{ id: 'city', header: 'City', accessor: row => row.address.city, footer }]);

      expect(footer).toHaveBeenCalledWith(expect.objectContaining({ columnId: 'city' }));
    });
  });

  describe('filtering', () => {
    it('should infer the data type of a deep key from its values', async () => {
      const element = await createFixture(PEOPLE, [{ header: 'Salary', accessor: 'pay.salary' }], { filterable: true });

      expect(getFilterInputs(element)[0].inputMode).toBe('decimal');
    });

    it('should infer the data type of a function accessor from its values', async () => {
      const element = await createFixture(PEOPLE, [{ id: 'salary', header: 'Salary', accessor: row => row.pay.salary }], { filterable: true });

      expect(getFilterInputs(element)[0].inputMode).toBe('decimal');
    });

    it('should infer the options of a select field from the values of a deep key', async () => {
      const element = await createFixture(
        PEOPLE,
        [{ header: 'City', accessor: 'address.city', filter: { filterFn: filterFn_equals, field: { type: 'select' } } }],
        {
          filterable: true
        }
      );

      const options = Array.from(element.shadowRoot?.querySelectorAll('.filter-container forge-select forge-option') ?? [], option =>
        option.textContent?.trim()
      );
      expect(options).toEqual(expect.arrayContaining(['Paris', 'Austin', 'Berlin']));
    });

    it('should infer the options of a select field from the values of a function accessor', async () => {
      const element = await createFixture(
        PEOPLE,
        [{ id: 'city', header: 'City', accessor: row => row.address.city, filter: { filterFn: filterFn_equals, field: { type: 'select' } } }],
        { filterable: true }
      );

      const options = Array.from(element.shadowRoot?.querySelectorAll('.filter-container forge-select forge-option') ?? [], option =>
        option.textContent?.trim()
      );
      expect(options).toEqual(expect.arrayContaining(['Paris', 'Austin', 'Berlin']));
    });
  });

  describe('facets', () => {
    it('should list the values of a function accessor as facets', async () => {
      const element = await createFixture(PEOPLE, [{ id: 'city', header: 'City', accessor: row => row.address.city, facet: true }]);

      expect(
        element
          .getColumnFacets('city')
          ?.values.map(facet => facet.label)
          .sort()
      ).toEqual(['Austin', 'Berlin', 'Paris']);
    });
  });
});
