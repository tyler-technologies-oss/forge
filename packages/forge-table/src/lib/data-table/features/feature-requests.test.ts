import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-lit';
import '../../search/search.js';
import '../../tool-panel/tool-panel.js';
import '../../toolbar/toolbar.js';
import '../data-table.js';
import type { ColumnDef, DataTableElement } from '../data-table.js';
import { releaseTableFeatures, requestTableFeatures, getRequestedFeatures } from './feature-requests.js';

interface Person {
  id: number;
  name: string;
  age: number;
}

const DATA: Person[] = [
  { id: 1, name: 'Alice', age: 30 },
  { id: 2, name: 'Bob', age: 25 }
];

const COLUMNS: ColumnDef<Person>[] = [
  { id: 'name', header: 'Name', property: 'name', renamable: true },
  { id: 'age', header: 'Age', property: 'age' }
];

type AnyTable = Record<string, unknown> & { getAllLeafColumns(): Array<Record<string, unknown>> };

const renderPage = async (markup: ReturnType<typeof html>): Promise<DataTableElement<Person>> => {
  const screen = render(markup);
  const table = screen.container.querySelector('forge-data-table') as unknown as DataTableElement<Person>;
  await table.updateComplete;
  await new Promise(resolve => requestAnimationFrame(resolve));
  await table.updateComplete;
  return table;
};

const getTable = (element: DataTableElement<Person>): AnyTable =>
  (element.shadowRoot?.querySelector('forge-data-table-column-menu') as unknown as { table: AnyTable }).table;

const has = (target: Record<string, unknown>, api: string): boolean => typeof target[api] === 'function';

describe('Feature requests', () => {
  it('should not register any optional feature for a table nothing works with', async () => {
    const element = await renderPage(html`<forge-data-table id="table" .data=${DATA} .columns=${COLUMNS}></forge-data-table>`);
    const table = getTable(element);

    expect(has(table, 'getVisibleLeafColumns')).toBe(false);
    expect(has(table, 'setColumnOrder')).toBe(false);
    expect(has(table.getAllLeafColumns()[0], 'getCanFilter')).toBe(false);
    expect(has(table.getAllLeafColumns()[0], 'getCanSort')).toBe(false);
    expect(has(table.getAllLeafColumns()[0], 'getIsPinned')).toBe(false);
    expect(has(table.getAllLeafColumns()[0], 'getSize')).toBe(false);
  });

  it('should register visibility when a toolbar with the columns feature is connected', async () => {
    const element = await renderPage(html`
      <forge-data-table-toolbar table="table" features="columns"></forge-data-table-toolbar>
      <forge-data-table id="table" .data=${DATA} .columns=${COLUMNS}></forge-data-table>
    `);

    expect(has(getTable(element), 'getVisibleLeafColumns')).toBe(true);
  });

  it('should not register visibility for a toolbar without the columns feature', async () => {
    const element = await renderPage(html`
      <forge-data-table-toolbar table="table" features="export,print"></forge-data-table-toolbar>
      <forge-data-table id="table" .data=${DATA} .columns=${COLUMNS}></forge-data-table>
    `);

    expect(has(getTable(element), 'getVisibleLeafColumns')).toBe(false);
  });

  it('should register visibility and ordering when a tool panel is connected', async () => {
    const element = await renderPage(html`
      <forge-data-table-tool-panel table="table"></forge-data-table-tool-panel>
      <forge-data-table id="table" .data=${DATA} .columns=${COLUMNS}></forge-data-table>
    `);
    const table = getTable(element);

    expect(has(table, 'getVisibleLeafColumns')).toBe(true);
    expect(has(table, 'setColumnOrder')).toBe(true);
  });

  it('should register filtering when a search field is connected', async () => {
    const element = await renderPage(html`
      <forge-data-table-search table="table"></forge-data-table-search>
      <forge-data-table id="table" .data=${DATA} .columns=${COLUMNS}></forge-data-table>
    `);

    expect(has(getTable(element).getAllLeafColumns()[0], 'getCanFilter')).toBe(true);
  });

  it('should keep the features registered when the companion is removed', async () => {
    const element = await renderPage(html`
      <forge-data-table-search table="table"></forge-data-table-search>
      <forge-data-table id="table" .data=${DATA} .columns=${COLUMNS}></forge-data-table>
    `);

    element.ownerDocument.querySelector('forge-data-table-search')?.remove();
    element.requestUpdate();
    await element.updateComplete;

    expect(has(getTable(element).getAllLeafColumns()[0], 'getCanFilter')).toBe(true);
  });

  describe('the request registry', () => {
    const ownerA = {};
    const ownerB = {};
    const target = (): { requestUpdate: () => void; updates: number } => {
      const state = { updates: 0, requestUpdate: () => (state.updates += 1) };
      return state;
    };

    it('should union the features that different owners requested', () => {
      const table = target();
      requestTableFeatures(table, ownerA, ['filtering']);
      requestTableFeatures(table, ownerB, ['visibility', 'ordering']);

      expect([...getRequestedFeatures(table)].sort()).toEqual(['filtering', 'ordering', 'visibility']);
    });

    it('should replace what an owner requested before', () => {
      const table = target();
      requestTableFeatures(table, ownerA, ['filtering']);
      requestTableFeatures(table, ownerA, ['visibility']);

      expect([...getRequestedFeatures(table)]).toEqual(['visibility']);
    });

    it('should forget the features of an owner when they are released', () => {
      const table = target();
      requestTableFeatures(table, ownerA, ['filtering']);
      releaseTableFeatures(table, ownerA);

      expect(getRequestedFeatures(table).size).toBe(0);
    });

    it('should update the table only when the request changes', () => {
      const table = target();
      requestTableFeatures(table, ownerA, ['filtering']);
      requestTableFeatures(table, ownerA, ['filtering']);

      expect(table.updates).toBe(1);
    });
  });
});
