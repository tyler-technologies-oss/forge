import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-lit';
import '../data-table.js';
import type { ColumnDef, DataTableElement } from '../data-table.js';

interface Entry {
  name: string;
  rank?: number;
}

const ENTRIES: Entry[] = [{ name: 'Alice', rank: 2 }, { name: 'Bob' }, { name: 'Charlie', rank: 1 }, { name: 'Dana', rank: 3 }];

const settle = async (element: DataTableElement<Entry>): Promise<void> => {
  await element.updateComplete;
  await new Promise(resolve => setTimeout(resolve));
  await element.updateComplete;
};

const createFixture = async (rankColumn: Partial<ColumnDef<Entry>>, sortDescFirst?: boolean): Promise<DataTableElement<Entry>> => {
  const columns: ColumnDef<Entry>[] = [
    { id: 'name', header: 'Name', accessor: 'name' },
    { id: 'rank', header: 'Rank', accessor: 'rank', ...rankColumn }
  ];
  const screen = render(html` <forge-data-table .data=${ENTRIES} .columns=${columns} .sortable=${true} .sortDescFirst=${sortDescFirst}></forge-data-table> `);
  const element = screen.container.querySelector('forge-data-table') as DataTableElement<Entry>;
  await settle(element);
  return element;
};

const sortRank = async (element: DataTableElement<Entry>, direction: 'ascending' | 'descending'): Promise<void> => {
  const header = element.shadowRoot?.querySelector('thead th[data-column-id="rank"]') as HTMLElement;
  const content = header.querySelector('.cell-content') as HTMLElement;
  for (let i = 0; i < 3 && header.getAttribute('aria-sort') !== direction; i++) {
    content.click();
    await settle(element);
  }
};

const getNames = (element: DataTableElement<Entry>): string[] =>
  Array.from(element.shadowRoot?.querySelectorAll('tbody:not(.empty-tbody) tr td:first-child') ?? []).map(cell => cell.textContent?.trim() ?? '');

describe('Column sorting options', () => {
  describe('sortUndefined', () => {
    it('should sort undefined values last when ascending by default', async () => {
      const element = await createFixture({});

      await sortRank(element, 'ascending');

      expect(getNames(element)).toEqual(['Charlie', 'Alice', 'Dana', 'Bob']);
    });

    it('should sort undefined values first when ascending and set to -1', async () => {
      const element = await createFixture({ sortUndefined: -1 });

      await sortRank(element, 'ascending');

      expect(getNames(element)).toEqual(['Bob', 'Charlie', 'Alice', 'Dana']);
    });

    it('should sort undefined values last when descending and set to -1', async () => {
      const element = await createFixture({ sortUndefined: -1 });

      await sortRank(element, 'descending');

      expect(getNames(element)).toEqual(['Dana', 'Alice', 'Charlie', 'Bob']);
    });

    it('should keep undefined values first when descending and set to first', async () => {
      const element = await createFixture({ sortUndefined: 'first' });

      await sortRank(element, 'descending');

      expect(getNames(element)).toEqual(['Bob', 'Dana', 'Alice', 'Charlie']);
    });

    it('should keep undefined values last when descending and set to last', async () => {
      const element = await createFixture({ sortUndefined: 'last' });

      await sortRank(element, 'descending');

      expect(getNames(element)).toEqual(['Dana', 'Alice', 'Charlie', 'Bob']);
    });
  });

  describe('sortDescFirst', () => {
    const clickHeader = async (element: DataTableElement<Entry>, columnId: string): Promise<string | null> => {
      const header = element.shadowRoot?.querySelector(`thead th[data-column-id="${columnId}"]`) as HTMLElement;
      (header.querySelector('.cell-content') as HTMLElement).click();
      await settle(element);
      return header.getAttribute('aria-sort');
    };

    it('should sort numbers descending first and text ascending first when it is unset', async () => {
      const element = await createFixture({});

      expect(await clickHeader(element, 'rank')).toBe('descending');
      expect(await clickHeader(element, 'name')).toBe('ascending');
    });

    it('should sort ascending first when the column sets it to false', async () => {
      const element = await createFixture({ sortDescFirst: false });

      expect(await clickHeader(element, 'rank')).toBe('ascending');
    });

    it('should sort descending first when the table sets it', async () => {
      const element = await createFixture({}, true);

      expect(await clickHeader(element, 'name')).toBe('descending');
    });

    it('should sort ascending first when the table sets it to false', async () => {
      const element = await createFixture({}, false);

      expect(await clickHeader(element, 'rank')).toBe('ascending');
    });

    it('should prefer the column over the table', async () => {
      const element = await createFixture({ sortDescFirst: false }, true);

      expect(await clickHeader(element, 'rank')).toBe('ascending');
    });
  });

  describe('invertSorting', () => {
    it('should show the highest values first when ascending', async () => {
      const element = await createFixture({ invertSorting: true, sortUndefined: 'last' });

      await sortRank(element, 'ascending');

      expect(getNames(element)).toEqual(['Dana', 'Alice', 'Charlie', 'Bob']);
    });

    it('should show the lowest values first when descending', async () => {
      const element = await createFixture({ invertSorting: true, sortUndefined: 'last' });

      await sortRank(element, 'descending');

      expect(getNames(element)).toEqual(['Charlie', 'Alice', 'Dana', 'Bob']);
    });

    it('should invert where undefined values go with the default sortUndefined', async () => {
      const element = await createFixture({ invertSorting: true });

      await sortRank(element, 'ascending');

      expect(getNames(element)).toEqual(['Bob', 'Dana', 'Alice', 'Charlie']);
    });
  });
});
