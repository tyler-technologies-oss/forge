/* eslint-disable camelcase -- TanStack exports its built-in filter functions with underscores */
import { DataSource } from '@tylertech/forge-core';
import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-lit';
import '../data-table.js';
import type { ColumnDef, DataTableElement, FacetSource } from '../data-table.js';
import { filterFn_arrIncludesSome, filterFn_equals, filterFn_includesString, filterFn_inNumberRange } from './filter-fns.js';

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  tags: string[];
  released: Date;
}

const PRODUCTS: Product[] = [
  { id: 1, name: 'Apple', category: 'Fruit', price: 2, tags: ['fresh', 'sweet'], released: new Date(2024, 0, 1) },
  { id: 2, name: 'Banana', category: 'Fruit', price: 1, tags: ['fresh'], released: new Date(2024, 0, 1) },
  { id: 3, name: 'Cheddar', category: 'Dairy', price: 12, tags: ['aged'], released: new Date(2024, 5, 1) },
  { id: 4, name: 'Milk', category: 'Dairy', price: 3, tags: [], released: new Date(2024, 5, 1) },
  { id: 5, name: 'Truffle', category: 'Fungi', price: 120, tags: ['aged', 'rare'], released: new Date(2024, 11, 1) }
];

const BUCKETS = [
  { key: 'free', label: 'Free', max: 1 },
  { key: 'cheap', label: 'Cheap', min: 1, max: 10 },
  { key: 'pricey', label: 'Pricey', min: 10 }
];

const baseColumns: ColumnDef<Product>[] = [
  { id: 'name', header: 'Name', property: 'name' },
  { id: 'category', header: 'Category', property: 'category' },
  { id: 'price', header: 'Price', property: 'price' }
];

const withColumn = (id: string, changes: Partial<ColumnDef<Product>>): ColumnDef<Product>[] =>
  baseColumns.map(column => (column.id === id ? { ...column, ...changes } : column));

async function settle(element: DataTableElement<Product>): Promise<void> {
  await element.updateComplete;
  await new Promise(resolve => setTimeout(resolve));
  await element.updateComplete;
}

interface FixtureOptions {
  rows?: Product[];
  facetSource?: FacetSource;
  filterable?: boolean;
}

interface FacetItem {
  label: string;
  count: string;
  disabled: boolean;
  checked?: boolean;
}

class FacetHarness {
  constructor(public readonly element: DataTableElement<Product>) {}

  public get root(): ShadowRoot {
    return this.element.shadowRoot as ShadowRoot;
  }

  public get bodyRows(): HTMLTableRowElement[] {
    return Array.from(this.root.querySelectorAll('tbody:not(.empty-tbody) tr'));
  }

  public get names(): string[] {
    return this.bodyRows.map(row => row.querySelector('td')?.textContent?.trim() ?? '');
  }

  public getButton(columnId: string): HTMLElement | null {
    return this.root.querySelector(`#filter-fn-button-${columnId}`);
  }

  public getMenu(columnId: string): HTMLElement | null {
    return this.getButton(columnId)?.nextElementSibling as HTMLElement | null;
  }

  public getGroup(columnId: string, label: string): HTMLElement | undefined {
    return Array.from(this.getMenu(columnId)?.querySelectorAll<HTMLElement>('forge-dropdown-menu-group') ?? []).find(group => group.label === label);
  }

  public getValueElements(columnId: string): HTMLElement[] {
    return Array.from(this.getMenu(columnId)?.querySelectorAll<HTMLElement>('.facet-value') ?? []);
  }

  public getItems(columnId: string): FacetItem[] {
    return this.getValueElements(columnId).map(item => ({
      label: Array.from(item.childNodes)
        .filter(node => node.nodeType === Node.TEXT_NODE)
        .map(node => node.textContent?.trim())
        .join(''),
      count: item.querySelector('.facet-count')?.textContent?.trim() ?? '',
      disabled: item.hasAttribute('disabled'),
      checked: (item as HTMLElement & { checked?: boolean }).checked
    }));
  }

  public getRange(columnId: string): HTMLElement | null {
    return this.getMenu(columnId)?.querySelector('.facet-range') ?? null;
  }

  public async selectValue(columnId: string, label: string): Promise<void> {
    const item = this.getValueElements(columnId).find(element => this.getItems(columnId)[this.getValueElements(columnId).indexOf(element)].label === label);
    item?.click();
    await settle(this.element);
  }

  public async typeFilter(columnId: string, text: string): Promise<void> {
    const input = this.root.querySelector<HTMLInputElement>(`input[name="filter-${columnId}"]`) as HTMLInputElement;
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await settle(this.element);
  }
}

async function createFixture(columns: ColumnDef<Product>[], { rows = PRODUCTS, facetSource, filterable = true }: FixtureOptions = {}): Promise<FacetHarness> {
  const screen = render(html`
    <forge-data-table
      .dataSource=${new DataSource<Product>(() => rows)}
      .columns=${columns}
      .facetSource=${facetSource}
      .filterable=${filterable}></forge-data-table>
  `);
  const element = screen.container.querySelector('forge-data-table') as DataTableElement<Product>;
  await settle(element);
  return new FacetHarness(element);
}

describe('DataTable faceting', () => {
  describe('menu', () => {
    it('should not show a filter menu for a column without facets', async () => {
      const harness = await createFixture(baseColumns);

      expect(harness.getButton('category')).toBeNull();
    });

    it('should show a filter menu for a column with facets', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      expect(harness.getButton('category')).not.toBeNull();
      expect(harness.getButton('name')).toBeNull();
    });

    it('should not show the filter menu when the table is not filterable', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }), { filterable: false });

      expect(harness.getButton('category')).toBeNull();
    });

    it('should show the facets under the filter functions', async () => {
      const harness = await createFixture(withColumn('category', { facet: true, filter: [filterFn_includesString, filterFn_equals] }));
      const menu = harness.getMenu('category') as HTMLElement;

      const children = Array.from(menu.children).map(child => child.tagName.toLowerCase());
      expect(children.slice(0, 3)).toEqual(['forge-dropdown-menu-item-radio', 'forge-dropdown-menu-item-radio', 'forge-divider']);
      expect(children[3]).toBe('forge-dropdown-menu-group');
    });

    it('should not show a divider when the column has a single filter function', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      const children = Array.from(harness.getMenu('category')?.children ?? []).map(child => child.tagName.toLowerCase());
      expect(children).toEqual(['forge-dropdown-menu-group', 'forge-divider', 'forge-dropdown-menu-item']);
      expect(harness.getMenu('category')?.querySelector('forge-dropdown-menu-item-radio:not(.facet-value)')).toBeNull();
    });

    it('should show a clear item that clears the filter set from a facet', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));
      const clear = harness.getMenu('category')?.querySelector<HTMLElement>('.filter-clear');
      expect(clear?.hasAttribute('disabled')).toBe(true);

      await harness.selectValue('category', 'Dairy');
      expect(harness.names).toEqual(['Cheddar', 'Milk']);
      expect(clear?.hasAttribute('disabled')).toBe(false);

      clear?.click();
      await settle(harness.element);

      expect(harness.names.length).toBe(5);
      expect(harness.getItems('category').map(({ checked }) => checked)).toEqual([false, false, false]);
    });

    it('should label the button as facets when the column has no choice of filter function', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      expect(harness.getButton('category')?.getAttribute('aria-label')).toBe('Facets');
    });
  });

  describe('unique values and counts', () => {
    it('should list the unique values of the column with their counts, most common first', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      expect(harness.getItems('category').map(({ label, count }) => [label, count])).toEqual([
        ['Dairy', '2'],
        ['Fruit', '2'],
        ['Fungi', '1']
      ]);
    });

    it('should list the values in order of value when sort is value', async () => {
      const harness = await createFixture(withColumn('category', { facet: { sort: 'value' } }));

      expect(harness.getItems('category').map(({ label }) => label)).toEqual(['Dairy', 'Fruit', 'Fungi']);
    });

    it('should list the values in order of appearance when sort is none', async () => {
      const harness = await createFixture(withColumn('category', { facet: { sort: 'none' } }));

      expect(harness.getItems('category').map(({ label }) => label)).toEqual(['Fruit', 'Dairy', 'Fungi']);
    });

    it('should count each item of an array value', async () => {
      const columns: ColumnDef<Product>[] = [...baseColumns, { id: 'tags', header: 'Tags', property: 'tags', facet: true, filter: filterFn_arrIncludesSome }];
      const harness = await createFixture(columns);

      expect(harness.getItems('tags').map(({ label, count }) => [label, count])).toEqual([
        ['aged', '2'],
        ['fresh', '2'],
        ['rare', '1'],
        ['sweet', '1']
      ]);
    });

    it('should leave out empty values', async () => {
      const rows = [...PRODUCTS, { ...PRODUCTS[0], id: 6, category: '' }];
      const harness = await createFixture(withColumn('category', { facet: true }), { rows });

      expect(harness.getItems('category').map(({ label }) => label)).toEqual(['Dairy', 'Fruit', 'Fungi']);
    });

    it('should list at most the limit of values and say how many are left', async () => {
      const harness = await createFixture(withColumn('name', { facet: { limit: 2, sort: 'value' } }));

      expect(harness.getItems('name').map(({ label }) => label)).toEqual(['Apple', 'Banana']);
      expect(harness.getMenu('name')?.querySelector('.facet-more')?.textContent?.trim()).toBe('3 more');
    });

    it('should use the label function for the text of a value', async () => {
      const harness = await createFixture(withColumn('category', { facet: { label: value => String(value).toUpperCase() } }));

      expect(harness.getItems('category')[0].label).toBe('DAIRY');
    });

    it('should count what getUniqueValues returns for each row', async () => {
      const harness = await createFixture(withColumn('name', { facet: { getUniqueValues: row => [row.name.charAt(0)], sort: 'value' } }));

      expect(harness.getItems('name').map(({ label, count }) => [label, count])).toEqual([
        ['A', '1'],
        ['B', '1'],
        ['C', '1'],
        ['M', '1'],
        ['T', '1']
      ]);
    });

    it('should count each distinct date once', async () => {
      const columns: ColumnDef<Product>[] = [...baseColumns, { id: 'released', header: 'Released', property: 'released', dataType: 'date', facet: true }];
      const harness = await createFixture(columns);

      const items = harness.getItems('released');
      expect(items.map(({ count }) => count)).toEqual(['2', '2', '1']);
      expect(items[0].label).toBe(PRODUCTS[0].released.toLocaleDateString());
    });

    it('should leave out the values of the column when values is false', async () => {
      const harness = await createFixture(withColumn('category', { facet: { values: false } }));

      expect(harness.getValueElements('category')).toEqual([]);
      expect(harness.getGroup('category', 'Values')).toBeUndefined();
    });
  });

  describe('faceted rows', () => {
    it('should count only the rows that the filters of other columns leave', async () => {
      const columns = baseColumns.map(column => ({
        ...column,
        facet: column.id !== 'name',
        filter: column.id === 'price' ? filterFn_includesString : undefined
      }));
      const harness = await createFixture(columns);

      await harness.typeFilter('name', 'e');
      await harness.typeFilter('price', '12');

      expect(harness.getItems('category').map(({ label, count }) => [label, count])).toEqual([
        ['Dairy', '1'],
        ['Fungi', '1']
      ]);
    });

    it('should not apply the filter of the column itself', async () => {
      const harness = await createFixture(baseColumns.map(column => ({ ...column, facet: column.id === 'category' })));

      await harness.typeFilter('category', 'Dairy');

      expect(harness.names).toEqual(['Cheddar', 'Milk']);
      expect(harness.getItems('category').map(({ label }) => label)).toEqual(['Dairy', 'Fruit', 'Fungi']);
    });

    it('should apply the filters of other columns to the range', async () => {
      const columns = baseColumns.map(column => ({ ...column, facet: column.id === 'price' ? true : undefined })) as ColumnDef<Product>[];
      const harness = await createFixture(columns);

      await harness.typeFilter('category', 'Fruit');

      expect(harness.getRange('price')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('1 - 2');
    });
  });

  describe('range', () => {
    it('should show the smallest and largest value of a number column', async () => {
      const harness = await createFixture(withColumn('price', { facet: true }));

      expect(harness.getGroup('price', 'Range')).toBeDefined();
      expect(harness.getRange('price')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('1 - 120');
    });

    it('should show the range of a date column as dates', async () => {
      const columns: ColumnDef<Product>[] = [...baseColumns, { id: 'released', header: 'Released', property: 'released', dataType: 'date', facet: true }];
      const harness = await createFixture(columns);

      const text = harness.getRange('released')?.textContent?.replace(/\s+/g, ' ').trim();
      expect(text).toBe(`${PRODUCTS[0].released.toLocaleDateString()} - ${PRODUCTS[4].released.toLocaleDateString()}`);
    });

    it('should not show a range for a text column', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      expect(harness.getRange('category')).toBeNull();
    });

    it('should not show the range when range is false', async () => {
      const harness = await createFixture(withColumn('price', { facet: { range: false } }));

      expect(harness.getRange('price')).toBeNull();
    });

    it('should disable the range when the filter is not a range field', async () => {
      const harness = await createFixture(withColumn('price', { facet: true }));

      expect(harness.getRange('price')?.hasAttribute('disabled')).toBe(true);
    });

    it('should filter by the whole range when the filter is a range field', async () => {
      const harness = await createFixture(withColumn('price', { facet: true, filter: filterFn_inNumberRange }));

      harness.getRange('price')?.click();
      await settle(harness.element);

      expect(harness.names.length).toBe(5);
      expect(harness.root.querySelector<HTMLInputElement>('#filter-min-price')?.value).toBe('1');
      expect(harness.root.querySelector<HTMLInputElement>('#filter-max-price')?.value).toBe('120');
    });
  });

  describe('filtering with a value', () => {
    it('should filter a text field by the text of the value', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      await harness.selectValue('category', 'Dairy');

      expect(harness.names).toEqual(['Cheddar', 'Milk']);
      expect(harness.root.querySelector<HTMLInputElement>('input[name="filter-category"]')?.value).toBe('Dairy');
    });

    it('should check the value that the text field filters by', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      await harness.selectValue('category', 'Dairy');

      expect(harness.getItems('category').map(({ checked }) => checked)).toEqual([true, false, false]);
    });

    it('should clear the filter when the checked value is chosen again', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      await harness.selectValue('category', 'Dairy');
      await harness.selectValue('category', 'Dairy');

      expect(harness.names.length).toBe(5);
    });

    it('should filter a single select field by the value', async () => {
      const harness = await createFixture(withColumn('category', { facet: true, filter: { filterFn: filterFn_equals, field: { type: 'select' } } }));

      await harness.selectValue('category', 'Fruit');

      expect(harness.names).toEqual(['Apple', 'Banana']);
    });

    it('should add and remove values of a multiple select field', async () => {
      const columns: ColumnDef<Product>[] = [...baseColumns, { id: 'tags', header: 'Tags', property: 'tags', facet: true, filter: filterFn_arrIncludesSome }];
      const harness = await createFixture(columns);

      await harness.selectValue('tags', 'rare');
      expect(harness.names).toEqual(['Truffle']);

      await harness.selectValue('tags', 'sweet');
      expect(harness.names).toEqual(['Apple', 'Truffle']);
      expect(harness.getItems('tags').map(({ label, checked }) => [label, checked])).toEqual([
        ['aged', false],
        ['fresh', false],
        ['rare', true],
        ['sweet', true]
      ]);

      await harness.selectValue('tags', 'rare');
      expect(harness.names).toEqual(['Apple']);
    });

    it('should filter a range field by the value alone', async () => {
      const harness = await createFixture(withColumn('price', { facet: true, filter: filterFn_inNumberRange }));

      await harness.selectValue('price', '12');

      expect(harness.names).toEqual(['Cheddar']);
    });
  });

  describe('buckets', () => {
    it('should list the buckets in order with the number of rows in each, including empty ones', async () => {
      const harness = await createFixture(withColumn('price', { facet: { buckets: BUCKETS } }));

      expect(harness.getGroup('price', 'Buckets')).toBeDefined();
      expect(harness.getItems('price').map(({ label, count }) => [label, count])).toEqual([
        ['Free', '0'],
        ['Cheap', '3'],
        ['Pricey', '2']
      ]);
    });

    it('should bucket values with match functions', async () => {
      const buckets = [
        { key: 'f', label: 'F names', match: (value: unknown) => String(value).startsWith('F') },
        { key: 'd', label: 'D names', match: (value: unknown) => String(value).startsWith('D') }
      ];
      const harness = await createFixture(withColumn('category', { facet: { buckets } }));

      expect(harness.getItems('category').map(({ label, count }) => [label, count])).toEqual([
        ['F names', '3'],
        ['D names', '2']
      ]);
    });

    it('should bucket dates by their time', async () => {
      const columns: ColumnDef<Product>[] = [
        ...baseColumns,
        {
          id: 'released',
          header: 'Released',
          property: 'released',
          dataType: 'date',
          facet: {
            buckets: [
              { key: 'h1', label: 'First half', max: new Date(2024, 6, 1) },
              { key: 'h2', label: 'Second half', min: new Date(2024, 6, 1) }
            ]
          }
        }
      ];
      const harness = await createFixture(columns);

      expect(harness.getItems('released').map(({ label, count }) => [label, count])).toEqual([
        ['First half', '4'],
        ['Second half', '1']
      ]);
    });

    it('should make the bucket filter the only filter, with a multiple select of the buckets, when the column has none', async () => {
      const harness = await createFixture(withColumn('price', { facet: { buckets: BUCKETS } }));

      expect(harness.root.querySelector('forge-select.filter-field')).not.toBeNull();
      expect(harness.getMenu('price')?.querySelector('forge-dropdown-menu-item-radio:not(.facet-value)')).toBeNull();
    });

    it('should filter by the chosen buckets', async () => {
      const harness = await createFixture(withColumn('price', { facet: { buckets: BUCKETS } }));

      await harness.selectValue('price', 'Pricey');
      expect(harness.names).toEqual(['Cheddar', 'Truffle']);

      await harness.selectValue('price', 'Cheap');
      expect(harness.names.length).toBe(5);
      expect(harness.getItems('price').map(({ checked }) => checked)).toEqual([false, true, true]);

      await harness.selectValue('price', 'Pricey');
      expect(harness.names).toEqual(['Apple', 'Banana', 'Milk']);

      await harness.selectValue('price', 'Cheap');
      expect(harness.names.length).toBe(5);
    });

    it('should add the bucket filter after the filters of the column and switch to it when a bucket is chosen', async () => {
      const harness = await createFixture(
        withColumn('price', { facet: { buckets: BUCKETS }, filter: { filterFn: filterFn_inNumberRange, label: 'In range' } })
      );
      const radios = Array.from(harness.getMenu('price')?.querySelectorAll('forge-dropdown-menu-item-radio:not(.facet-value)') ?? []);

      expect(radios.map(radio => radio.textContent?.trim())).toEqual(['In range', 'Buckets']);
      expect(harness.root.querySelector('#filter-min-price')).not.toBeNull();

      await harness.selectValue('price', 'Pricey');

      expect(harness.names).toEqual(['Cheddar', 'Truffle']);
      expect(harness.root.querySelector('#filter-min-price')).toBeNull();
      expect(harness.root.querySelector('forge-select.filter-field')).not.toBeNull();
    });

    it('should count the buckets of the rows that the other filters leave', async () => {
      const columns = withColumn('price', { facet: { buckets: BUCKETS } });
      const harness = await createFixture(columns);

      await harness.typeFilter('category', 'Dairy');

      expect(harness.getItems('price').map(({ count }) => count)).toEqual(['0', '1', '1']);
    });

    it('should count a row once for each bucket that its values are in', async () => {
      const columns: ColumnDef<Product>[] = [
        ...baseColumns,
        {
          id: 'tags',
          header: 'Tags',
          property: 'tags',
          facet: {
            buckets: [
              { key: 'a', label: 'A-ish', match: value => ['aged', 'fresh'].includes(String(value)) },
              { key: 'b', label: 'B-ish', match: value => String(value) === 'sweet' }
            ]
          }
        }
      ];
      const harness = await createFixture(columns);

      expect(harness.getItems('tags').map(({ label, count }) => [label, count])).toEqual([
        ['A-ish', '4'],
        ['B-ish', '1']
      ]);
    });
  });

  describe('API', () => {
    it('should return the facets of a column', async () => {
      const harness = await createFixture(withColumn('price', { facet: true }));

      const facets = harness.element.getColumnFacets('price');

      expect(facets?.rows.map(row => row.name)).toEqual(['Apple', 'Banana', 'Cheddar', 'Milk', 'Truffle']);
      expect(facets?.values.map(({ value, count }) => [value, count])).toEqual([
        [1, 1],
        [2, 1],
        [3, 1],
        [12, 1],
        [120, 1]
      ]);
      expect(facets?.range).toEqual([1, 120]);
    });

    it('should return the facets of a column that has no facet option', async () => {
      const harness = await createFixture(baseColumns);

      expect(harness.element.getColumnFacets('category')?.values.map(({ label, count }) => [label, count])).toEqual([
        ['Dairy', 2],
        ['Fruit', 2],
        ['Fungi', 1]
      ]);
    });

    it('should return the rows that the filters of other columns leave', async () => {
      const harness = await createFixture(baseColumns);

      await harness.typeFilter('category', 'Dairy');

      expect(harness.element.getColumnFacets('category')?.rows.length).toBe(5);
      expect(harness.element.getColumnFacets('name')?.rows.map(row => row.name)).toEqual(['Cheddar', 'Milk']);
    });

    it('should return undefined for a column that does not exist', async () => {
      const harness = await createFixture(baseColumns);

      expect(harness.element.getColumnFacets('missing')).toBeUndefined();
    });

    it('should return undefined before the first render', () => {
      const element = document.createElement('forge-data-table');

      expect(element.getColumnFacets('category')).toBeUndefined();
      expect(element.getGlobalFacets()).toBeUndefined();
    });

    it('should return the facets of every column that takes part in global filtering', async () => {
      const harness = await createFixture(baseColumns);

      const facets = harness.element.getGlobalFacets();

      expect(facets?.rows.length).toBe(5);
      expect(facets?.values.find(({ value }) => value === 'Fruit')?.count).toBe(2);
      expect(facets?.values.find(({ value }) => value === 'Apple')?.count).toBe(1);
      expect(facets?.range).toEqual([1, 120]);
    });

    it('should apply the column filters but not the global filter to the global facets', async () => {
      const harness = await createFixture(baseColumns);

      await harness.typeFilter('category', 'Dairy');
      harness.element.globalFilter('Milk');
      await settle(harness.element);

      expect(harness.element.getGlobalFacets()?.rows.map(row => row.name)).toEqual(['Cheddar', 'Milk']);
    });
  });

  describe('facet source', () => {
    it('should use the unique values and range that the facet source supplies', async () => {
      const facetSource: FacetSource = {
        uniqueValues: columnId =>
          columnId === 'category'
            ? [
                ['Remote', 40],
                ['Other', 2]
              ]
            : undefined,
        minMaxValues: columnId => (columnId === 'price' ? [5, 500] : undefined)
      };
      const columns = baseColumns.map(column => ({ ...column, facet: column.id !== 'name' })) as ColumnDef<Product>[];
      const harness = await createFixture(columns, { facetSource });

      expect(harness.getItems('category').map(({ label, count }) => [label, count])).toEqual([
        ['Remote', '40'],
        ['Other', '2']
      ]);
      expect(harness.getRange('price')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('5 - 500');
      expect(harness.element.getColumnFacets('price')?.range).toEqual([5, 500]);
    });

    it('should use the facets of the table for columns that the facet source leaves out', async () => {
      const facetSource: FacetSource = { uniqueValues: () => undefined, minMaxValues: () => undefined };
      const harness = await createFixture(withColumn('category', { facet: true }), { facetSource });

      expect(harness.getItems('category').map(({ label }) => label)).toEqual(['Dairy', 'Fruit', 'Fungi']);
    });

    it('should supply the global facets with the id __global__', async () => {
      const facetSource: FacetSource = {
        uniqueValues: columnId => (columnId === '__global__' ? [['everything', 9]] : undefined),
        minMaxValues: columnId => (columnId === '__global__' ? [0, 9] : undefined)
      };
      const harness = await createFixture(baseColumns, { facetSource });

      const facets = harness.element.getGlobalFacets();
      expect(facets?.values.map(({ value, count }) => [value, count])).toEqual([['everything', 9]]);
      expect(facets?.range).toEqual([0, 9]);
    });

    it('should read the latest facet source when it changes', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      harness.element.facetSource = { uniqueValues: columnId => (columnId === 'category' ? [['Later', 1]] : undefined) };
      await settle(harness.element);

      expect(harness.getItems('category').map(({ label }) => label)).toEqual(['Later']);
    });
  });
});
