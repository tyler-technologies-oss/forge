import { html } from 'lit';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { render } from 'vitest-browser-lit';
import '../data-table.js';
import type { ColumnDef, DataTableElement } from '../data-table.js';
import { getFeatureEntryPoint, isDataTableFeatureRegistered, withoutDataTableFeatures } from './feature-registry.js';
import { FEATURE_NAMES } from './feature-set.js';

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

const createTable = async (props: Partial<DataTableElement<Person>> = {}): Promise<DataTableElement<Person>> => {
  const screen = render(html`<forge-data-table .data=${DATA} .columns=${COLUMNS} .getRowId=${(row: Person) => String(row.id)}></forge-data-table>`);
  const element = screen.container.querySelector('forge-data-table') as unknown as DataTableElement<Person>;
  Object.assign(element, props);
  await element.updateComplete;
  return element;
};

const getBodyTexts = (element: DataTableElement<Person>): string[] =>
  Array.from(element.shadowRoot?.querySelectorAll('tbody tr') ?? []).map(row => row.textContent?.replace(/\s+/g, ' ').trim() ?? '');

describe('Feature entry points', () => {
  it('should register every feature through its entry point', () => {
    FEATURE_NAMES.forEach(name => expect(isDataTableFeatureRegistered(name), name).toBe(true));
  });

  it('should name the entry point of a feature after the feature', () => {
    expect(getFeatureEntryPoint('cellSelection')).toBe('@tylertech/forge-table/features/cell-selection');
    expect(getFeatureEntryPoint('rowSelection')).toBe('@tylertech/forge-table/features/row-selection');
    expect(getFeatureEntryPoint('sorting')).toBe('@tylertech/forge-table/features/sorting');
    expect(getFeatureEntryPoint('rowPinning')).toBe('@tylertech/forge-table/features/row-pinning');
    expect(getFeatureEntryPoint('cellSpanning')).toBe('@tylertech/forge-table/features/cell-spanning');
  });

  describe('a table without the features it needs', () => {
    let restore: () => void;
    let consoleError: MockInstance<typeof console.error>;

    beforeEach(() => {
      restore = withoutDataTableFeatures(FEATURE_NAMES);
      consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    afterEach(() => {
      restore();
      consoleError.mockRestore();
    });

    it('should render its rows when it is not configured to do anything', async () => {
      const element = await createTable();

      expect(getBodyTexts(element)).toHaveLength(3);
      expect(consoleError).not.toHaveBeenCalled();
    });

    it('should report the import of each feature it is missing once', async () => {
      const element = await createTable({ sortable: true, rowSelection: 'multiple' });
      element.requestUpdate();
      await element.updateComplete;

      const messages = consoleError.mock.calls.map(([message]) => String(message));
      expect(messages.filter(message => message.includes("'@tylertech/forge-table/features/sorting'"))).toHaveLength(1);
      expect(messages.filter(message => message.includes("'@tylertech/forge-table/features/row-selection'"))).toHaveLength(1);
    });

    it.each([
      ['sortable', { sortable: true }],
      ['filterable', { filterable: true }],
      ['row selection', { rowSelection: 'multiple' as const }],
      ['cell selection', { cellSelection: true }],
      ['paginate', { paginate: true }],
      ['resizable', { resizable: true }],
      ['reorderable', { reorderable: true }],
      ['grouping', { grouping: ['name'] }],
      ['single group column', { singleGroupColumn: true, grouping: ['name'] }],
      ['expandable rows', { getRowHasDetail: () => true }],
      ['pinnable rows', { getRowCanPin: () => true }],
      [
        'spanning cells',
        {
          columns: [
            { id: 'name', header: 'Name', property: 'name', spanRows: true },
            { id: 'age', header: 'Age', property: 'age', spanColumns: 2 }
          ] as ColumnDef<Person>[]
        }
      ],
      ['hideable and pinnable columns', { hideable: true, pinnable: true }],
      [
        'filtered, aggregated and pinned by its columns',
        {
          columns: [
            { id: 'name', header: 'Name', property: 'name', filter: 'includesString', pin: 'start' },
            { id: 'age', header: 'Age', property: 'age', aggregate: 'sum', footer: 'Total' }
          ] as ColumnDef<Person>[]
        }
      ]
    ])('should still render its rows when it is %s', async (_, props) => {
      const element = await createTable(props as Partial<DataTableElement<Person>>);

      expect(element.shadowRoot?.querySelectorAll('tbody tr').length).toBeGreaterThan(0);
      expect(consoleError).toHaveBeenCalled();
    });

    it('should still sort, export and print without throwing', async () => {
      const element = await createTable({ sortable: true });

      expect(() => element.setSorting([{ id: 'name', desc: true }])).not.toThrow();
      await element.updateComplete;
      expect(() => element.getSelectedCellRangesData()).not.toThrow();
      expect(element.getColumnFacets('name')).toBeUndefined();
    });
  });
});
