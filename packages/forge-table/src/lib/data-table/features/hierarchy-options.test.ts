import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-lit';
import '../data-table.js';
import type { ColumnDef, DataTableElement } from '../data-table.js';

interface Node {
  id: string;
  name: string;
  children?: Node[];
}

const NODES: Node[] = [
  {
    id: 'a',
    name: 'Alpha',
    children: [
      { id: 'a1', name: 'Apple' },
      { id: 'a2', name: 'Avocado' }
    ]
  },
  { id: 'b', name: 'Beta', children: [{ id: 'b1', name: 'Banana' }] },
  { id: 'c', name: 'Gamma' },
  { id: 'd', name: 'Delta' }
];

const COLUMNS: ColumnDef<Node>[] = [{ id: 'name', header: 'Name', property: 'name' }];

const settle = async (element: DataTableElement<Node>): Promise<void> => {
  await element.updateComplete;
  await new Promise(resolve => setTimeout(resolve));
  await element.updateComplete;
};

interface FixtureOptions {
  subRowSelection?: boolean;
  paginate?: boolean;
  paginateExpandedRows?: boolean;
  filterFromLeafRows?: boolean;
  maxLeafRowFilterDepth?: number;
}

const createFixture = async ({
  subRowSelection = true,
  paginate = false,
  paginateExpandedRows = true,
  filterFromLeafRows = false,
  maxLeafRowFilterDepth
}: FixtureOptions = {}): Promise<DataTableElement<Node>> => {
  const screen = render(html`
    <forge-data-table
      .data=${NODES}
      .columns=${COLUMNS}
      .getSubRows=${(node: Node) => node.children}
      .getRowId=${(node: Node) => node.id}
      .rowSelection=${'multiple'}
      .filterable=${true}
      .subRowSelection=${subRowSelection}
      .paginate=${paginate}
      .paginateExpandedRows=${paginateExpandedRows}
      .filterFromLeafRows=${filterFromLeafRows}
      .maxLeafRowFilterDepth=${maxLeafRowFilterDepth}></forge-data-table>
  `);
  const element = screen.container.querySelector('forge-data-table') as DataTableElement<Node>;
  await settle(element);
  return element;
};

const getNames = (element: DataTableElement<Node>): string[] =>
  Array.from(element.shadowRoot?.querySelectorAll('tbody:not(.empty-tbody) tr td:last-child') ?? []).map(cell => cell.textContent?.trim() ?? '');

const expand = async (element: DataTableElement<Node>, rowId: string): Promise<void> => {
  element.getRow(rowId)?.toggleExpanded(true);
  await settle(element);
};

describe('Hierarchical row options', () => {
  describe('subRowSelection', () => {
    it('should select the sub rows of a selected row by default', async () => {
      const element = await createFixture();

      element.getRow('a')?.toggleSelected(true);
      await settle(element);

      expect(element.getRow('a1')?.getIsSelected()).toBe(true);
      expect(element.getRow('a2')?.getIsSelected()).toBe(true);
    });

    it('should leave the sub rows alone when it is false', async () => {
      const element = await createFixture({ subRowSelection: false });

      element.getRow('a')?.toggleSelected(true);
      await settle(element);

      expect(element.getRow('a')?.getIsSelected()).toBe(true);
      expect(element.getRow('a1')?.getIsSelected()).toBe(false);
    });

    it('should apply a change made after the first render', async () => {
      const element = await createFixture();

      element.subRowSelection = false;
      await settle(element);
      element.getRow('b')?.toggleSelected(true);
      await settle(element);

      expect(element.getRow('b1')?.getIsSelected()).toBe(false);
    });
  });

  describe('paginateExpandedRows', () => {
    it('should count expanded sub rows toward the page size by default', async () => {
      const element = await createFixture({ paginate: true });
      const paginator = document.createElement('forge-paginator');
      paginator.setAttribute('slot', 'paginator');
      paginator.setAttribute('page-size', '3');
      element.append(paginator);
      await settle(element);

      await expand(element, 'a');

      expect(getNames(element)).toEqual(['Alpha', 'Apple', 'Avocado']);
    });

    it('should keep the top level rows of a page and add the expanded sub rows when it is false', async () => {
      const element = await createFixture({ paginate: true, paginateExpandedRows: false });
      const paginator = document.createElement('forge-paginator');
      paginator.setAttribute('slot', 'paginator');
      paginator.setAttribute('page-size', '3');
      element.append(paginator);
      await settle(element);

      await expand(element, 'a');

      expect(getNames(element)).toEqual(['Alpha', 'Apple', 'Avocado', 'Beta', 'Gamma']);
    });
  });

  describe('paginateExpandedRows changes', () => {
    it('should apply a change made after the first render', async () => {
      const element = await createFixture({ paginate: true });
      const paginator = document.createElement('forge-paginator');
      paginator.setAttribute('slot', 'paginator');
      paginator.setAttribute('page-size', '3');
      element.append(paginator);
      await settle(element);
      await expand(element, 'a');

      element.paginateExpandedRows = false;
      await settle(element);

      expect(getNames(element)).toEqual(['Alpha', 'Apple', 'Avocado', 'Beta', 'Gamma']);
    });
  });

  describe('filterFromLeafRows', () => {
    it('should drop a parent that does not match, with its sub rows, by default', async () => {
      const element = await createFixture();
      element.globalFilter('Avocado');
      await settle(element);

      expect(getNames(element)).toEqual([]);
    });

    it('should keep a parent whose sub row matches when it is true', async () => {
      const element = await createFixture({ filterFromLeafRows: true });
      element.globalFilter('Avocado');
      await settle(element);
      await expand(element, 'a');

      expect(getNames(element)).toEqual(['Alpha', 'Avocado']);
    });

    it('should apply a change made after the first render', async () => {
      const element = await createFixture();
      element.globalFilter('Avocado');
      await settle(element);

      element.filterFromLeafRows = true;
      await settle(element);
      await expand(element, 'a');

      expect(getNames(element)).toEqual(['Alpha', 'Avocado']);
    });

    it('should not look past maxLeafRowFilterDepth', async () => {
      const element = await createFixture({ filterFromLeafRows: true, maxLeafRowFilterDepth: 0 });
      element.globalFilter('Avocado');
      await settle(element);

      expect(getNames(element)).toEqual([]);
    });
  });
});
