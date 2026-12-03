import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-lit';
import '../data-table.js';
import type { ColumnDef, DataTableElement } from '../data-table.js';

interface Item {
  id: number;
  name: string;
  description: string;
  code: string;
}

const CONTAINER_WIDTH = 900;
const CONTAINER_HEIGHT = 300;
const ROW_COUNT = 20;
const PIXEL_TOLERANCE = 1;

const frames = async (element: DataTableElement<Item>, count = 3): Promise<void> => {
  for (let i = 0; i < count; i++) {
    await new Promise(resolve => requestAnimationFrame(resolve));
    await element.updateComplete;
  }
};

const items: Item[] = Array.from({ length: ROW_COUNT }, (_, id) => ({
  id,
  name: `Name ${id}`,
  description: id % 2 ? 'A considerably longer description that needs more room' : 'Short',
  code: `C${id}`
}));

const columns: ColumnDef<Item>[] = [
  { id: 'name', header: 'Name', accessor: 'name' },
  { id: 'description', header: 'Description', accessor: 'description' },
  { id: 'code', header: 'Code', accessor: 'code' }
];

const createFixture = async (overrides: Partial<Record<'virtualized' | 'rowSelection' | 'resizable', unknown>> = {}): Promise<DataTableElement<Item>> => {
  const screen = render(html`
    <div>
      <forge-data-table
        .data=${items}
        .columns=${columns}
        .virtualized=${overrides.virtualized ?? true}
        .rowSelection=${overrides.rowSelection ?? 'off'}
        .resizable=${overrides.resizable ?? false}
        .getRowId=${(item: Item) => String(item.id)}></forge-data-table>
    </div>
  `);
  const element = screen.container.querySelector('forge-data-table') as DataTableElement<Item>;
  await element.updateComplete;
  const container = element.shadowRoot?.querySelector('.table-container') as HTMLElement;
  container.style.width = `${CONTAINER_WIDTH}px`;
  container.style.height = `${CONTAINER_HEIGHT}px`;
  await frames(element);
  return element;
};

const getRects = (cells: NodeListOf<Element>): { left: number; width: number }[] =>
  Array.from(cells).map(cell => {
    const { left, width } = cell.getBoundingClientRect();
    return { left, width };
  });

describe('Virtualized row alignment', () => {
  [
    { name: 'default', options: {} },
    { name: 'row selection', options: { rowSelection: 'multiple' } },
    { name: 'resizable', options: { resizable: true } },
    { name: 'not virtualized', options: { virtualized: false } }
  ].forEach(({ name, options }) => {
    it(`should align body cells with their header cells when ${name}`, async () => {
      const element = await createFixture(options);
      const headers = getRects(element.shadowRoot?.querySelectorAll('thead tr:last-child > th') as NodeListOf<Element>);
      const rows = Array.from(element.shadowRoot?.querySelectorAll('tbody tr') ?? []);

      expect(rows.length).toBeGreaterThan(1);
      rows.forEach(row => {
        const cells = getRects(row.querySelectorAll(':scope > td, :scope > th'));
        expect(cells).toHaveLength(headers.length);
        cells.forEach((cell, index) => {
          expect(Math.abs(cell.left - headers[index].left)).toBeLessThanOrEqual(PIXEL_TOLERANCE);
          expect(Math.abs(cell.width - headers[index].width)).toBeLessThanOrEqual(PIXEL_TOLERANCE);
        });
      });
    });
  });
});
