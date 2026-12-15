/* eslint-disable camelcase -- TanStack exports its built-in filter functions with underscores */
import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-lit';
import '../data-table.js';
import type { ColumnDef, DataTableElement, FacetSource, FacetValue } from '../data-table.js';
import { filterFn_arrIncludesSome, filterFn_equals, filterFn_includesString } from './filter-fns.js';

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

const PRICEY_FROM = 10;

const getPriceBucket = ({ price }: Product): string[] => [price < PRICEY_FROM ? 'Cheap' : 'Pricey'];

const baseColumns: ColumnDef<Product>[] = [
  { id: 'name', header: 'Name', accessor: 'name' },
  { id: 'category', header: 'Category', accessor: 'category' },
  { id: 'price', header: 'Price', accessor: 'price' }
];

const tagsColumn: ColumnDef<Product> = { id: 'tags', header: 'Tags', accessor: 'tags', facet: true, filter: filterFn_arrIncludesSome };

const releasedColumn: ColumnDef<Product> = { id: 'released', header: 'Released', accessor: 'released', dataType: 'date', facet: true };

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
  manual?: boolean;
}

interface FacetItem {
  label: string;
  count: string;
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

  public get groups(): { label: string; count: string }[] {
    return Array.from(this.root.querySelectorAll('tr.group-row')).map(row => ({
      label: row.querySelector('.group-label')?.textContent?.trim() ?? '',
      count: row.querySelector('.group-count')?.textContent?.trim() ?? ''
    }));
  }

  public getButton(columnId: string): HTMLElement | null {
    return this.root.querySelector(`#filter-fn-button-${columnId}`);
  }

  public hasBadge(columnId: string): boolean {
    return !!this.getButton(columnId)?.querySelector('forge-badge[slot="badge"][dot]');
  }

  public getMenu(columnId: string): HTMLElement | null {
    return this.getButton(columnId)?.nextElementSibling as HTMLElement | null;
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
      count: item.querySelector('forge-badge')?.textContent?.trim() ?? '',
      checked: (item as HTMLElement & { checked?: boolean }).checked
    }));
  }

  public getLabels(columnId: string): string[] {
    return this.getItems(columnId).map(({ label }) => label);
  }

  public async selectValue(columnId: string, label: string): Promise<void> {
    const index = this.getLabels(columnId).indexOf(label);
    this.getValueElements(columnId)[index]?.click();
    await settle(this.element);
  }

  public async typeFilter(columnId: string, text: string): Promise<void> {
    const input = this.root.querySelector<HTMLInputElement>(`input[name="filter-${columnId}"]`) as HTMLInputElement;
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await settle(this.element);
  }

  public async group(...columnIds: string[]): Promise<void> {
    this.element.grouping = columnIds;
    await settle(this.element);
  }
}

async function createFixture(
  columns: ColumnDef<Product>[],
  { rows = PRODUCTS, facetSource, filterable = true, manual = false }: FixtureOptions = {}
): Promise<FacetHarness> {
  const screen = render(html`
    <forge-data-table .data=${rows} .columns=${columns} .facetSource=${facetSource} .filterable=${filterable} .manual=${manual}></forge-data-table>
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
    });

    it('should list the facets as checkbox items whatever the filter function is', async () => {
      const harness = await createFixture(withColumn('category', { facet: true, filter: { filterFn: filterFn_equals, field: { type: 'select' } } }));

      const tags = harness.getValueElements('category').map(item => item.tagName.toLowerCase());
      expect(tags).toEqual(Array(3).fill('forge-dropdown-menu-item-checkbox'));
    });

    it('should label the button as facets when the column has no choice of filter function', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      expect(harness.getButton('category')?.getAttribute('aria-label')).toBe('Facets');
    });

    it('should enable the clear item while values are chosen and clear them', async () => {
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

    it('should clear both the filter function filter and the chosen values with the clear item', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      await harness.typeFilter('category', 'F');
      await harness.selectValue('category', 'Fungi');
      expect(harness.names).toEqual(['Truffle']);

      harness.getMenu('category')?.querySelector<HTMLElement>('.filter-clear')?.click();
      await settle(harness.element);

      expect(harness.names.length).toBe(5);
      expect(harness.root.querySelector<HTMLInputElement>('input[name="filter-category"]')?.value).toBe('');
    });

    it('should clear the chosen values with the clear filters button of the empty state', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      await harness.selectValue('category', 'Dairy');
      await harness.typeFilter('name', 'zzz');
      expect(harness.root.querySelector('.empty-state-message')?.textContent?.trim()).toBe('No rows match your filter');

      harness.root.querySelector<HTMLElement>('.empty-state forge-button')?.click();
      await settle(harness.element);

      expect(harness.names.length).toBe(5);
      expect(harness.getItems('category').map(({ checked }) => checked)).toEqual([false, false, false]);
      expect(harness.hasBadge('category')).toBe(false);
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

    it('should list the values by name when facetSort is name', async () => {
      const harness = await createFixture(withColumn('category', { facet: true, facetSort: 'name' }));

      expect(harness.getLabels('category')).toEqual(['Dairy', 'Fruit', 'Fungi']);
    });

    it('should sort numbers by their value when facetSort is name', async () => {
      const harness = await createFixture(withColumn('price', { facet: true, facetSort: 'name' }));

      expect(harness.getLabels('price')).toEqual(['1', '2', '3', '12', '120']);
    });

    it('should sort by count when facetSort is count, with equal counts by name', async () => {
      const rows = [...PRODUCTS, { ...PRODUCTS[4], id: 6, category: 'Fungi' }, { ...PRODUCTS[4], id: 7, category: 'Fungi' }];
      const harness = await createFixture(withColumn('category', { facet: true, facetSort: 'count' }), { rows });

      expect(harness.getLabels('category')).toEqual(['Fungi', 'Dairy', 'Fruit']);
    });

    it('should sort with the comparator that facetSort is, which receives the facet values', async () => {
      const received: unknown[] = [];
      const facetSort = (a: FacetValue, b: FacetValue): number => {
        received.push(a);
        return b.label.localeCompare(a.label);
      };
      const harness = await createFixture(withColumn('category', { facet: true, facetSort }));

      expect(harness.getLabels('category')).toEqual(['Fungi', 'Fruit', 'Dairy']);
      expect(received[0]).toEqual({ value: expect.any(String), label: expect.any(String), count: expect.any(Number) });
    });

    it('should keep the order the values were first seen in when the comparator returns 0', async () => {
      const harness = await createFixture(withColumn('category', { facet: true, facetSort: () => 0 }));

      expect(harness.getLabels('category')).toEqual(['Fruit', 'Dairy', 'Fungi']);
    });

    it('should apply facetSort to the facets of the API, also for a column without facet', async () => {
      const harness = await createFixture(withColumn('category', { facetSort: 'name' }));

      expect(harness.element.getColumnFacets('category')?.values.map(({ value }) => value)).toEqual(['Dairy', 'Fruit', 'Fungi']);
    });

    it('should sort the chosen values that no row has any more together with the others', async () => {
      const harness = await createFixture(withColumn('name', { facet: { limit: 10 }, facetSort: 'name' }));

      await harness.selectValue('name', 'Apple');
      await harness.typeFilter('category', 'Dairy');

      expect(harness.getItems('name')).toEqual([
        { label: 'Apple', count: '0', checked: true },
        { label: 'Cheddar', count: '1', checked: false },
        { label: 'Milk', count: '1', checked: false }
      ]);
    });

    it('should count each item of an array value', async () => {
      const harness = await createFixture([...baseColumns, tagsColumn]);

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

      expect(harness.getLabels('category')).toEqual(['Dairy', 'Fruit', 'Fungi']);
    });

    it('should list at most the limit of values and say how many are left', async () => {
      const harness = await createFixture(withColumn('name', { facet: { limit: 2 }, facetSort: 'name' }));

      expect(harness.getLabels('name')).toEqual(['Apple', 'Banana']);
      expect(harness.getMenu('name')?.querySelector('.facet-more')?.textContent?.trim()).toBe('3 more');
    });

    it('should use the label function for the text of a value', async () => {
      const harness = await createFixture(withColumn('category', { facet: { label: value => String(value).toUpperCase() } }));

      expect(harness.getLabels('category')[0]).toBe('DAIRY');
    });

    it('should count each distinct date once', async () => {
      const harness = await createFixture([...baseColumns, releasedColumn]);

      const items = harness.getItems('released');
      expect(items.map(({ count }) => count)).toEqual(['2', '2', '1']);
      expect(items[0].label).toBe(PRODUCTS[0].released.toLocaleDateString());
    });
  });

  describe('getUniqueValues', () => {
    it('should count what getUniqueValues returns for each row', async () => {
      const harness = await createFixture(withColumn('name', { getUniqueValues: row => [row.name.charAt(0)], facet: true, facetSort: 'name' }));

      expect(harness.getItems('name').map(({ label, count }) => [label, count])).toEqual([
        ['A', '1'],
        ['B', '1'],
        ['C', '1'],
        ['M', '1'],
        ['T', '1']
      ]);
    });

    it('should list buckets that getUniqueValues maps the rows to', async () => {
      const harness = await createFixture(withColumn('price', { getUniqueValues: getPriceBucket, facet: true }));

      expect(harness.getItems('price').map(({ label, count }) => [label, count])).toEqual([
        ['Cheap', '3'],
        ['Pricey', '2']
      ]);
    });

    it('should count a row once for each value that getUniqueValues returns', async () => {
      const harness = await createFixture(withColumn('category', { getUniqueValues: ({ category, name }) => [category, name.charAt(0)], facet: true }));

      expect(harness.getItems('category').find(({ label }) => label === 'Fruit')?.count).toBe('2');
      expect(harness.getItems('category').find(({ label }) => label === 'A')?.count).toBe('1');
    });

    it('should filter by the buckets that getUniqueValues maps the rows to', async () => {
      const harness = await createFixture(withColumn('price', { getUniqueValues: getPriceBucket, facet: true }));

      await harness.selectValue('price', 'Pricey');
      expect(harness.names).toEqual(['Cheddar', 'Truffle']);

      await harness.selectValue('price', 'Cheap');
      expect(harness.names.length).toBe(5);
      expect(harness.getItems('price').map(({ checked }) => checked)).toEqual([true, true]);
    });

    it('should count the buckets of the rows that the other filters leave', async () => {
      const harness = await createFixture(withColumn('price', { getUniqueValues: getPriceBucket, facet: true }));

      await harness.typeFilter('name', 'e');

      expect(harness.getItems('price').map(({ label, count }) => [label, count])).toEqual([
        ['Pricey', '2'],
        ['Cheap', '1']
      ]);
    });

    it('should not filter by the values when the column has no facet', async () => {
      const harness = await createFixture(withColumn('price', { getUniqueValues: getPriceBucket }));

      expect(harness.getButton('price')).toBeNull();
      expect(harness.names.length).toBe(5);
    });

    it('should group rows by the first value that getUniqueValues returns', async () => {
      const harness = await createFixture(withColumn('price', { getUniqueValues: getPriceBucket }));

      await harness.group('price');

      expect(harness.groups).toEqual([
        { label: 'Cheap', count: '(3)' },
        { label: 'Pricey', count: '(2)' }
      ]);
    });

    it('should group a row that has several values by the first, and a row without values as empty', async () => {
      const harness = await createFixture([...baseColumns, { ...tagsColumn, facet: undefined, getUniqueValues: row => row.tags }]);

      await harness.group('tags');

      expect(harness.groups).toEqual([
        { label: 'fresh', count: '(2)' },
        { label: 'aged', count: '(2)' },
        { label: '(Empty)', count: '(1)' }
      ]);
    });

    it('should group by the value of the column when it has no getUniqueValues', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      await harness.group('category');

      expect(harness.groups).toEqual([
        { label: 'Fruit', count: '(2)' },
        { label: 'Dairy', count: '(2)' },
        { label: 'Fungi', count: '(1)' }
      ]);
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

    it('should narrow the facets of a column down by its own filter function filter', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      await harness.typeFilter('category', 'F');

      expect(harness.names).toEqual(['Apple', 'Banana', 'Truffle']);
      expect(harness.getItems('category').map(({ label, count }) => [label, count])).toEqual([
        ['Fruit', '2'],
        ['Fungi', '1']
      ]);
    });

    it('should not narrow the facets of a column down by the values chosen for it', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      await harness.selectValue('category', 'Dairy');

      expect(harness.names).toEqual(['Cheddar', 'Milk']);
      expect(harness.getItems('category').map(({ label, count }) => [label, count])).toEqual([
        ['Dairy', '2'],
        ['Fruit', '2'],
        ['Fungi', '1']
      ]);
    });

    it('should narrow the facets of other columns down by the values chosen for a column', async () => {
      const columns = baseColumns.map(column => ({ ...column, facet: true }));
      const harness = await createFixture(columns);

      await harness.selectValue('category', 'Dairy');

      expect(harness.getLabels('name')).toEqual(['Cheddar', 'Milk']);
    });

    it('should keep a chosen value listed with a count of 0 when no row has it any more', async () => {
      const harness = await createFixture(withColumn('name', { facet: { limit: 1 } }));

      await harness.selectValue('name', 'Apple');
      await harness.typeFilter('category', 'Dairy');

      expect(harness.names).toEqual([]);
      expect(harness.getItems('name')).toEqual([
        { label: 'Cheddar', count: '1', checked: false },
        { label: 'Apple', count: '0', checked: true }
      ]);
      expect(harness.getMenu('name')?.querySelector('.facet-more')?.textContent?.trim()).toBe('1 more');
    });
  });

  describe('filtering with values', () => {
    it('should keep the rows that have the chosen value', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      await harness.selectValue('category', 'Dairy');

      expect(harness.names).toEqual(['Cheddar', 'Milk']);
      expect(harness.getItems('category').map(({ checked }) => checked)).toEqual([true, false, false]);
    });

    it('should show a dot badge on the menu button only while values are chosen', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));
      expect(harness.hasBadge('category')).toBe(false);

      await harness.selectValue('category', 'Dairy');
      expect(harness.hasBadge('category')).toBe(true);

      await harness.selectValue('category', 'Dairy');
      expect(harness.hasBadge('category')).toBe(false);
    });

    it('should keep the checked items in sync when a value is toggled twice before the table renders', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));
      const [dairy] = harness.getValueElements('category');

      dairy.click();
      dairy.click();
      await settle(harness.element);

      expect(harness.names.length).toBe(5);
      expect(harness.getItems('category').map(({ checked }) => checked)).toEqual([false, false, false]);
      expect(harness.hasBadge('category')).toBe(false);
    });

    it('should check the item and show the badge for a value chosen through the filter state alone', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));
      const [dairy] = harness.getValueElements('category') as Array<HTMLElement & { checked: boolean }>;

      dairy.click();
      await settle(harness.element);
      dairy.checked = false;
      harness.element.requestUpdate();
      await settle(harness.element);

      expect(harness.getItems('category')[0].checked).toBe(true);
      expect(harness.hasBadge('category')).toBe(true);
    });

    it('should check the item and show the badge in the render that follows the click', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));
      const [dairy] = harness.getValueElements('category') as Array<HTMLElement & { checked: boolean }>;
      dairy.checked = false;

      harness.getValueElements('category')[0].click();
      await harness.element.updateComplete;

      expect(harness.hasBadge('category')).toBe(true);
      expect(harness.getItems('category')[0].checked).toBe(true);
    });

    it('should check the item that a pointer click chooses', async () => {
      const { userEvent } = await import('vitest/browser');
      const harness = await createFixture(withColumn('category', { facet: true }));

      await userEvent.click(harness.getButton('category') as HTMLElement);
      await userEvent.click(harness.getValueElements('category')[0]);
      await settle(harness.element);

      expect(harness.names).toEqual(['Cheddar', 'Milk']);
      expect(harness.getItems('category').map(({ checked }) => checked)).toEqual([true, false, false]);
      expect(harness.getValueElements('category').map(item => !!item.shadowRoot?.querySelector('.checkmark'))).toEqual([true, false, false]);
    });

    it('should keep the rows that have any of several chosen values', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      await harness.selectValue('category', 'Dairy');
      await harness.selectValue('category', 'Fungi');

      expect(harness.names).toEqual(['Cheddar', 'Milk', 'Truffle']);
      expect(harness.getItems('category').map(({ checked }) => checked)).toEqual([true, false, true]);
    });

    it('should stop filtering by a value when it is chosen again', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      await harness.selectValue('category', 'Dairy');
      await harness.selectValue('category', 'Fungi');
      await harness.selectValue('category', 'Dairy');
      expect(harness.names).toEqual(['Truffle']);

      await harness.selectValue('category', 'Fungi');
      expect(harness.names.length).toBe(5);
    });

    it('should match any item of an array value and leave out rows without values', async () => {
      const harness = await createFixture([...baseColumns, tagsColumn]);

      await harness.selectValue('tags', 'rare');
      await harness.selectValue('tags', 'sweet');

      expect(harness.names).toEqual(['Apple', 'Truffle']);

      await harness.selectValue('tags', 'rare');
      await harness.selectValue('tags', 'sweet');
      await harness.selectValue('tags', 'aged');

      expect(harness.names).toEqual(['Cheddar', 'Truffle']);
    });

    it('should filter dates by their value', async () => {
      const harness = await createFixture([...baseColumns, releasedColumn]);

      await harness.selectValue('released', PRODUCTS[0].released.toLocaleDateString());

      expect(harness.names).toEqual(['Apple', 'Banana']);
    });

    it('should leave the filter function field alone', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      await harness.selectValue('category', 'Dairy');

      expect(harness.root.querySelector<HTMLInputElement>('input[name="filter-category"]')?.value).toBe('');
    });

    it('should combine the chosen values with the filter function filter of the column', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      await harness.typeFilter('category', 'F');
      await harness.selectValue('category', 'Fungi');
      expect(harness.names).toEqual(['Truffle']);

      await harness.selectValue('category', 'Fruit');
      expect(harness.names).toEqual(['Apple', 'Banana', 'Truffle']);

      await harness.typeFilter('category', 'Fru');
      expect(harness.names).toEqual(['Apple', 'Banana']);
    });

    it('should keep the chosen values when the filter function changes', async () => {
      const harness = await createFixture(withColumn('category', { facet: true, filter: [filterFn_includesString, filterFn_equals] }));

      await harness.selectValue('category', 'Dairy');
      harness.getMenu('category')?.querySelectorAll<HTMLElement>('forge-dropdown-menu-item-radio:not(.facet-value)')[1].click();
      await settle(harness.element);

      expect(harness.names).toEqual(['Cheddar', 'Milk']);
      expect(harness.getItems('category')[0].checked).toBe(true);
    });

    it('should combine the chosen values of several columns', async () => {
      const columns = baseColumns.map(column => ({ ...column, facet: column.id !== 'price' }));
      const harness = await createFixture(columns);

      await harness.selectValue('category', 'Dairy');
      await harness.selectValue('category', 'Fruit');
      await harness.selectValue('name', 'Apple');
      await harness.selectValue('name', 'Milk');

      expect(harness.names).toEqual(['Apple', 'Milk']);
    });

    it('should combine the chosen values with the global filter', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      await harness.selectValue('category', 'Dairy');
      await harness.selectValue('category', 'Fruit');
      harness.element.globalFilter('an');
      await settle(harness.element);

      expect(harness.names).toEqual(['Banana']);
    });
  });

  describe('manual filtering', () => {
    const facetSource: FacetSource = {
      uniqueValues: () => [
        ['Fruit', 2],
        ['Dairy', 2],
        ['Fungi', 1]
      ]
    };

    it('should not filter the rows, and report the chosen values in the filter event', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }), { manual: true, facetSource });
      const filters: unknown[] = [];
      harness.element.addEventListener('forge-data-table-filter', evt => filters.push(evt.detail));

      await harness.selectValue('category', 'Dairy');
      await harness.selectValue('category', 'Fungi');

      expect(harness.names.length).toBe(5);
      expect(filters.at(-1)).toEqual([{ id: '__facet__:category', value: ['Dairy', 'Fungi'] }]);
    });

    it('should report the chosen values with the filter function filters', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }), { manual: true, facetSource });
      const filters: unknown[] = [];
      harness.element.addEventListener('forge-data-table-filter', evt => filters.push(evt.detail));

      await harness.typeFilter('category', 'F');
      await harness.selectValue('category', 'Dairy');

      expect(filters.at(-1)).toEqual([
        { id: 'category', value: 'F' },
        { id: '__facet__:category', value: ['Dairy'] }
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
    });

    it('should return the facets of a column that has no facet option', async () => {
      const harness = await createFixture(baseColumns);

      expect(harness.element.getColumnFacets('category')?.values.map(({ label, count }) => [label, count])).toEqual([
        ['Dairy', 2],
        ['Fruit', 2],
        ['Fungi', 1]
      ]);
    });

    it('should return the rows that the filters leave, including the filter function filter of the column', async () => {
      const harness = await createFixture(baseColumns);

      await harness.typeFilter('category', 'Dairy');

      expect(harness.element.getColumnFacets('category')?.rows.map(row => row.name)).toEqual(['Cheddar', 'Milk']);
      expect(harness.element.getColumnFacets('name')?.rows.map(row => row.name)).toEqual(['Cheddar', 'Milk']);
    });

    it('should return the rows that the values chosen for other columns leave', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      await harness.selectValue('category', 'Dairy');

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
    });

    it('should apply the column filters and chosen values but not the global filter to the global facets', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      await harness.typeFilter('name', 'e');
      await harness.selectValue('category', 'Dairy');
      harness.element.globalFilter('Milk');
      await settle(harness.element);

      expect(harness.element.getGlobalFacets()?.rows.map(row => row.name)).toEqual(['Cheddar']);
    });
  });

  describe('facet source', () => {
    it('should use the unique values that the facet source supplies', async () => {
      const facetSource: FacetSource = {
        uniqueValues: columnId =>
          columnId === 'category'
            ? [
                ['Remote', 40],
                ['Other', 2]
              ]
            : undefined
      };
      const columns = baseColumns.map(column => ({ ...column, facet: column.id === 'category' }));
      const harness = await createFixture(columns, { facetSource });

      expect(harness.getItems('category').map(({ label, count }) => [label, count])).toEqual([
        ['Remote', '40'],
        ['Other', '2']
      ]);
    });

    it('should use the facets of the table for columns that the facet source leaves out', async () => {
      const facetSource: FacetSource = { uniqueValues: () => undefined };
      const harness = await createFixture(withColumn('category', { facet: true }), { facetSource });

      expect(harness.getLabels('category')).toEqual(['Dairy', 'Fruit', 'Fungi']);
    });

    it('should supply the global facets with the id __global__', async () => {
      const facetSource: FacetSource = { uniqueValues: columnId => (columnId === '__global__' ? [['everything', 9]] : undefined) };
      const harness = await createFixture(baseColumns, { facetSource });

      expect(harness.element.getGlobalFacets()?.values.map(({ value, count }) => [value, count])).toEqual([['everything', 9]]);
    });

    it('should read the latest facet source when it changes', async () => {
      const harness = await createFixture(withColumn('category', { facet: true }));

      harness.element.facetSource = { uniqueValues: columnId => (columnId === 'category' ? [['Later', 1]] : undefined) };
      await settle(harness.element);

      expect(harness.getLabels('category')).toEqual(['Later']);
    });
  });

  describe('min and max', () => {
    it('should give the lowest and highest value of a numeric column', async () => {
      const harness = await createFixture(baseColumns);

      expect(harness.element.getColumnFacets('price')?.minMax).toEqual([1, 120]);
    });

    it('should give the dates of a column as times', async () => {
      const harness = await createFixture([...baseColumns, releasedColumn]);

      expect(harness.element.getColumnFacets('released')?.minMax).toEqual([new Date(2024, 0, 1).getTime(), new Date(2024, 11, 1).getTime()]);
    });

    it('should be undefined for a column without numbers', async () => {
      const harness = await createFixture(baseColumns);

      expect(harness.element.getColumnFacets('category')?.minMax).toBeUndefined();
    });

    it('should follow the rows the other filters leave', async () => {
      const harness = await createFixture(baseColumns);

      await harness.typeFilter('category', 'Dairy');

      expect(harness.element.getColumnFacets('price')?.minMax).toEqual([3, 12]);
    });

    it('should use the range that the facet source supplies', async () => {
      const facetSource: FacetSource = { minMax: columnId => (columnId === 'price' ? [0, 1000] : undefined) };
      const harness = await createFixture(baseColumns, { facetSource });

      expect(harness.element.getColumnFacets('price')?.minMax).toEqual([0, 1000]);
    });

    it('should not report the range of a page in server mode unless the facet source supplies it', async () => {
      const harness = await createFixture(baseColumns, { manual: true });

      expect(harness.element.getColumnFacets('price')?.minMax).toBeUndefined();
    });
  });
});
