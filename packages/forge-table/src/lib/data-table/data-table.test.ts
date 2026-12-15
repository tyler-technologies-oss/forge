/* eslint-disable camelcase -- TanStack exports its built-in filter functions with underscores */
import {
  constructAggregationFn,
  filterFn_arrHas,
  filterFn_arrIncludes,
  filterFn_arrIncludesAll,
  filterFn_arrIncludesSome,
  filterFn_equals,
  filterFn_equalsString,
  filterFn_inDateRange,
  filterFn_inNumberRange,
  filterFn_includesString,
  filterFn_startsWith,
  filterFn_weakEquals
} from '@tanstack/lit-table';
import type { CellSelectionRange, CellSelectionState, ColumnFiltersState, SortingState, ColumnVisibilityState } from '@tanstack/lit-table';
import { CurrencyFormatter, LiveAnnouncer, NumberFormatter } from '@tylertech/forge-core';
import { html } from 'lit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-lit';
import { cdp, userEvent } from 'vitest/browser';
import { getTableAccessibility } from '../../testing/accessibility.js';
import './data-table.js';
import type { ColumnDef, ColumnFilter, DataTableElement } from './data-table.js';
import { actionCell, badgeCell, meterCell, ratingCell, registerFilterFns } from './data-table.js';
import { dataTableFilterFns } from './features/filter-fn.js';
import { fuzzyFilter } from './features/fuzzy/index.js';
import {
  filterFn_arrIncludesSome as arrIncludesSome,
  filterFn_inDateRange as inDateRange,
  filterFn_inNumberRange as inNumberRange
} from './features/filter-fns.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace NodeJS {
    interface ProcessEnv {
      NODE_ENV: 'development' | 'production';
    }
  }
}

if (!globalThis.process) {
  globalThis.process = { env: { NODE_ENV: 'production' } } as NodeJS.Process;
}

interface TestData {
  id: number;
  name: string;
  age: number;
  email: string;
}

const TEST_DATA: TestData[] = [
  { id: 1, name: 'Alice', age: 30, email: 'alice@example.com' },
  { id: 2, name: 'Bob', age: 25, email: 'bob@example.com' },
  { id: 3, name: 'Charlie', age: 35, email: 'charlie@example.com' }
];

const VIRTUALIZED_HEIGHT = 400;

const TEST_COLUMNS: ColumnDef<TestData>[] = [
  { id: 'id', header: 'ID', accessor: 'id' },
  { id: 'name', header: 'Name', accessor: 'name' },
  { id: 'age', header: 'Age', accessor: 'age' },
  { id: 'email', header: 'Email', accessor: 'email' }
];

async function settle(element: DataTableElement<TestData>): Promise<void> {
  await element.updateComplete;
  await new Promise(resolve => setTimeout(resolve));
  await element.updateComplete;
}

async function constrainHeight(element: DataTableElement<TestData>): Promise<void> {
  (element.shadowRoot?.querySelector('.table-container') as HTMLElement).style.height = `${VIRTUALIZED_HEIGHT}px`;
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  await settle(element);
}

class DataTableHarness {
  constructor(public element: DataTableElement<TestData>) {}

  public async setData(data: TestData[]): Promise<void> {
    this.element.data = data;
    await settle(this.element);
  }

  public get shadowRoot(): ShadowRoot {
    return this.element.shadowRoot as ShadowRoot;
  }

  public get tableElement(): HTMLTableElement | null {
    return this.shadowRoot.querySelector('table');
  }

  public get theadElement(): HTMLTableSectionElement | null {
    return this.shadowRoot.querySelector('thead');
  }

  public get tbodyElement(): HTMLTableSectionElement | null {
    return this.shadowRoot.querySelector('tbody');
  }

  public get tfootElement(): HTMLTableSectionElement | null {
    return this.shadowRoot.querySelector('tfoot');
  }

  public get headerRows(): HTMLTableRowElement[] {
    return Array.from(this.shadowRoot.querySelectorAll('thead tr'));
  }

  public get headerCells(): HTMLTableCellElement[] {
    return Array.from(this.shadowRoot.querySelectorAll('thead th'));
  }

  public get bodyRows(): HTMLTableRowElement[] {
    return Array.from(this.shadowRoot.querySelectorAll('tbody:not(.empty-tbody) tr'));
  }

  public get bodyCells(): HTMLTableCellElement[] {
    return Array.from(this.shadowRoot.querySelectorAll('tbody:not(.empty-tbody) td'));
  }

  public get footerCells(): HTMLTableCellElement[] {
    return Array.from(this.shadowRoot.querySelectorAll('tfoot th'));
  }

  public get resizers(): HTMLElement[] {
    return Array.from(this.shadowRoot.querySelectorAll('.resizer'));
  }

  public get emptyState(): HTMLElement | null {
    return this.shadowRoot.querySelector('.empty-state');
  }

  public get emptyStateMessage(): string | undefined {
    return this.emptyState?.querySelector('.empty-state-message')?.textContent?.trim();
  }

  public get clearFiltersButton(): HTMLElement | null {
    return this.emptyState?.querySelector('forge-button') ?? null;
  }

  public get filterInputs(): HTMLInputElement[] {
    return Array.from(this.shadowRoot.querySelectorAll('.filter-container input'));
  }

  public get selectColumnCheckboxes(): HTMLElement[] {
    return Array.from(this.shadowRoot.querySelectorAll('.select-column forge-checkbox'));
  }

  public getColumnMenuDropdown(columnId: string): (HTMLElement & { open: boolean }) | null {
    const menu = this.getHeaderCellById(columnId)?.querySelector('forge-data-table-column-menu');
    return (menu?.shadowRoot?.querySelector('forge-dropdown-menu') as (HTMLElement & { open: boolean }) | null | undefined) ?? null;
  }

  public getHeaderCellByIndex(index: number): HTMLTableCellElement | undefined {
    return this.headerCells[index];
  }

  public getHeaderCellById(columnId: string): HTMLTableCellElement | null {
    return this.shadowRoot.querySelector(`thead th[data-column-id="${columnId}"]`);
  }

  public getBodyRowByIndex(index: number): HTMLTableRowElement | undefined {
    return this.bodyRows[index];
  }

  public getBodyCellByRowAndColumn(rowIndex: number, colIndex: number): HTMLTableCellElement | undefined {
    const row = this.getBodyRowByIndex(rowIndex);
    if (!row) {
      return undefined;
    }
    return row.querySelectorAll('td')[colIndex];
  }

  public async clickHeaderCell(index: number): Promise<void> {
    const cell = this.getHeaderCellByIndex(index);
    if (cell) {
      const cellContent = cell.querySelector('.cell-content');
      const target = cellContent || cell;
      const event = new MouseEvent('click', { bubbles: true, composed: true });
      target.dispatchEvent(event);
      await this.element.updateComplete;
    }
  }

  public async clickHeaderCellWithModifier(index: number, key: 'shift' | 'ctrl' | 'meta' | 'alt'): Promise<void> {
    const cell = this.getHeaderCellByIndex(index);
    if (cell) {
      const cellContent = cell.querySelector('.cell-content');
      const target = cellContent || cell;
      const event = new MouseEvent('click', {
        bubbles: true,
        composed: true,
        shiftKey: key === 'shift',
        ctrlKey: key === 'ctrl',
        metaKey: key === 'meta',
        altKey: key === 'alt'
      });
      target.dispatchEvent(event);
    }
  }

  public async contextMenuHeaderCell(index: number): Promise<void> {
    const cell = this.getHeaderCellByIndex(index);
    if (cell) {
      const event = new MouseEvent('contextmenu', {
        bubbles: true,
        composed: true
      });
      cell.dispatchEvent(event);
    }
  }

  public async clickBodyRow(index: number): Promise<void> {
    const row = this.getBodyRowByIndex(index);
    if (row) {
      await userEvent.click(row);
    }
  }

  public async clickBodyCell(rowIndex: number, colIndex: number): Promise<void> {
    const cell = this.getBodyCellByRowAndColumn(rowIndex, colIndex);
    if (cell) {
      await userEvent.click(cell);
    }
  }

  public get selectedCells(): HTMLTableCellElement[] {
    return Array.from(this.shadowRoot.querySelectorAll('tbody td.cell-selected'));
  }

  public get activeCell(): Element | null {
    return this.shadowRoot.activeElement;
  }

  public async dragBodyCells(from: [number, number], to: [number, number]): Promise<void> {
    const start = this.getBodyCellByRowAndColumn(...from) as HTMLElement;
    const end = this.getBodyCellByRowAndColumn(...to) as HTMLElement;
    start.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, composed: true, button: 0 }));
    await this.element.updateComplete;
    end.dispatchEvent(new MouseEvent('mouseenter', { composed: true }));
    document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
    await settle(this.element);
  }

  public async clickBodyCellWithModifier(rowIndex: number, colIndex: number, key: 'Shift' | 'Control'): Promise<void> {
    await userEvent.keyboard(`{${key}>}`);
    await this.clickBodyCell(rowIndex, colIndex);
    await userEvent.keyboard(`{/${key}}`);
    await settle(this.element);
  }

  public async typeIntoFilter(index: number, value: string): Promise<void> {
    const input = this.filterInputs[index];
    if (input) {
      (input as HTMLInputElement).value = value;
      input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      await this.element.updateComplete;
    }
  }

  public getSortIconForColumn(columnId: string): SVGElement | null {
    const cell = this.getHeaderCellById(columnId);
    return cell?.querySelector('.sort-icon') || null;
  }

  public getSortIndexForColumn(columnId: string): HTMLElement | null {
    const cell = this.getHeaderCellById(columnId);
    return cell?.querySelector('.sort-index') || null;
  }

  public hasCustomState(state: string): boolean {
    return this.element.matches(`:state(${state})`);
  }

  public async clickRowCheckbox(rowIndex: number): Promise<void> {
    const row = this.getBodyRowByIndex(rowIndex);
    const checkbox = row?.querySelector('forge-checkbox') as HTMLElement;
    if (checkbox) {
      checkbox.click();
      await this.element.updateComplete;
    }
  }

  public async clickHeaderCheckbox(): Promise<void> {
    const headerCheckbox = this.shadowRoot.querySelector('thead forge-checkbox') as HTMLElement;
    if (headerCheckbox) {
      headerCheckbox.click();
      await this.element.updateComplete;
    }
  }
}

const MENU_ITEM_SELECTOR = ':is(forge-dropdown-menu-item, forge-dropdown-menu-item-checkbox, forge-dropdown-menu-item-radio)';

async function chooseMenuAction(harness: DataTableHarness, columnId: string, label: string, parentLabel?: string): Promise<void> {
  const menu = harness.getHeaderCellById(columnId)?.querySelector('forge-data-table-column-menu');
  (menu?.shadowRoot?.querySelector('forge-icon-button') as HTMLElement).click();
  const findItem = (scope: ParentNode | null | undefined, itemLabel: string, selector: string): HTMLElement | undefined =>
    [...(scope?.querySelectorAll<HTMLElement>(selector) ?? [])].find(i => i.querySelector(':scope > span')?.textContent?.trim() === itemLabel);

  const item = await vi.waitFor(() => {
    const match = findItem(menu?.shadowRoot?.querySelector('forge-dropdown-menu'), parentLabel ?? label, `:scope > ${MENU_ITEM_SELECTOR}`);
    expect(match).toBeTruthy();
    return match as HTMLElement;
  });
  await userEvent.click(item);
  if (!parentLabel) {
    await settle(harness.element);
    return;
  }

  const submenuItem = await vi.waitFor(() => {
    const match = findItem(item, label, `:scope > ${MENU_ITEM_SELECTOR}`);
    expect(match).toBeTruthy();
    return match as HTMLElement;
  });
  await userEvent.click(submenuItem);
  await settle(harness.element);
}

async function createFixture(
  options: {
    data?: TestData[];
    columns?: ColumnDef<TestData>[];
    [key: string]: any;
  } = {}
): Promise<DataTableHarness> {
  const { data = TEST_DATA, columns = TEST_COLUMNS, ...props } = options;

  const screen = render(html`
    <forge-data-table
      .data=${data}
      .columns=${columns}
      .resizable=${props.resizable ?? false}
      .hideable=${props.hideable ?? false}
      .pinnable=${props.pinnable ?? false}
      .groupable=${props.groupable ?? false}
      .renamable=${props.renamable ?? false}
      .sortable=${props.sortable ?? false}
      .multiSort=${props.multiSort ?? true}
      .maxMultiSortColCount=${props.maxMultiSortColCount}
      .multiSortRemove=${props.multiSortRemove ?? true}
      .multiSortKey=${props.multiSortKey ?? 'shift'}
      .filterable=${props.filterable ?? false}
      .manual=${props.manual ?? false}
      .striped=${props.striped ?? false}
      .hover=${props.hover ?? false}
      .dense=${props.dense ?? false}
      .bordered=${props.bordered ?? false}
      .rowSelection=${props.rowSelection ?? 'off'}
      .cellSelection=${props.cellSelection ?? false}
      .enableCellSelection=${props.enableCellSelection ?? true}
      .reorderable=${props.reorderable ?? false}
      .allowRowClick=${props.allowRowClick ?? false}
      .alwaysShowExpanderColumn=${props.alwaysShowExpanderColumn ?? false}
      .getSubRows=${props.getSubRows}
      .getRowHasDetail=${props.getRowHasDetail}
      .getRowDetail=${props.getRowDetail}
      .onCellRender=${props.onCellRender}
      .grouping=${props.grouping ?? []}
      .singleGroupColumn=${props.singleGroupColumn ?? false}
      .virtualized=${props.virtualized ?? false}
      .stickyHeader=${props.stickyHeader ?? false}
      .stickyFooter=${props.stickyFooter ?? false}
      .columnVisibility=${props.columnVisibility ?? {}}
      .columnOrder=${props.columnOrder ?? []}></forge-data-table>
  `);

  const el = screen.container.querySelector('forge-data-table') as DataTableElement<TestData>;
  await settle(el);
  if (props.virtualized) {
    await constrainHeight(el);
  }
  return new DataTableHarness(el);
}

const DEFAULT_FILTER_FNS = { ...dataTableFilterFns };

describe('DataTable', () => {
  afterEach(() => {
    Object.keys(dataTableFilterFns).forEach(name => delete dataTableFilterFns[name]);
    Object.assign(dataTableFilterFns, DEFAULT_FILTER_FNS);
  });

  describe('Basic Rendering', () => {
    it('should render with shadow root', async () => {
      const harness = await createFixture();

      expect(harness.shadowRoot).toBeDefined();
    });

    it('should render table element', async () => {
      const harness = await createFixture();

      expect(harness.tableElement).not.toBeNull();
      expect(harness.tableElement?.tagName).toBe('TABLE');
    });

    it('should render header with column headers', async () => {
      const harness = await createFixture();

      expect(harness.theadElement).not.toBeNull();
      expect(harness.headerCells.length).toBe(TEST_COLUMNS.length);
      expect(harness.headerCells[0].textContent?.trim()).toBe('ID');
      expect(harness.headerCells[1].textContent?.trim()).toBe('Name');
      expect(harness.headerCells[2].textContent?.trim()).toBe('Age');
      expect(harness.headerCells[3].textContent?.trim()).toBe('Email');
    });

    it('should render body with data rows', async () => {
      const harness = await createFixture();

      expect(harness.tbodyElement).not.toBeNull();
      expect(harness.bodyRows.length).toBeGreaterThan(0);
    });

    it('should render correct number of rows', async () => {
      const harness = await createFixture();

      expect(harness.bodyRows.length).toBe(TEST_DATA.length);
    });

    it('should render correct cell content', async () => {
      const harness = await createFixture();

      const firstRow = harness.getBodyRowByIndex(0);
      const cells = firstRow?.querySelectorAll('td');
      expect(cells?.[0].textContent?.trim()).toBe('1');
      expect(cells?.[1].textContent?.trim()).toBe('Alice');
      expect(cells?.[2].textContent?.trim()).toBe('30');
      expect(cells?.[3].textContent?.trim()).toBe('alice@example.com');
    });

    it('should render empty table when no data provided', async () => {
      const harness = await createFixture({ data: [] });

      expect(harness.bodyRows.length).toBe(0);
    });

    it('should show an empty state when no data provided', async () => {
      const harness = await createFixture({ data: [] });

      expect(harness.emptyStateMessage).toBe('There are no rows to display');
      expect(harness.clearFiltersButton).toBeNull();
    });

    it('should span all visible columns in the empty state', async () => {
      const harness = await createFixture({ data: [] });

      const cell = harness.shadowRoot.querySelector('.empty-tbody td');
      expect(cell?.getAttribute('colspan')).toBe(`${TEST_COLUMNS.length}`);
    });

    it('should keep the empty state in view when the table scrolls horizontally', async () => {
      const harness = await createFixture({ data: [] });
      harness.element.style.display = 'block';
      harness.element.style.width = '200px';
      await settle(harness.element);
      const container = harness.shadowRoot.querySelector('.table-container') as HTMLElement;
      expect(container.scrollWidth).toBeGreaterThan(container.clientWidth);

      container.scrollLeft = container.scrollWidth;
      await settle(harness.element);

      const containerRect = container.getBoundingClientRect();
      const emptyStateRect = (harness.emptyState as HTMLElement).getBoundingClientRect();
      expect(emptyStateRect.left).toBeGreaterThanOrEqual(containerRect.left);
      expect(emptyStateRect.right).toBeLessThanOrEqual(containerRect.right + 1);
    });

    it('should not show the empty state when rows exist', async () => {
      const harness = await createFixture();

      expect(harness.emptyState).toBeNull();
    });

    it('should update when data changes', async () => {
      const harness = await createFixture();

      expect(harness.bodyRows.length).toBe(3);

      const newData = [...TEST_DATA, { id: 4, name: 'David', age: 40, email: 'david@example.com' }];
      await harness.setData(newData);

      expect(harness.bodyRows.length).toBe(4);
    });

    it('should update when columns change', async () => {
      const harness = await createFixture();

      expect(harness.headerCells.length).toBe(4);

      const newColumns = TEST_COLUMNS.slice(0, 2);
      harness.element.columns = newColumns;
      await harness.element.updateComplete;

      expect(harness.headerCells.length).toBe(2);
    });

    it('should be accessible', async () => {
      const harness = await createFixture({ data: TEST_DATA, columns: TEST_COLUMNS });

      await expect(harness.element).toBeAccessible();
    });
  });

  describe('Accessibility', () => {
    it('should expose a single table with rows, column headers and cells', async () => {
      await createFixture();

      await vi.waitFor(async () => {
        const { role, roles } = await getTableAccessibility();
        expect(role).toBe('table');
        expect(roles.filter(r => r === 'table' || r === 'grid')).toHaveLength(1);
        expect(roles).toContain('columnheader');
        expect(roles).toContain('row');
        expect(roles).toContain('cell');
      });
    });

    it('should expose gridcells instead of cells when cell selection is on', async () => {
      await createFixture({ cellSelection: true });

      await vi.waitFor(async () => {
        const { roles } = await getTableAccessibility();
        expect(roles).toContain('gridcell');
        expect(roles).not.toContain('cell');
      });
    });

    it('should not set a role on the host', async () => {
      const harness = await createFixture();

      expect(harness.element.hasAttribute('role')).toBe(false);
      expect(harness.element.shadowRoot?.querySelector('table')?.getAttribute('role')).toBeNull();
    });

    it('should use the name and description given by ariaLabelledByElements and ariaDescribedByElements on the host', async () => {
      const screen = await render(html`
        <h2 id="title">People</h2>
        <p id="note">Sorted by name.</p>
        <forge-data-table .columns=${TEST_COLUMNS} .data=${TEST_DATA}></forge-data-table>
      `);
      const element = screen.container.querySelector('forge-data-table') as DataTableElement<TestData>;
      element.ariaLabelledByElements = [screen.container.querySelector('#title') as Element];
      element.ariaDescribedByElements = [screen.container.querySelector('#note') as Element];
      await settle(element);

      await vi.waitFor(async () => {
        const { name, description } = await getTableAccessibility();
        expect(name).toBe('People');
        expect(description).toBe('Sorted by name.');
      });
    });

    describe('sortable headers', () => {
      const getSortTarget = (harness: DataTableHarness, columnId: string): HTMLElement =>
        harness.getHeaderCellById(columnId)?.querySelector('.cell-content') as HTMLElement;

      const pressKey = async (harness: DataTableHarness, target: HTMLElement, key: string, init: KeyboardEventInit = {}): Promise<void> => {
        target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...init }));
        await settle(harness.element);
      };

      it('should not set aria-sort on any column when no column is sorted', async () => {
        const harness = await createFixture({ sortable: true });

        expect(harness.headerCells.every(cell => !cell.hasAttribute('aria-sort'))).toBe(true);
      });

      it('should set aria-sort to ascending on the column sorted ascending', async () => {
        const harness = await createFixture({ sortable: true });

        await harness.clickHeaderCell(1);

        expect(harness.getHeaderCellById('name')?.getAttribute('aria-sort')).toBe('ascending');
      });

      it('should set aria-sort to descending on the column sorted descending', async () => {
        const harness = await createFixture({ sortable: true });

        await harness.clickHeaderCell(1);
        await harness.clickHeaderCell(1);

        expect(harness.getHeaderCellById('name')?.getAttribute('aria-sort')).toBe('descending');
      });

      it('should remove aria-sort when the sort is cleared', async () => {
        const harness = await createFixture({ sortable: true });

        await harness.clickHeaderCell(1);
        await harness.clickHeaderCell(1);
        await harness.clickHeaderCell(1);

        expect(harness.getHeaderCellById('name')?.hasAttribute('aria-sort')).toBe(false);
      });

      it('should only set aria-sort on the sorted column', async () => {
        const harness = await createFixture({ sortable: true });

        await harness.clickHeaderCell(1);

        expect(harness.getHeaderCellById('age')?.hasAttribute('aria-sort')).toBe(false);
      });

      it('should not make headers focusable when the table is not sortable', async () => {
        const harness = await createFixture();

        expect(harness.shadowRoot.querySelectorAll('thead .cell-content[tabindex]')).toHaveLength(0);
        expect(harness.shadowRoot.querySelectorAll('thead .cell-content[role="button"]')).toHaveLength(0);
      });

      it('should make the header of every sortable column a focusable button when sortable', async () => {
        const harness = await createFixture({ sortable: true });

        const targets = harness.shadowRoot.querySelectorAll('thead .cell-content[role="button"][tabindex="0"]');
        expect(targets).toHaveLength(TEST_COLUMNS.length);
      });

      it('should not make the header of a column that cannot be sorted focusable', async () => {
        const columns: ColumnDef<TestData>[] = [
          { id: 'id', header: 'ID', accessor: 'id' },
          { id: 'name', header: 'Name', accessor: 'name' },
          { id: 'actions', header: 'Actions' }
        ];
        const harness = await createFixture({ sortable: true, columns });

        expect(getSortTarget(harness, 'actions').hasAttribute('tabindex')).toBe(false);
        expect(getSortTarget(harness, 'name').getAttribute('tabindex')).toBe('0');
      });

      it('should reach the sortable headers with the Tab key', async () => {
        const harness = await createFixture({ sortable: true });

        await userEvent.tab();

        expect(harness.element.shadowRoot?.activeElement).toBe(getSortTarget(harness, 'id'));
      });

      it('should sort ascending when Enter is pressed on a header', async () => {
        const harness = await createFixture({ sortable: true });

        await pressKey(harness, getSortTarget(harness, 'name'), 'Enter');

        expect(harness.getHeaderCellById('name')?.getAttribute('aria-sort')).toBe('ascending');
      });

      it('should sort ascending when Space is pressed on a header', async () => {
        const harness = await createFixture({ sortable: true });

        await pressKey(harness, getSortTarget(harness, 'name'), ' ');

        expect(harness.getHeaderCellById('name')?.getAttribute('aria-sort')).toBe('ascending');
      });

      it('should toggle the direction when Enter is pressed again', async () => {
        const harness = await createFixture({ sortable: true });

        await pressKey(harness, getSortTarget(harness, 'name'), 'Enter');
        await pressKey(harness, getSortTarget(harness, 'name'), 'Enter');

        expect(harness.getHeaderCellById('name')?.getAttribute('aria-sort')).toBe('descending');
      });

      it('should prevent the default action of the keys that sort so the page does not scroll', async () => {
        const harness = await createFixture({ sortable: true });
        const event = new KeyboardEvent('keydown', { key: ' ', bubbles: true, composed: true, cancelable: true });

        getSortTarget(harness, 'name').dispatchEvent(event);

        expect(event.defaultPrevented).toBe(true);
      });

      it('should not sort when another key is pressed on a header', async () => {
        const harness = await createFixture({ sortable: true });

        await pressKey(harness, getSortTarget(harness, 'name'), 'a');

        expect(harness.getHeaderCellById('name')?.hasAttribute('aria-sort')).toBe(false);
      });

      it('should sort by several columns when Shift+Enter is pressed on another header', async () => {
        const harness = await createFixture({ sortable: true });

        await pressKey(harness, getSortTarget(harness, 'name'), 'Enter');
        await pressKey(harness, getSortTarget(harness, 'email'), 'Enter', { shiftKey: true });

        expect(harness.getHeaderCellById('name')?.getAttribute('aria-sort')).toBe('ascending');
        expect(harness.getHeaderCellById('email')?.getAttribute('aria-sort')).toBe('ascending');
      });

      it('should replace the sort when Enter is pressed on another header without the multi sort key', async () => {
        const harness = await createFixture({ sortable: true });

        await pressKey(harness, getSortTarget(harness, 'name'), 'Enter');
        await pressKey(harness, getSortTarget(harness, 'email'), 'Enter');

        expect(harness.getHeaderCellById('name')?.hasAttribute('aria-sort')).toBe(false);
        expect(harness.getHeaderCellById('email')?.getAttribute('aria-sort')).toBe('ascending');
      });

      it('should ignore keys pressed on content inside the header button', async () => {
        const harness = await createFixture({ sortable: true });
        const text = getSortTarget(harness, 'name').querySelector('.cell-text') as HTMLElement;

        await pressKey(harness, text, 'Enter');

        expect(harness.getHeaderCellById('name')?.hasAttribute('aria-sort')).toBe(false);
      });

      it('should not make a header focusable while its column is being renamed', async () => {
        const columns: ColumnDef<TestData>[] = TEST_COLUMNS.map(column => ({ ...column, renamable: column.id === 'name' }));
        const harness = await createFixture({ sortable: true, columns });

        await chooseMenuAction(harness, 'name', 'Rename');

        expect(getSortTarget(harness, 'name').hasAttribute('tabindex')).toBe(false);
        expect(getSortTarget(harness, 'name').hasAttribute('role')).toBe(false);
      });

      it('should be accessible when sortable and sorted', async () => {
        const harness = await createFixture({ sortable: true });
        await harness.clickHeaderCell(1);

        await expect(harness.element).toBeAccessible();
      });
    });
  });

  describe('Busy', () => {
    const getSkeletonRows = (harness: DataTableHarness): HTMLTableRowElement[] => Array.from(harness.shadowRoot.querySelectorAll('.skeleton-tbody tr'));

    const setBusy = async (harness: DataTableHarness, busy: boolean): Promise<void> => {
      harness.element.busy = busy;
      await settle(harness.element);
    };

    it('should keep the columns and replace the rows with skeletons when busy', async () => {
      const harness = await createFixture();
      await setBusy(harness, true);

      expect(harness.headerCells.map(cell => cell.textContent?.trim())).toEqual(['ID', 'Name', 'Age', 'Email']);
      expect(harness.shadowRoot.querySelector('.standard-tbody')).toBeNull();
      expect(harness.shadowRoot.querySelector('.empty-tbody')).toBeNull();
      expect(harness.bodyCells.some(cell => cell.textContent?.includes('Alice'))).toBe(false);
      const rows = getSkeletonRows(harness);
      expect(rows.length).toBeGreaterThan(0);
      rows.forEach(row => expect(row.querySelectorAll('forge-skeleton')).toHaveLength(TEST_COLUMNS.length));
    });

    it('should render the skeletons when set from the attribute', async () => {
      const harness = await createFixture();
      harness.element.setAttribute('busy', '');
      await settle(harness.element);

      expect(harness.element.busy).toBe(true);
      expect(getSkeletonRows(harness).length).toBeGreaterThan(0);
    });

    it.skipIf(!CSS.supports('width', 'random(60%, 100%)'))('should vary the width of the skeletons within a range', async () => {
      const harness = await createFixture();
      await setBusy(harness, true);
      const cellWidth = harness.shadowRoot.querySelector<HTMLElement>('.skeleton-tbody td')?.getBoundingClientRect().width ?? 0;
      const widths = Array.from(harness.shadowRoot.querySelectorAll<HTMLElement>('.skeleton-tbody forge-skeleton')).map(
        skeleton => skeleton.getBoundingClientRect().width
      );

      expect(new Set(widths.map(width => Math.round(width))).size).toBeGreaterThan(1);
      widths.forEach(width => expect(width).toBeLessThanOrEqual(cellWidth));
    });

    it('should not size a skeleton below 48px', async () => {
      const harness = await createFixture({ resizable: true });
      await setBusy(harness, true);

      const skeletons = Array.from(harness.shadowRoot.querySelectorAll<HTMLElement>('.skeleton-tbody forge-skeleton'));
      expect(skeletons.length).toBeGreaterThan(0);
      skeletons.forEach(skeleton => expect(getComputedStyle(skeleton).minWidth).toBe('48px'));
    });

    it('should show the rows again when no longer busy', async () => {
      const harness = await createFixture();
      await setBusy(harness, true);
      await setBusy(harness, false);

      expect(getSkeletonRows(harness)).toHaveLength(0);
      expect(harness.bodyRows).toHaveLength(TEST_DATA.length);
    });

    it('should show skeletons instead of the empty state when busy without rows', async () => {
      const harness = await createFixture({ data: [] });
      expect(harness.emptyState).not.toBeNull();

      await setBusy(harness, true);

      expect(harness.emptyState).toBeNull();
      expect(getSkeletonRows(harness).length).toBeGreaterThan(0);
    });

    it('should leave the row selection and expander columns without skeletons', async () => {
      const harness = await createFixture({ rowSelection: 'multiple', alwaysShowExpanderColumn: true });
      await setBusy(harness, true);

      const [row] = getSkeletonRows(harness);
      expect(row.querySelectorAll('td')).toHaveLength(TEST_COLUMNS.length + 2);
      expect(row.querySelectorAll('forge-skeleton')).toHaveLength(TEST_COLUMNS.length);
    });

    it('should set aria-busy on the table only while busy', async () => {
      const harness = await createFixture();
      expect(harness.tableElement?.hasAttribute('aria-busy')).toBe(false);

      await setBusy(harness, true);
      expect(harness.tableElement?.getAttribute('aria-busy')).toBe('true');

      await setBusy(harness, false);
      expect(harness.tableElement?.hasAttribute('aria-busy')).toBe(false);
    });

    it('should hide the skeleton rows from assistive technology', async () => {
      const harness = await createFixture();
      await setBusy(harness, true);

      expect(harness.shadowRoot.querySelector('.skeleton-tbody')?.getAttribute('aria-hidden')).toBe('true');
    });

    it('should announce that the table has finished loading when busy turns off', async () => {
      const harness = await createFixture();
      const announceSpy = vi.spyOn(LiveAnnouncer.instance, 'announce').mockImplementation(() => {});
      await setBusy(harness, true);
      expect(announceSpy).not.toHaveBeenCalled();

      await setBusy(harness, false);

      expect(announceSpy).toHaveBeenCalledOnce();
      expect(announceSpy).toHaveBeenCalledWith('Table finished loading', 'polite');
      announceSpy.mockRestore();
    });

    it('should not announce when the table was never busy', async () => {
      const announceSpy = vi.spyOn(LiveAnnouncer.instance, 'announce').mockImplementation(() => {});
      const harness = await createFixture();
      harness.element.striped = true;
      await settle(harness.element);

      expect(announceSpy).not.toHaveBeenCalled();
      announceSpy.mockRestore();
    });

    it('should expose busy through config', async () => {
      const harness = await createFixture();
      harness.element.config = { busy: true };
      await settle(harness.element);

      expect(harness.element.config.busy).toBe(true);
      expect(harness.tableElement?.getAttribute('aria-busy')).toBe('true');
    });
  });

  describe('Column Definitions', () => {
    it('should use column id when provided', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'custom-id', header: 'Test', accessor: 'name' }];
      const harness = await createFixture({ columns });

      const headerCell = harness.getHeaderCellById('custom-id');
      expect(headerCell).not.toBeNull();
    });

    it('should use accessor as id when no id provided', async () => {
      const columns: ColumnDef<TestData>[] = [{ header: 'Name', accessor: 'name' }];
      const harness = await createFixture({ columns });

      const headerCell = harness.getHeaderCellById('name');
      expect(headerCell).not.toBeNull();
    });

    it('should derive id from header when no id or accessor', async () => {
      const columns: ColumnDef<TestData>[] = [{ header: 'User Name' }];
      const harness = await createFixture({ columns });

      const headerCell = harness.getHeaderCellById('user-name');
      expect(headerCell).not.toBeNull();
    });

    it('should use index-based id when no id, accessor, or header', async () => {
      const columns: ColumnDef<TestData>[] = [{}];
      const harness = await createFixture({ columns });

      const headerCell = harness.getHeaderCellById('column-0');
      expect(headerCell).not.toBeNull();
    });

    it('should render nested/grouped columns', async () => {
      const columns: ColumnDef<TestData>[] = [
        {
          id: 'group',
          header: 'Group',
          columns: [
            { id: 'child1', header: 'Child 1', accessor: 'name' },
            { id: 'child2', header: 'Child 2', accessor: 'age' }
          ]
        }
      ];
      const harness = await createFixture({ columns });

      expect(harness.headerRows.length).toBe(2);
      const groupHeader = harness.getHeaderCellById('group');
      const child1Header = harness.getHeaderCellById('child1');
      const child2Header = harness.getHeaderCellById('child2');
      expect(groupHeader).not.toBeNull();
      expect(child1Header).not.toBeNull();
      expect(child2Header).not.toBeNull();
    });

    it('should not render a column menu in column group headers', async () => {
      const columns: ColumnDef<TestData>[] = [
        {
          id: 'group',
          header: 'Group',
          columns: [
            { id: 'child1', header: 'Child 1', accessor: 'name' },
            { id: 'child2', header: 'Child 2', accessor: 'age' }
          ]
        },
        { id: 'id', header: 'ID', accessor: 'id' }
      ];
      const harness = await createFixture({ hideable: true, columns });

      expect(harness.getHeaderCellById('group')?.querySelector('forge-data-table-column-menu')).toBeNull();
      expect(harness.getHeaderCellById('child1')?.querySelector('forge-data-table-column-menu')).not.toBeNull();
      expect(harness.shadowRoot.querySelectorAll('thead forge-data-table-column-menu').length).toBe(3);
    });

    it('should not render a column menu in the select checkbox header', async () => {
      const harness = await createFixture({ rowSelection: 'multiple' });

      const selectHeader = harness.shadowRoot.querySelector('thead th.select-column');
      expect(selectHeader).not.toBeNull();
      expect(selectHeader?.querySelector('forge-data-table-column-menu')).toBeNull();
    });

    it('should not render a bottom border on grouping column headers', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'id', header: 'ID', accessor: 'id' },
        {
          id: 'group',
          header: 'Group',
          columns: [
            { id: 'child1', header: 'Child 1', accessor: 'name' },
            { id: 'child2', header: 'Child 2', accessor: 'age' }
          ]
        }
      ];
      const harness = await createFixture({ columns });

      const [groupRowCells, leafRowCells] = harness.headerRows.map(row => Array.from(row.querySelectorAll('th')));
      groupRowCells.forEach(cell => expect(getComputedStyle(cell).borderBottomStyle).toBe('none'));
      leafRowCells.forEach(cell => expect(getComputedStyle(cell).borderBottomStyle).toBe('solid'));
    });

    it('should render vertical borders separating groups of columns', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'id', header: 'ID', accessor: 'id' },
        {
          id: 'group1',
          header: 'Group 1',
          columns: [
            { id: 'child1', header: 'Child 1', accessor: 'name' },
            { id: 'child2', header: 'Child 2', accessor: 'age' }
          ]
        },
        {
          id: 'group2',
          header: 'Group 2',
          columns: [{ id: 'child3', header: 'Child 3', accessor: 'email' }]
        }
      ];
      const harness = await createFixture({ columns });

      const hasStartBorder = (cell: HTMLTableCellElement | null | undefined): boolean => !!cell && getComputedStyle(cell).borderInlineStartStyle === 'solid';
      expect(hasStartBorder(harness.getHeaderCellById('group1'))).toBe(true);
      expect(hasStartBorder(harness.getHeaderCellById('group2'))).toBe(true);
      expect(hasStartBorder(harness.getHeaderCellById('child1'))).toBe(true);
      expect(hasStartBorder(harness.getHeaderCellById('child3'))).toBe(true);
      expect(hasStartBorder(harness.getHeaderCellById('child2'))).toBe(false);
      expect(hasStartBorder(harness.getHeaderCellById('id'))).toBe(false);
      expect(harness.bodyCells.slice(0, 4).map(hasStartBorder)).toEqual([false, true, false, true]);
    });

    it('should not render vertical group borders when columns are not grouped', async () => {
      const harness = await createFixture();

      harness.headerCells.concat(harness.bodyCells).forEach(cell => expect(getComputedStyle(cell).borderInlineStartStyle).toBe('none'));
    });

    it('should handle column with accessor function', async () => {
      const columns: ColumnDef<TestData>[] = [
        {
          id: 'transformed',
          header: 'Upper Name',
          accessor: row => (row.name as string).toUpperCase()
        }
      ];
      const harness = await createFixture({ columns });

      const cell = harness.getBodyCellByRowAndColumn(0, 0);
      expect(cell?.textContent?.trim()).toBe('ALICE');
    });

    it('should handle column with template slot', async () => {
      const columns: ColumnDef<TestData>[] = [
        {
          id: 'slotted',
          header: 'Custom',
          accessor: 'name',
          useTemplateSlot: true
        }
      ];
      const harness = await createFixture({ columns });

      const cell = harness.getBodyCellByRowAndColumn(0, 0);
      const slot = cell?.querySelector('slot');
      expect(slot).not.toBeNull();
      expect(slot?.getAttribute('name')).toMatch(/^col-slotted:row-/);
    });

    describe('slotted cell content', () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'id', header: 'ID', accessor: 'id' },
        { id: 'name', header: 'Name', accessor: 'name' }
      ];
      const appendSlotted = async (harness: DataTableHarness, slot: string, text = 'Slotted'): Promise<HTMLElement> => {
        const content = document.createElement('span');
        content.slot = slot;
        content.textContent = text;
        harness.element.append(content);
        await settle(harness.element);
        return content;
      };

      it('should render the slot of a cell that has content slotted into it', async () => {
        const harness = await createFixture({ columns });
        const rowId = harness.getBodyRowByIndex(0)?.getAttribute('data-row-id') ?? '0';

        await appendSlotted(harness, `col-name:row-${rowId}`);

        const slot = harness.getBodyCellByRowAndColumn(0, 1)?.querySelector('slot');
        expect(slot?.getAttribute('name')).toBe(`col-name:row-${rowId}`);
      });

      it('should project the slotted content into only the matching cell', async () => {
        const harness = await createFixture({ columns });
        const content = await appendSlotted(harness, 'col-name:row-0');

        const slots = [...harness.shadowRoot.querySelectorAll('td slot')] as HTMLSlotElement[];
        expect(slots).toHaveLength(1);
        expect(slots[0].assignedElements()).toEqual([content]);
        expect(harness.getBodyCellByRowAndColumn(0, 1)?.contains(slots[0])).toBe(true);
      });

      it('should render the cell value again when the slotted content is removed', async () => {
        const harness = await createFixture({ columns });
        const content = await appendSlotted(harness, 'col-name:row-0');

        content.remove();
        await settle(harness.element);

        expect(harness.getBodyCellByRowAndColumn(0, 1)?.querySelector('slot')).toBeNull();
        expect(harness.getBodyCellByRowAndColumn(0, 1)?.textContent?.trim()).toBe(TEST_DATA[0].name);
      });

      it('should update the cell when the slot attribute of existing content changes', async () => {
        const harness = await createFixture({ columns });
        const content = await appendSlotted(harness, 'col-name:row-0');

        content.slot = 'col-name:row-1';
        await settle(harness.element);

        expect(harness.getBodyCellByRowAndColumn(0, 1)?.querySelector('slot')).toBeNull();
        expect(harness.getBodyCellByRowAndColumn(1, 1)?.querySelector('slot')).not.toBeNull();
      });

      it('should prefer slotted content over a template slot column', async () => {
        const harness = await createFixture({ columns: [columns[0], { ...columns[1], useTemplateSlot: true, cell: () => 'Generated' }] });
        const content = await appendSlotted(harness, 'col-name:row-0');

        expect(content.textContent).toBe('Slotted');
        expect(harness.getBodyCellByRowAndColumn(0, 1)?.querySelector('slot')?.assignedElements()).toEqual([content]);
      });

      it('should not remove slotted content when a column stops using a template slot', async () => {
        const harness = await createFixture({ columns: [columns[0], { ...columns[1], useTemplateSlot: true }] });
        const content = await appendSlotted(harness, 'col-name:row-0');

        harness.element.columns = [...columns];
        await settle(harness.element);

        expect(content.isConnected).toBe(true);
        expect(harness.element.querySelector('[data-custom-cell]')).toBeNull();
      });
    });

    describe('column templates', () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'id', header: 'ID', accessor: 'id' },
        { id: 'name', header: 'Name', accessor: 'name' }
      ];
      const appendTemplate = async (harness: DataTableHarness, markup: string, slot = 'col-name'): Promise<HTMLTemplateElement> => {
        const template = document.createElement('template');
        template.slot = slot;
        template.innerHTML = markup;
        harness.element.append(template);
        await settle(harness.element);
        return template;
      };
      const getGenerated = (harness: DataTableHarness, selector: string): Element[] =>
        Array.from(harness.element.querySelectorAll(`[data-custom-cell] ${selector}`));

      it('should render the template once for each row of the column', async () => {
        const harness = await createFixture({ columns });

        await appendTemplate(harness, '<span data-bind="text:name"></span>');

        expect(getGenerated(harness, 'span').map(el => el.textContent)).toEqual(['Alice', 'Bob', 'Charlie']);
      });

      it('should project each clone into the cell of its row', async () => {
        const harness = await createFixture({ columns });

        await appendTemplate(harness, '<span data-bind="text:name"></span>');

        const slot = harness.getBodyCellByRowAndColumn(1, 1)?.querySelector('slot');
        expect(slot?.assignedElements().map(el => el.textContent)).toEqual(['Bob']);
        expect(harness.getBodyCellByRowAndColumn(1, 0)?.querySelector('slot')).toBeNull();
      });

      it('should set attributes, properties and nested paths from the row data', async () => {
        const harness = await createFixture({
          columns,
          data: [{ id: 1, name: 'Alice', age: 30, email: 'a@example.com', profile: { city: 'Austin' } } as TestData]
        });

        await appendTemplate(harness, '<a data-bind="href:email; .title:profile.city; hidden:missing; data-flag:profile">link</a>');

        const [anchor] = getGenerated(harness, 'a') as HTMLAnchorElement[];
        expect(anchor.getAttribute('href')).toBe('a@example.com');
        expect(anchor.title).toBe('Austin');
        expect(anchor.hasAttribute('hidden')).toBe(false);
        expect(anchor.hasAttribute('data-flag')).toBe(true);
      });

      it('should bind the value of the cell with $value', async () => {
        const harness = await createFixture({ columns: [columns[0], { ...columns[1], accessor: row => `${row.name}!` }] });

        await appendTemplate(harness, '<b data-bind="text:$value"></b>');

        expect(getGenerated(harness, 'b').map(el => el.textContent)).toEqual(['Alice!', 'Bob!', 'Charlie!']);
      });

      it('should bind the id and the index of the row', async () => {
        const harness = await createFixture({ columns });
        harness.element.getRowId = row => `r${row.id}`;
        await settle(harness.element);

        await appendTemplate(harness, '<b data-bind="text:$index; data-id:$rowId"></b>');

        expect(getGenerated(harness, 'b').map(el => `${el.textContent}:${el.getAttribute('data-id')}`)).toEqual(['0:r1', '1:r2', '2:r3']);
      });

      it('should fill the paths in {{ }} into a string', async () => {
        const harness = await createFixture({ columns });

        await appendTemplate(
          harness,
          '<label data-bind="for:note-{{$rowId}}; text:{{name}} ({{age}})"></label><input data-bind="id:note-{{$rowId}}; name:notes[{{$rowId}}]">'
        );

        const [label] = getGenerated(harness, 'label');
        const [input] = getGenerated(harness, 'input');
        expect(label.textContent).toBe('Alice (30)');
        expect(label.getAttribute('for')).toBe(input.id);
        expect(input.getAttribute('name')).toMatch(/^notes\[.+\]$/);
        expect(new Set(getGenerated(harness, 'input').map(el => el.id)).size).toBe(TEST_DATA.length);
      });

      it('should submit the cloned inputs with a form around the table', async () => {
        const form = document.createElement('form');
        document.body.append(form);
        const harness = await createFixture({ columns });
        form.append(harness.element);
        await settle(harness.element);

        await appendTemplate(harness, '<input data-bind=".value:name; name:name-{{$rowId}}">');

        const entries = [...new FormData(form).entries()].map(([, value]) => value);
        expect(entries).toEqual(['Alice', 'Bob', 'Charlie']);
        form.remove();
      });

      it('should keep what the user typed when the table renders again', async () => {
        const harness = await createFixture({ columns });
        await appendTemplate(harness, '<input data-bind=".value:name">');
        const [input] = getGenerated(harness, 'input') as HTMLInputElement[];

        input.value = 'typed';
        harness.element.setSorting([{ id: 'name', desc: true }]);
        await settle(harness.element);

        expect(input.value).toBe('typed');
      });

      it('should replace what the user typed when the data of the row changes', async () => {
        const harness = await createFixture({ columns });
        await appendTemplate(harness, '<input data-bind=".value:name">');
        const [input] = getGenerated(harness, 'input') as HTMLInputElement[];

        input.value = 'typed';
        harness.element.data = TEST_DATA.map(row => (row.id === 1 ? { ...row, name: 'Alicia' } : row));
        await settle(harness.element);

        expect(input.value).toBe('Alicia');
      });

      it('should update the clones when the data changes', async () => {
        const harness = await createFixture({ columns });
        await appendTemplate(harness, '<span data-bind="text:name"></span>');

        harness.element.data = [{ id: 1, name: 'Zed', age: 1, email: 'z@example.com' }];
        await settle(harness.element);

        expect(getGenerated(harness, 'span').map(el => el.textContent)).toEqual(['Zed']);
      });

      it('should prefer a template over a template slot column', async () => {
        const harness = await createFixture({ columns: [columns[0], { ...columns[1], useTemplateSlot: true, cell: () => 'Generated' }] });

        await appendTemplate(harness, '<span data-bind="text:name"></span>');

        expect(getGenerated(harness, 'span').map(el => el.textContent)).toEqual(['Alice', 'Bob', 'Charlie']);
        expect(harness.element.querySelector('[data-custom-cell]')?.textContent).toBe('Alice');
      });

      it('should prefer content slotted into a cell over the template', async () => {
        const harness = await createFixture({ columns });
        await appendTemplate(harness, '<span data-bind="text:name"></span>');
        const content = document.createElement('em');
        content.slot = 'col-name:row-0';
        content.textContent = 'Mine';
        harness.element.append(content);
        await settle(harness.element);

        expect(harness.getBodyCellByRowAndColumn(0, 1)?.querySelector('slot')?.assignedElements()).toEqual([content]);
        expect(getGenerated(harness, 'span').map(el => el.textContent)).toEqual(['Bob', 'Charlie']);
      });

      it('should show the cell value again when the template is removed', async () => {
        const harness = await createFixture({ columns });
        const template = await appendTemplate(harness, '<span data-bind="text:name"></span>');

        template.remove();
        await settle(harness.element);

        expect(harness.element.querySelector('[data-custom-cell]')).toBeNull();
        expect(harness.getBodyCellByRowAndColumn(0, 1)?.textContent?.trim()).toBe(TEST_DATA[0].name);
      });

      it('should not apply a template to other columns', async () => {
        const harness = await createFixture({ columns });

        await appendTemplate(harness, '<span data-bind="text:name"></span>', 'col-other');

        expect(harness.element.querySelector('[data-custom-cell]')).toBeNull();
      });
    });

    describe('Badge Cell', () => {
      it('should render a badge with the cell value when no options callback is provided', async () => {
        const columns: ColumnDef<TestData>[] = [{ header: 'Name', accessor: 'name', cell: badgeCell() }];
        const harness = await createFixture({ columns });

        const badges = harness.getBodyCellByRowAndColumn(0, 0)?.querySelectorAll('.forge-badge');
        expect(badges).toHaveLength(1);
        expect(badges?.[0].textContent).toBe('Alice');
      });

      it('should render a badge with the theme, strong and icon from a single config', async () => {
        const badgeTemplate = badgeCell({ badges: ({ cell }) => ({ text: `${cell.getValue()}!`, theme: 'success', strong: true, icon: 'check' }) });
        const columns: ColumnDef<TestData>[] = [{ header: 'Name', accessor: 'name', cell: badgeTemplate }];
        const harness = await createFixture({ columns });

        const badge = harness.getBodyCellByRowAndColumn(0, 0)?.querySelector('.forge-badge');
        expect(badge?.textContent).toBe('Alice!');
        expect(badge?.classList.contains('forge-badge--success')).toBe(true);
        expect(badge?.classList.contains('forge-badge--strong')).toBe(true);
        expect(badge?.querySelector('forge-icon')?.getAttribute('name')).toBe('check');
      });

      it('should render one badge per config when an array is returned', async () => {
        const badgeTemplate = badgeCell({ badges: ({ row }) => [{ text: row.original.name }, { text: `${row.original.age}`, theme: 'warning' }] });
        const columns: ColumnDef<TestData>[] = [{ header: 'Name', accessor: 'name', cell: badgeTemplate }];
        const harness = await createFixture({ columns });

        const badges = harness.getBodyCellByRowAndColumn(0, 0)?.querySelectorAll('.forge-badge');
        expect(Array.from(badges ?? []).map(badge => badge.textContent)).toEqual(['Alice', '30']);
        expect(badges?.[1].classList.contains('forge-badge--warning')).toBe(true);
      });
    });

    describe('Meter Cell', () => {
      it('should render a tooltip anchored to the meter that contains the value', async () => {
        const columns: ColumnDef<TestData>[] = [{ header: 'Age', accessor: 'age', cell: meterCell({ min: 0, max: 50 }) }];
        const harness = await createFixture({ columns });

        const cell = harness.getBodyCellByRowAndColumn(0, 0);
        const tooltip = cell?.querySelector('forge-tooltip');
        expect(tooltip?.textContent).toBe('30 out of 50');
        expect(tooltip?.anchorElement).toBe(cell?.querySelector('forge-meter'));
      });

      it('should show the percentage in the tooltip when the value mode is percentage', async () => {
        const columns: ColumnDef<TestData>[] = [{ header: 'Age', accessor: 'age', cell: meterCell({ min: 0, max: 40, valueMode: 'percentage' }) }];
        const harness = await createFixture({ columns });

        expect(harness.getBodyCellByRowAndColumn(0, 0)?.querySelector('forge-tooltip')?.textContent).toBe('75%');
      });

      it('should label the meter with the column header', async () => {
        const columns: ColumnDef<TestData>[] = [{ header: 'Age', accessor: 'age', cell: meterCell({ min: 0, max: 50 }) }];
        const harness = await createFixture({ columns });

        expect(harness.getBodyCellByRowAndColumn(0, 0)?.querySelector('forge-meter')?.getAttribute('aria-label')).toBe('Age');
      });
    });

    describe('Rating Cell', () => {
      it('should expose the value as a meter with ARIA value attributes', async () => {
        const columns: ColumnDef<TestData>[] = [{ header: 'Age', accessor: 'age', cell: ratingCell({ min: 0, max: 50 }) }];
        const harness = await createFixture({ columns });

        const meter = harness.getBodyCellByRowAndColumn(0, 0)?.querySelector('[role="meter"]');
        expect(meter?.getAttribute('aria-label')).toBe('Age');
        expect(meter?.getAttribute('aria-valuemin')).toBe('0');
        expect(meter?.getAttribute('aria-valuemax')).toBe('50');
        expect(meter?.getAttribute('aria-valuenow')).toBe('30');
        expect(meter?.getAttribute('aria-valuetext')).toBe('30 out of 50');
      });

      it('should clamp aria-valuenow to the range when the value is out of bounds', async () => {
        const columns: ColumnDef<TestData>[] = [{ header: 'Age', accessor: 'age', cell: ratingCell({ min: 0, max: 20 }) }];
        const harness = await createFixture({ columns });

        const meter = harness.getBodyCellByRowAndColumn(0, 0)?.querySelector('[role="meter"]');
        expect(meter?.getAttribute('aria-valuenow')).toBe('20');
      });

      it('should render a tooltip anchored to the meter that contains the value', async () => {
        const columns: ColumnDef<TestData>[] = [{ header: 'Age', accessor: 'age', cell: ratingCell({ min: 0, max: 50 }) }];
        const harness = await createFixture({ columns });

        const cell = harness.getBodyCellByRowAndColumn(0, 0);
        const tooltip = cell?.querySelector('forge-tooltip');
        expect(tooltip?.textContent).toBe('30 out of 50');
        expect(tooltip?.anchorElement).toBe(cell?.querySelector('[role="meter"]'));
      });
    });

    it('should handle column width', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'custom', header: 'Test', accessor: 'name', width: 250 }];
      const harness = await createFixture({ columns, resizable: true });

      const table = harness.tableElement;
      const computedStyle = window.getComputedStyle(table!);
      const colSizeVar = computedStyle.getPropertyValue('--forge-data-table-column-custom-size');
      expect(colSizeVar.trim()).toBe('250px');
    });

    it('should apply default column width', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'default', header: 'Test', accessor: 'name' }];
      const harness = await createFixture({ columns, resizable: true });

      const table = harness.tableElement;
      const computedStyle = window.getComputedStyle(table!);
      const colSizeVar = computedStyle.getPropertyValue('--forge-data-table-column-default-size');
      expect(colSizeVar.trim()).toBe('172px');
    });
  });

  describe('Header Column', () => {
    const getRowHeaders = (harness: Awaited<ReturnType<typeof createFixture>>): HTMLElement[] =>
      Array.from(harness.shadowRoot.querySelectorAll('tbody:not(.empty-tbody) th'));

    it('should render body cells of the column as row headers when headerColumn is set', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'name', header: 'Name', accessor: 'name', headerColumn: true },
        { id: 'age', header: 'Age', accessor: 'age' }
      ];
      const harness = await createFixture({ columns });

      const rowHeaders = getRowHeaders(harness);
      expect(rowHeaders).toHaveLength(harness.bodyRows.length);
      expect(rowHeaders.every(cell => cell.getAttribute('scope') === 'row')).toBe(true);
      expect(harness.bodyRows[0].querySelectorAll('td')).toHaveLength(1);
    });

    it('should render body cells as data cells when headerColumn is not set', async () => {
      const harness = await createFixture({ columns: [{ header: 'Name', accessor: 'name' }] });

      expect(getRowHeaders(harness)).toHaveLength(0);
    });

    it('should keep the header cell of the column as a column header', async () => {
      const harness = await createFixture({ columns: [{ header: 'Name', accessor: 'name', headerColumn: true }] });

      expect(harness.headerCells[0].getAttribute('scope')).not.toBe('row');
    });

    it('should expose row headers in the accessibility tree', async () => {
      await createFixture({ columns: [{ header: 'Name', accessor: 'name', headerColumn: true }] });

      await vi.waitFor(async () => {
        const { roles } = await getTableAccessibility();
        expect(roles).toContain('rowheader');
      });
    });

    it('should select the cell when cell selection is on and the cell is a row header', async () => {
      const harness = await createFixture({ cellSelection: true, columns: [{ id: 'name', header: 'Name', accessor: 'name', headerColumn: true }] });

      const [cell] = getRowHeaders(harness);
      cell.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 }));
      await harness.element.updateComplete;

      expect(cell.classList.contains('cell-selected')).toBe(true);
    });
  });

  describe('Column Alignment', () => {
    it.each(['start', 'center', 'end'] as const)('should align body cell text to %s when align is set', async align => {
      const columns: ColumnDef<TestData>[] = [{ header: 'Name', accessor: 'name', footer: 'Total', align }];
      const harness = await createFixture({ columns });

      expect(getComputedStyle(harness.bodyCells[0]).textAlign).toBe(align);
    });

    it.each([
      ['start', 'flex-start'],
      ['center', 'center'],
      ['end', 'flex-end']
    ] as const)('should justify cell content to %s when align is set', async (align, justifyContent) => {
      const columns: ColumnDef<TestData>[] = [
        { header: 'Actions', id: 'actions', align, cell: actionCell([{ text: 'Edit', icon: 'edit', onClick: () => undefined }]) }
      ];
      const harness = await createFixture({ columns });

      const cellContent = harness.bodyCells[0].querySelector('.cell-content') as HTMLElement;
      expect(getComputedStyle(cellContent).justifyContent).toBe(justifyContent);
    });

    it.each([
      ['forge-icon-button', 'Edit', undefined],
      ['forge-button', 'Archive', 'button']
    ] as const)('should render %s dense in an actions cell when dense is true', async (tag, text, type) => {
      const columns: ColumnDef<TestData>[] = [
        { header: 'Actions', id: 'actions', cell: actionCell([{ text, icon: type ? undefined : 'edit', type, onClick: () => undefined }]) }
      ];
      const regular = await createFixture({ columns });
      const regularHeight = regular.bodyCells[0].querySelector(tag)?.getBoundingClientRect().height ?? 0;
      const dense = await createFixture({ columns, dense: true });
      const denseHeight = dense.bodyCells[0].querySelector(tag)?.getBoundingClientRect().height ?? 0;

      expect(denseHeight).toBeGreaterThan(0);
      expect(denseHeight).toBeLessThan(regularHeight);
    });

    it('should open a menu of the items instead of calling onClick when an action has items', async () => {
      const onClick = vi.fn();
      const onItemClick = vi.fn();
      const columns: ColumnDef<TestData>[] = [
        {
          header: 'Actions',
          id: 'actions',
          cell: actionCell([
            {
              text: 'More',
              icon: 'more_vert',
              onClick,
              items: [
                { text: 'Duplicate', onClick: onItemClick },
                'divider',
                {
                  label: 'View',
                  items: [
                    { text: 'Pinned', type: 'checkbox', checked: true },
                    { text: 'Compact', type: 'radio', checked: row => row.index !== 0 }
                  ]
                }
              ]
            }
          ])
        }
      ];
      const harness = await createFixture({ columns });
      const cell = harness.bodyCells[0];
      const menu = cell.querySelector('forge-dropdown-menu') as HTMLElement & { open: boolean; updateComplete: Promise<boolean> };
      const button = cell.querySelector('forge-icon-button') as HTMLElement;

      button.click();
      await menu.updateComplete;

      expect(menu.open).toBe(true);
      expect(onClick).not.toHaveBeenCalled();
      expect(menu.querySelector('forge-dropdown-menu-item-checkbox')?.textContent).toBe('Pinned');
      expect((menu.querySelector('forge-dropdown-menu-item-checkbox') as HTMLElement & { checked: boolean }).checked).toBe(true);
      expect((menu.querySelector('forge-dropdown-menu-item-radio') as HTMLElement & { checked: boolean }).checked).toBe(false);

      (menu.querySelector('forge-dropdown-menu-item') as HTMLElement).click();

      expect(onItemClick).toHaveBeenCalledTimes(1);
    });

    it('should render dividers and labeled groups in an action menu', async () => {
      const columns: ColumnDef<TestData>[] = [
        {
          header: 'Actions',
          id: 'actions',
          cell: actionCell([
            {
              text: 'More',
              icon: 'more_vert',
              items: [{ text: 'Duplicate' }, 'divider', { label: 'View', items: [{ text: 'Pinned', type: 'checkbox' }, 'divider', { text: 'Compact' }] }]
            }
          ])
        }
      ];
      const harness = await createFixture({ columns });
      const menu = harness.bodyCells[0].querySelector('forge-dropdown-menu') as HTMLElement;
      const group = menu.querySelector(':scope > forge-dropdown-menu-group') as HTMLElement & { label: string };

      expect(Array.from(menu.children).map(child => child.localName)).toEqual(['forge-dropdown-menu-item', 'forge-divider', 'forge-dropdown-menu-group']);
      expect(group.label).toBe('View');
      expect(Array.from(group.children).map(child => child.localName)).toEqual([
        'forge-dropdown-menu-item-checkbox',
        'forge-divider',
        'forge-dropdown-menu-item'
      ]);
    });

    it('should set the attributes of buttons and menu items from a static object or a callback of the row', async () => {
      const columns: ColumnDef<TestData>[] = [
        {
          header: 'Actions',
          id: 'actions',
          cell: actionCell([
            {
              text: 'More',
              icon: 'more_vert',
              attributes: { 'data-kind': 'more' },
              items: [
                { text: 'Flagged', type: 'checkbox', attributes: row => ({ name: `flagged-${row.index}`, value: 'yes' }) },
                { text: 'Large', type: 'radio', attributes: { name: 'size', value: 'large' } }
              ]
            }
          ])
        }
      ];
      const harness = await createFixture({ columns });
      const [firstCell, secondCell] = harness.bodyCells;
      const getCheckbox = (cell: Element): HTMLElement => cell.querySelector('forge-dropdown-menu-item-checkbox') as HTMLElement;

      expect(firstCell.querySelector('forge-icon-button')?.getAttribute('data-kind')).toBe('more');
      expect(getCheckbox(firstCell).getAttribute('name')).toBe('flagged-0');
      expect(getCheckbox(firstCell).getAttribute('value')).toBe('yes');
      expect(getCheckbox(secondCell).getAttribute('name')).toBe('flagged-1');
      expect(firstCell.querySelector('forge-dropdown-menu-item-radio')?.getAttribute('name')).toBe('size');
    });

    it('should render icon button icons smaller in an actions cell when dense is true', async () => {
      const columns: ColumnDef<TestData>[] = [
        { header: 'Actions', id: 'actions', cell: actionCell([{ text: 'Edit', icon: 'edit', onClick: () => undefined }]) }
      ];
      const regular = await createFixture({ columns });
      const regularWidth = regular.bodyCells[0].querySelector('forge-icon')?.getBoundingClientRect().width ?? 0;
      const dense = await createFixture({ columns, dense: true });
      const denseWidth = dense.bodyCells[0].querySelector('forge-icon')?.getBoundingClientRect().width ?? 0;

      expect(denseWidth).toBeGreaterThan(0);
      expect(denseWidth).toBeLessThan(regularWidth);
    });

    it('should not align header or footer cell text when align is set', async () => {
      const columns: ColumnDef<TestData>[] = [{ header: 'Name', accessor: 'name', footer: 'Total', align: 'end' }];
      const harness = await createFixture({ columns });

      expect(getComputedStyle(harness.headerCells[0]).textAlign).not.toBe('end');
      expect(getComputedStyle(harness.footerCells[0]).textAlign).not.toBe('end');
    });

    it('should not align cell text when align is not set', async () => {
      const columns: ColumnDef<TestData>[] = [{ header: 'Name', accessor: 'name' }];
      const harness = await createFixture({ columns });

      expect(getComputedStyle(harness.bodyCells[0]).textAlign).toBe('start');
    });

    it.each([
      ['NumberFormatter', () => new NumberFormatter()],
      ['CurrencyFormatter', () => new CurrencyFormatter()]
    ])('should align body cell text to end when a %s is used and align is not set', async (_name, createFormatter) => {
      const columns: ColumnDef<TestData>[] = [{ header: 'ID', accessor: 'id', format: createFormatter() }];
      const harness = await createFixture({ columns });

      expect(getComputedStyle(harness.bodyCells[0]).textAlign).toBe('end');
    });

    it.each([
      ['NumberFormatter', () => new NumberFormatter(), 'data-number-format'],
      ['CurrencyFormatter', () => new CurrencyFormatter(), 'data-currency-format']
    ])('should set the format attribute on body cells when a %s is used', async (_name, createFormatter, attribute) => {
      const columns: ColumnDef<TestData>[] = [{ header: 'ID', accessor: 'id', format: createFormatter() }];
      const harness = await createFixture({ columns });

      expect(harness.bodyCells[0].hasAttribute(attribute)).toBe(true);
      expect(harness.headerCells[0].hasAttribute(attribute)).toBe(false);
    });

    it('should not set align when a formatter is used', async () => {
      const columns: ColumnDef<TestData>[] = [{ header: 'ID', accessor: 'id', format: new NumberFormatter() }];
      const harness = await createFixture({ columns });

      expect(harness.bodyCells[0].hasAttribute('data-align')).toBe(false);
    });

    it('should prefer align over the formatter default when both are set', async () => {
      const columns: ColumnDef<TestData>[] = [{ header: 'ID', accessor: 'id', format: new NumberFormatter(), align: 'start' }];
      const harness = await createFixture({ columns });

      expect(getComputedStyle(harness.bodyCells[0]).textAlign).toBe('start');
    });

    it('should not align body cell text for an accessor function', async () => {
      const columns: ColumnDef<TestData>[] = [{ header: 'ID', accessor: row => `#${row.id}` }];
      const harness = await createFixture({ columns });

      expect(getComputedStyle(harness.bodyCells[0]).textAlign).toBe('start');
    });

    it('should align only the columns that set align', async () => {
      const columns: ColumnDef<TestData>[] = [
        { header: 'ID', accessor: 'id', align: 'end' },
        { header: 'Name', accessor: 'name' }
      ];
      const harness = await createFixture({ columns });

      const [idCell, nameCell] = harness.getBodyRowByIndex(0)?.querySelectorAll('td') ?? [];
      expect(getComputedStyle(idCell).textAlign).toBe('end');
      expect(getComputedStyle(nameCell).textAlign).not.toBe('end');
    });
  });

  describe('Column menu opt-in', () => {
    const getMenu = (harness: DataTableHarness, columnId: string): Element | null | undefined =>
      harness.getHeaderCellById(columnId)?.querySelector('forge-data-table-column-menu');
    const getMenuLabels = (harness: DataTableHarness, columnId: string): Array<string | undefined> =>
      [...(getMenu(harness, columnId)?.shadowRoot?.querySelectorAll(`forge-dropdown-menu > ${MENU_ITEM_SELECTOR}`) ?? [])].map(item =>
        item.querySelector(':scope > span')?.textContent?.trim()
      );

    it('should not render a column menu when nothing is offered for the columns', async () => {
      const harness = await createFixture();

      expect(harness.shadowRoot.querySelectorAll('thead forge-data-table-column-menu')).toHaveLength(0);
    });

    it('should offer hide in the menu of every column when the table is hideable', async () => {
      const harness = await createFixture({ hideable: true });

      expect(harness.shadowRoot.querySelectorAll('thead forge-data-table-column-menu')).toHaveLength(TEST_COLUMNS.length);
      expect(getMenuLabels(harness, 'name')).toEqual(['Hide']);
    });

    it('should offer hide only for the column that is hideable when the table is not', async () => {
      const columns: ColumnDef<TestData>[] = TEST_COLUMNS.map(column => ({ ...column, hideable: column.id === 'name' ? true : undefined }));
      const harness = await createFixture({ columns });

      expect(getMenuLabels(harness, 'name')).toEqual(['Hide']);
      expect(getMenu(harness, 'id')).toBeNull();
    });

    it('should not offer hide for a column that is not hideable when the table is', async () => {
      const columns: ColumnDef<TestData>[] = TEST_COLUMNS.map(column => ({ ...column, hideable: column.id === 'name' ? false : undefined }));
      const harness = await createFixture({ columns, hideable: true });

      expect(getMenu(harness, 'name')).toBeNull();
      expect(getMenuLabels(harness, 'id')).toEqual(['Hide']);
    });

    it('should offer pin only when the table or the column is pinnable', async () => {
      const columns: ColumnDef<TestData>[] = TEST_COLUMNS.map(column => ({ ...column, pinnable: column.id === 'name' ? true : undefined }));
      const harness = await createFixture({ columns });

      expect(getMenuLabels(harness, 'name')).toEqual(['Pin']);
      expect(getMenu(harness, 'id')).toBeNull();
    });

    it('should offer fit content for a column that is resizable in a table that is not', async () => {
      const columns: ColumnDef<TestData>[] = TEST_COLUMNS.map(column => ({ ...column, resizable: column.id === 'name' ? true : undefined }));
      const harness = await createFixture({ columns });

      expect(getMenuLabels(harness, 'name')).toEqual(['Fit content']);
      expect(getMenu(harness, 'id')).toBeNull();
      expect(harness.getHeaderCellById('name')?.querySelector('.resizer')).not.toBeNull();
      expect(harness.getHeaderCellById('id')?.querySelector('.resizer')).toBeNull();
    });

    it('should offer group in the menu of every column when the table is groupable', async () => {
      const harness = await createFixture({ groupable: true });

      expect(getMenuLabels(harness, 'name')).toEqual(['Group']);
    });

    it('should offer group only for the column that is groupable when the table is not', async () => {
      const columns: ColumnDef<TestData>[] = TEST_COLUMNS.map(column => ({ ...column, groupable: column.id === 'name' ? true : undefined }));
      const harness = await createFixture({ columns });

      expect(getMenuLabels(harness, 'name')).toEqual(['Group']);
      expect(getMenu(harness, 'id')).toBeNull();
    });

    it('should not offer group for a column that is not groupable when the table is', async () => {
      const columns: ColumnDef<TestData>[] = TEST_COLUMNS.map(column => ({ ...column, groupable: column.id === 'name' ? false : undefined }));
      const harness = await createFixture({ columns, groupable: true });

      expect(getMenu(harness, 'name')).toBeNull();
      expect(getMenuLabels(harness, 'id')).toEqual(['Group']);
    });

    it('should offer rename in the menu of every column with a string header when the table is renamable', async () => {
      const harness = await createFixture({ renamable: true });

      expect(getMenuLabels(harness, 'name')).toEqual(['Rename']);
      expect(getMenuLabels(harness, 'id')).toEqual(['Rename']);
    });

    it('should not offer rename for a column that is not renamable when the table is', async () => {
      const columns: ColumnDef<TestData>[] = TEST_COLUMNS.map(column => ({ ...column, renamable: column.id === 'name' ? false : undefined }));
      const harness = await createFixture({ columns, renamable: true });

      expect(getMenu(harness, 'name')).toBeNull();
      expect(getMenuLabels(harness, 'id')).toEqual(['Rename']);
    });

    it('should rename a header by double clicking it when the table is renamable', async () => {
      const harness = await createFixture({ renamable: true });

      harness
        .getHeaderCellById('name')
        ?.querySelector('.cell-content')
        ?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, composed: true }));
      await harness.element.updateComplete;

      expect(harness.getHeaderCellById('name')?.querySelector('.rename-input')).not.toBeNull();
    });

    it('should not make the columns the table adds renamable when the table is', async () => {
      const harness = await createFixture({ renamable: true, rowSelection: 'multiple', grouping: ['name'], singleGroupColumn: true });

      expect(harness.shadowRoot.querySelectorAll('thead th.select-column forge-data-table-column-menu')).toHaveLength(0);
      expect(harness.shadowRoot.querySelector('thead th[data-column-id="GROUPS_COLUMN_ID"] forge-data-table-column-menu')).toBeNull();
    });

    it('should render the menu only for the columns that have items', async () => {
      const columns: ColumnDef<TestData>[] = TEST_COLUMNS.map(column => ({ ...column, renamable: column.id === 'name' }));
      const harness = await createFixture({ columns });

      expect(getMenuLabels(harness, 'name')).toEqual(['Rename']);
      expect(harness.shadowRoot.querySelectorAll('thead forge-data-table-column-menu')).toHaveLength(1);
    });

    it('should render the menus when the table becomes hideable after the first render', async () => {
      const harness = await createFixture();

      harness.element.hideable = true;
      await harness.element.updateComplete;

      expect(harness.shadowRoot.querySelectorAll('thead forge-data-table-column-menu')).toHaveLength(TEST_COLUMNS.length);
    });

    it('should hide a column from its menu once the table is hideable', async () => {
      const harness = await createFixture({ hideable: true });

      await chooseMenuAction(harness, 'name', 'Hide');

      expect(harness.getHeaderCellById('name')).toBeNull();
    });
  });

  describe('Column Visibility', () => {
    it('should hide column by default when hidden is true', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'id', header: 'ID', accessor: 'id' },
        { id: 'name', header: 'Name', accessor: 'name', hidden: true }
      ];
      const harness = await createFixture({ columns });

      expect(harness.headerCells.length).toBe(1);
      expect(harness.getHeaderCellById('name')).toBeNull();
    });

    it('should hide column via hideColumn method', async () => {
      const harness = await createFixture();

      expect(harness.headerCells.length).toBe(4);

      harness.element.hideColumn('name');
      await harness.element.updateComplete;

      expect(harness.headerCells.length).toBe(3);
      expect(harness.getHeaderCellById('name')).toBeNull();
    });

    it('should show column via showColumn method', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'id', header: 'ID', accessor: 'id' },
        { id: 'name', header: 'Name', accessor: 'name', hidden: true }
      ];
      const harness = await createFixture({ columns });

      expect(harness.getHeaderCellById('name')).toBeNull();

      harness.element.showColumn('name');
      await harness.element.updateComplete;

      expect(harness.getHeaderCellById('name')).not.toBeNull();
    });

    it('should toggle column visibility via toggleColumnVisibility method', async () => {
      const harness = await createFixture();

      expect(harness.getHeaderCellById('name')).not.toBeNull();

      harness.element.toggleColumnVisibility('name');
      await harness.element.updateComplete;

      expect(harness.getHeaderCellById('name')).toBeNull();

      harness.element.toggleColumnVisibility('name');
      await harness.element.updateComplete;

      expect(harness.getHeaderCellById('name')).not.toBeNull();
    });

    it('should emit column visibility event when visibility changes', async () => {
      const harness = await createFixture();
      const events: ColumnVisibilityState[] = [];
      harness.element.addEventListener('forge-data-table-column-visibility', (evt: Event) => events.push((evt as CustomEvent<ColumnVisibilityState>).detail));

      harness.element.hideColumn('name');
      await harness.element.updateComplete;

      expect(events.length).toBe(1);
      expect(events[0].name).toBe(false);
    });

    it('should update columnVisibility property when visibility changes', async () => {
      const harness = await createFixture();

      harness.element.hideColumn('name');
      await harness.element.updateComplete;

      expect(harness.element.columnVisibility.name).toBe(false);
    });

    it('should respect hideable: false on column', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'id', header: 'ID', accessor: 'id', hideable: false },
        { id: 'name', header: 'Name', accessor: 'name' }
      ];
      const harness = await createFixture({ columns });

      harness.element.hideColumn('id');
      await harness.element.updateComplete;

      expect(harness.getHeaderCellById('id')).not.toBeNull();
    });

    it('should open the column menu when a header cell is right-clicked', async () => {
      const harness = await createFixture({ hideable: true });

      await harness.contextMenuHeaderCell(1);

      await vi.waitFor(() => expect(harness.getColumnMenuDropdown('name')?.open).toBe(true));
    });

    it('should position the column menu at the cursor when a header cell is right-clicked', async () => {
      const harness = await createFixture({ hideable: true });
      const clientX = 240;
      const clientY = 180;

      harness.getHeaderCellByIndex(1)?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, composed: true, cancelable: true, clientX, clientY }));

      const dropdown = await vi.waitFor(() => {
        const match = harness.getColumnMenuDropdown('name');
        expect(match?.open).toBe(true);
        return match as HTMLElement;
      });
      await vi.waitFor(() => {
        const rect = dropdown.shadowRoot?.querySelector('.menu')?.getBoundingClientRect();
        expect(rect).toBeDefined();
        expect(Math.abs((rect?.left ?? 0) - clientX)).toBeLessThan(8);
        expect(Math.abs((rect?.top ?? 0) - clientY)).toBeLessThan(8);
      });
    });

    it('should anchor the column menu to its button when opened after a context menu', async () => {
      const harness = await createFixture({ hideable: true });
      const header = harness.getHeaderCellById('name') as HTMLElement;
      const columnMenu = header.querySelector('forge-data-table-column-menu') as HTMLElement;
      const button = columnMenu.shadowRoot?.querySelector('forge-icon-button') as HTMLElement;
      header.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, composed: true, cancelable: true, clientX: 600, clientY: 400 }));
      const dropdown = await vi.waitFor(() => {
        const match = harness.getColumnMenuDropdown('name');
        expect(match?.open).toBe(true);
        return match as HTMLElement & { open: boolean; updateComplete: Promise<boolean> };
      });

      dropdown.open = false;
      await vi.waitFor(() => expect(dropdown.shadowRoot?.querySelector('forge-popover')?.open).toBe(false));
      await userEvent.click(button);

      await vi.waitFor(() => {
        expect(dropdown.open).toBe(true);
        const menuRect = dropdown.shadowRoot?.querySelector('.menu')?.getBoundingClientRect();
        const buttonRect = button.getBoundingClientRect();
        expect(Math.abs((menuRect?.left ?? 0) - buttonRect.left)).toBeLessThan(buttonRect.width + 8);
        expect(Math.abs((menuRect?.top ?? 0) - buttonRect.bottom)).toBeLessThan(16);
      });
    });

    it('should close the column menu when a context menu event fires outside of it', async () => {
      const harness = await createFixture({ hideable: true });
      await harness.contextMenuHeaderCell(1);
      const dropdown = await vi.waitFor(() => {
        const match = harness.getColumnMenuDropdown('name');
        expect(match?.open).toBe(true);
        return match as HTMLElement & { open: boolean; updateComplete: Promise<boolean> };
      });

      document.body.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, composed: true, cancelable: true }));

      await vi.waitFor(() => expect(dropdown.open).toBe(false));
    });

    it('should close the open column menu and open the one for the header that was right-clicked', async () => {
      const harness = await createFixture({ hideable: true });
      await harness.contextMenuHeaderCell(1);
      await vi.waitFor(() => expect(harness.getColumnMenuDropdown('name')?.open).toBe(true));

      await harness.contextMenuHeaderCell(2);

      await vi.waitFor(() => {
        expect(harness.getColumnMenuDropdown('name')?.open).toBe(false);
        expect(harness.getColumnMenuDropdown('age')?.open).toBe(true);
      });
    });

    it('should keep the column menu open when a context menu event fires inside of it', async () => {
      const harness = await createFixture({ hideable: true });
      await harness.contextMenuHeaderCell(1);
      const dropdown = await vi.waitFor(() => {
        const match = harness.getColumnMenuDropdown('name');
        expect(match?.open).toBe(true);
        return match as HTMLElement & { open: boolean; updateComplete: Promise<boolean> };
      });

      dropdown.querySelector('forge-dropdown-menu-item')?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, composed: true, cancelable: true }));
      await new Promise(resolve => setTimeout(resolve, 50));

      expect(dropdown.open).toBe(true);
    });

    it('should prevent the browser context menu when a header cell is right-clicked', async () => {
      const harness = await createFixture({ hideable: true });
      const event = new MouseEvent('contextmenu', { bubbles: true, composed: true, cancelable: true });

      harness.getHeaderCellByIndex(1)?.dispatchEvent(event);

      expect(event.defaultPrevented).toBe(true);
    });

    it('should not open a column menu when the select column header is right-clicked', async () => {
      const harness = await createFixture({ rowSelection: 'single' });
      const event = new MouseEvent('contextmenu', { bubbles: true, composed: true, cancelable: true });

      harness.getHeaderCellByIndex(0)?.dispatchEvent(event);

      expect(event.defaultPrevented).toBe(false);
    });
  });

  describe('Column Ordering', () => {
    it('should initialize column order when reorderable is true', async () => {
      const harness = await createFixture({ reorderable: true });

      expect(harness.element.columnOrder.length).toBe(TEST_COLUMNS.length);
      expect(harness.element.columnOrder).toEqual(['id', 'name', 'age', 'email']);
    });

    it('should emit column order event when order changes', async () => {
      const harness = await createFixture({ reorderable: true });
      const events: string[][] = [];
      harness.element.addEventListener('forge-data-table-column-order', (evt: Event) => events.push((evt as CustomEvent<string[]>).detail));

      const nameHeader = harness.getHeaderCellById('name');
      const idHeader = harness.getHeaderCellById('id');
      const nameContainer = nameHeader?.querySelector('.cell-container') as HTMLElement;
      const idHeaderElement = idHeader as HTMLElement;

      const dragStartEvent = new DragEvent('dragstart', {
        bubbles: true,
        composed: true,
        dataTransfer: new DataTransfer()
      });
      nameContainer.dispatchEvent(dragStartEvent);

      const dragOverEvent = new DragEvent('dragover', {
        bubbles: true,
        composed: true,
        dataTransfer: new DataTransfer()
      });
      idHeaderElement.dispatchEvent(dragOverEvent);

      const dropEvent = new DragEvent('drop', {
        bubbles: true,
        composed: true,
        dataTransfer: new DataTransfer()
      });
      idHeaderElement.dispatchEvent(dropEvent);

      await harness.element.updateComplete;

      expect(events.length).toBeGreaterThan(0);
    });

    it('should update columnOrder property when order changes', async () => {
      const harness = await createFixture({ reorderable: true });

      const originalOrder = [...harness.element.columnOrder];
      expect(originalOrder).toEqual(['id', 'name', 'age', 'email']);

      harness.element.columnOrder = ['name', 'id', 'age', 'email'];
      await harness.element.updateComplete;

      expect(harness.element.columnOrder).toEqual(['name', 'id', 'age', 'email']);
    });

    it('should allow dragging column headers when reorderable', async () => {
      const harness = await createFixture({ reorderable: true });

      const headerCells = harness.headerCells;
      headerCells.forEach(cell => {
        const container = cell.querySelector('.cell-container');
        expect(container?.getAttribute('draggable')).toBe('true');
      });
    });

    it('should reorder columns on drag and drop', async () => {
      const harness = await createFixture({ reorderable: true });

      const nameHeader = harness.getHeaderCellById('name');
      const idHeader = harness.getHeaderCellById('id');

      const nameContainer = nameHeader?.querySelector('.cell-container') as HTMLElement;
      const idHeaderElement = idHeader as HTMLElement;

      const dragStartEvent = new DragEvent('dragstart', {
        bubbles: true,
        composed: true,
        dataTransfer: new DataTransfer()
      });
      nameContainer.dispatchEvent(dragStartEvent);

      const dragOverEvent = new DragEvent('dragover', {
        bubbles: true,
        composed: true,
        dataTransfer: new DataTransfer()
      });
      idHeaderElement.dispatchEvent(dragOverEvent);

      const dropEvent = new DragEvent('drop', {
        bubbles: true,
        composed: true,
        dataTransfer: new DataTransfer()
      });
      idHeaderElement.dispatchEvent(dropEvent);

      const dragEndEvent = new DragEvent('dragend', {
        bubbles: true,
        composed: true
      });
      nameContainer.dispatchEvent(dragEndEvent);

      await harness.element.updateComplete;

      const newOrder = harness.element.columnOrder;
      const nameIndex = newOrder.indexOf('name');
      const idIndex = newOrder.indexOf('id');
      expect(nameIndex).toBeLessThan(idIndex);
    });

    it('should animate the columns to their new place when the order changes', async () => {
      const harness = await createFixture({ reorderable: true });

      harness.element.setColumnOrder(['name', 'id', 'age', 'email']);
      await harness.element.updateComplete;

      const animatedHeader = harness.getHeaderCellById('name') as HTMLElement;
      const animatedCell = harness.element.shadowRoot?.querySelector<HTMLElement>('tbody td[data-column-key="name"]');
      const staticHeader = harness.getHeaderCellById('email') as HTMLElement;
      expect(animatedHeader.getAnimations().length).toBe(1);
      expect(animatedCell?.getAnimations().length).toBe(1);
      expect(staticHeader.getAnimations().length).toBe(0);
    });

    describe('when the user prefers reduced motion', () => {
      beforeEach(async () => {
        await cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      });

      afterEach(async () => {
        await cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: '' }] });
      });

      it('should not animate the columns when the order changes', async () => {
        const harness = await createFixture({ reorderable: true });

        harness.element.setColumnOrder(['name', 'id', 'age', 'email']);
        await harness.element.updateComplete;

        const headers = Array.from(harness.element.shadowRoot?.querySelectorAll<HTMLElement>('th[data-column-id]') ?? []);
        expect(headers.flatMap(header => header.getAnimations())).toEqual([]);
      });
    });

    it('should not allow dragging select column', async () => {
      const harness = await createFixture({ reorderable: true, rowSelection: 'single' });

      const selectHeader = harness.shadowRoot.querySelector('thead th.select-column');
      const container = selectHeader?.querySelector('.cell-container');
      expect(container?.getAttribute('draggable')).toBe('false');
    });

    it('should respect reorderable: false on column', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'id', header: 'ID', accessor: 'id', reorderable: false },
        { id: 'name', header: 'Name', accessor: 'name' }
      ];
      const harness = await createFixture({ columns, reorderable: true });

      const idHeader = harness.getHeaderCellById('id');
      const nameHeader = harness.getHeaderCellById('name');
      const idContainer = idHeader?.querySelector('.cell-container');
      const nameContainer = nameHeader?.querySelector('.cell-container');

      expect(idContainer?.getAttribute('draggable')).toBe('false');
      expect(nameContainer?.getAttribute('draggable')).toBe('true');
    });

    it('should clear column order when reorderable changes to false', async () => {
      const harness = await createFixture({ reorderable: true });

      expect(harness.element.columnOrder.length).toBeGreaterThan(0);

      harness.element.reorderable = false;
      await harness.element.updateComplete;

      expect(harness.element.columnOrder.length).toBe(0);
    });

    it('should include select column in order when row selection enabled', async () => {
      const harness = await createFixture({ reorderable: true, rowSelection: 'single' });

      expect(harness.element.columnOrder).toContain('SELECT_COLUMN_ID');
      expect(harness.element.columnOrder.length).toBe(TEST_COLUMNS.length + 1);
    });
  });

  describe('Column Resizing', () => {
    it('should show resizers when resizable is true', async () => {
      const harness = await createFixture({ resizable: true });

      expect(harness.resizers.length).toBeGreaterThan(0);
    });

    it('should not show resizers when resizable is false', async () => {
      const harness = await createFixture({ resizable: false });

      expect(harness.resizers.length).toBe(0);
    });

    it('should respect resizable: false on column', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'id', header: 'ID', accessor: 'id', resizable: false },
        { id: 'name', header: 'Name', accessor: 'name' }
      ];
      const harness = await createFixture({ columns, resizable: true });

      const idHeader = harness.getHeaderCellById('id');
      const nameHeader = harness.getHeaderCellById('name');
      const idResizer = idHeader?.querySelector('.resizer');
      const nameResizer = nameHeader?.querySelector('.resizer');

      expect(idResizer).toBeNull();
      expect(nameResizer).not.toBeNull();
    });

    it('should apply resizing class when mousedown on resizer', async () => {
      const harness = await createFixture({ resizable: true });

      const resizer = harness.resizers[0];
      expect(resizer).not.toBeNull();
      expect(resizer.classList.contains('resizing')).toBe(false);

      const mouseDownEvent = new MouseEvent('mousedown', { bubbles: true, composed: true });
      resizer.dispatchEvent(mouseDownEvent);
      await harness.element.updateComplete;

      expect(resizer.classList.contains('resizing')).toBe(true);
    });

    it('should apply column size CSS variables', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'id', header: 'ID', accessor: 'id', width: 100 },
        { id: 'name', header: 'Name', accessor: 'name', width: 200 }
      ];
      const harness = await createFixture({ columns, resizable: true });

      const table = harness.tableElement;
      const computedStyle = window.getComputedStyle(table!);
      const idSizeVar = computedStyle.getPropertyValue('--forge-data-table-column-id-size');
      const nameSizeVar = computedStyle.getPropertyValue('--forge-data-table-column-name-size');

      expect(idSizeVar.trim()).toBe('100px');
      expect(nameSizeVar.trim()).toBe('200px');
    });

    describe('resizing by dragging', () => {
      const getHeaderWidth = (harness: DataTableHarness, columnId: string): number => harness.getHeaderCellById(columnId)?.getBoundingClientRect().width ?? 0;
      const getBodyCellWidth = (harness: DataTableHarness, columnId: string): number =>
        harness.getBodyRowByIndex(0)?.querySelector<HTMLElement>(`[data-column-key="${columnId}"]`)?.getBoundingClientRect().width ?? 0;

      const startResize = async (harness: DataTableHarness, columnId: string): Promise<{ x: number; y: number }> => {
        const resizer = harness.getHeaderCellById(columnId)?.querySelector<HTMLElement>('.resizer') as HTMLElement;
        const { x, y } = resizer.getBoundingClientRect();
        resizer.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, composed: true, clientX: x + 2, clientY: y + 2, button: 0 }));
        await harness.element.updateComplete;
        return { x: x + 2, y: y + 2 };
      };

      const dragBy = async (harness: DataTableHarness, start: { x: number; y: number }, distance: number): Promise<void> => {
        document.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: start.x + distance, clientY: start.y }));
        await harness.element.updateComplete;
        await new Promise(resolve => requestAnimationFrame(resolve));
      };

      const endResize = (start: { x: number; y: number }, distance: number): void => {
        document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, clientX: start.x + distance, clientY: start.y }));
      };

      it('should resize the header and body cells of the column when its resizer is dragged', async () => {
        const harness = await createFixture({ resizable: true });
        const headerWidth = getHeaderWidth(harness, 'name');

        const start = await startResize(harness, 'name');
        await dragBy(harness, start, 60);
        endResize(start, 60);

        expect(getHeaderWidth(harness, 'name')).toBe(headerWidth + 60);
        expect(getBodyCellWidth(harness, 'name')).toBe(headerWidth + 60);
      });

      it('should keep the width of a resized column when a presentational property changes', async () => {
        const harness = await createFixture({ resizable: true });
        const start = await startResize(harness, 'name');
        await dragBy(harness, start, 80);
        endResize(start, 80);
        const resizedWidth = getHeaderWidth(harness, 'name');

        harness.element.stickyHeader = true;
        harness.element.stickyFooter = true;
        harness.element.virtualized = true;
        await harness.element.updateComplete;

        expect(getHeaderWidth(harness, 'name')).toBe(resizedWidth);
      });

      it('should keep the width of a resized column when row selection and filtering are toggled', async () => {
        const harness = await createFixture({ resizable: true });
        const start = await startResize(harness, 'name');
        await dragBy(harness, start, 80);
        endResize(start, 80);
        const resizedWidth = getHeaderWidth(harness, 'name');

        harness.element.rowSelection = 'multiple';
        harness.element.filterable = true;
        await harness.element.updateComplete;

        expect(getHeaderWidth(harness, 'name')).toBe(resizedWidth);
      });

      it('should reset the widths when the columns are replaced', async () => {
        const harness = await createFixture({ resizable: true });
        const headerWidth = getHeaderWidth(harness, 'name');
        const start = await startResize(harness, 'name');
        await dragBy(harness, start, 80);
        endResize(start, 80);

        harness.element.columns = [...TEST_COLUMNS];
        await harness.element.updateComplete;

        expect(getHeaderWidth(harness, 'name')).toBe(headerWidth);
      });

      it('should not render the rows again while a column is being resized', async () => {
        const harness = await createFixture({ resizable: true });
        const getRowName = vi.fn((_row: TestData, index: number) => `Row ${index + 1}`);
        harness.element.getRowName = getRowName;
        await harness.element.updateComplete;
        getRowName.mockClear();

        const start = await startResize(harness, 'name');
        await dragBy(harness, start, 20);
        await dragBy(harness, start, 40);
        endResize(start, 40);

        expect(getRowName).not.toHaveBeenCalled();
      });

      it('should render the rows again when a column is resized while columns are pinned', async () => {
        const columns: ColumnDef<TestData>[] = TEST_COLUMNS.map(column => (column.id === 'id' ? { ...column, pin: 'start' as const } : column));
        const harness = await createFixture({ columns, resizable: true });
        const getRowName = vi.fn((_row: TestData, index: number) => `Row ${index + 1}`);
        harness.element.getRowName = getRowName;
        await harness.element.updateComplete;
        getRowName.mockClear();

        const start = await startResize(harness, 'id');
        await dragBy(harness, start, 20);
        endResize(start, 20);

        expect(getRowName).toHaveBeenCalled();
      });
    });

    describe('fit content', () => {
      const getCellWidth = (harness: DataTableHarness, columnId: string): number => harness.getHeaderCellById(columnId)?.getBoundingClientRect().width ?? 0;
      const getBodyCell = (harness: DataTableHarness, columnId: string, rowIndex: number): HTMLElement =>
        harness.getBodyRowByIndex(rowIndex)?.querySelector(`[data-column-key="${columnId}"]`) as HTMLElement;

      it('should shrink a column to its widest cell when Fit content is chosen', async () => {
        const columns: ColumnDef<TestData>[] = [
          { id: 'id', header: 'ID', accessor: 'id', width: 400 },
          { id: 'name', header: 'Name', accessor: 'name', width: 200 }
        ];
        const harness = await createFixture({ columns, resizable: true });

        await chooseMenuAction(harness, 'id', 'Fit content');

        expect(getCellWidth(harness, 'id')).toBeLessThan(150);
        expect(getCellWidth(harness, 'name')).toBe(200);
      });

      it('should grow a column so that its longest cell is not truncated when Fit content is chosen', async () => {
        const columns: ColumnDef<TestData>[] = [{ id: 'email', header: 'Email', accessor: 'email', width: 60 }];
        const harness = await createFixture({
          columns,
          resizable: true,
          data: [...TEST_DATA, { id: 4, name: 'Dana', age: 41, email: 'a-very-long-email-address-for-dana@example.com' }]
        });

        await chooseMenuAction(harness, 'email', 'Fit content');

        harness.element.shadowRoot?.querySelectorAll<HTMLElement>('[data-column-key="email"] .cell-content').forEach(content => {
          expect(content.scrollWidth).toBeLessThanOrEqual(content.clientWidth);
        });
      });

      it('should leave the cell styles as they were', async () => {
        const harness = await createFixture({ resizable: true });
        const content = getBodyCell(harness, 'name', 0).querySelector('.cell-content') as HTMLElement;
        const styleBefore = content.getAttribute('style');

        await chooseMenuAction(harness, 'name', 'Fit content');

        expect(content.getAttribute('style')).toBe(styleBefore);
      });
    });
  });

  describe('Column Pinning', () => {
    const getHeaderIds = (harness: DataTableHarness): (string | null)[] => harness.headerCells.map(cell => cell.getAttribute('data-column-id'));
    const getInset = (cell: Element | null | undefined, property: 'insetInlineStart' | 'insetInlineEnd'): string => getComputedStyle(cell as Element)[property];

    const PINNED_COLUMNS: ColumnDef<TestData>[] = [
      { id: 'id', header: 'ID', accessor: 'id', width: 100 },
      { id: 'name', header: 'Name', accessor: 'name', width: 150, pin: 'start' },
      { id: 'age', header: 'Age', accessor: 'age', width: 80, pin: 'start' },
      { id: 'email', header: 'Email', accessor: 'email', width: 120, pin: 'end' }
    ];

    it('should not make any column sticky when no column is pinned', async () => {
      const harness = await createFixture();

      expect(harness.tableElement?.querySelector('colgroup')).toBeNull();
      expect(harness.headerCells.every(cell => getComputedStyle(cell).position !== 'sticky')).toBe(true);
    });

    it('should render start pinned columns first and end pinned columns last', async () => {
      const harness = await createFixture({ columns: PINNED_COLUMNS });

      expect(getHeaderIds(harness)).toEqual(['name', 'age', 'id', 'email']);
      expect(harness.getBodyRowByIndex(0)?.querySelectorAll('td')[0].id).toBe('name');
      expect(harness.getBodyRowByIndex(0)?.querySelectorAll('td')[3].id).toBe('email');
    });

    it('should make pinned header and body cells sticky', async () => {
      const harness = await createFixture({ columns: PINNED_COLUMNS });

      const stickyCells = [...harness.headerCells, ...harness.bodyCells].filter(cell => getComputedStyle(cell).position === 'sticky');

      expect(stickyCells.length).toBe((harness.bodyRows.length + 1) * 3);
      expect(stickyCells.some(cell => cell.getAttribute('data-column-id') === 'id' || cell.id === 'id')).toBe(false);
    });

    it('should offset pinned columns by the widths of the pinned columns before them', async () => {
      const harness = await createFixture({ columns: PINNED_COLUMNS });

      expect(getInset(harness.getHeaderCellById('name'), 'insetInlineStart')).toBe('0px');
      expect(getInset(harness.getHeaderCellById('age'), 'insetInlineStart')).toBe('150px');
      expect(getInset(harness.getHeaderCellById('email'), 'insetInlineEnd')).toBe('0px');
      expect(getInset(harness.getBodyCellByRowAndColumn(0, 1), 'insetInlineStart')).toBe('150px');
    });

    it('should apply the column width to pinned columns so that offsets match the rendered layout', async () => {
      const harness = await createFixture({ columns: PINNED_COLUMNS });

      expect(harness.getHeaderCellById('name')?.getBoundingClientRect().width).toBe(150);
      expect(harness.getHeaderCellById('age')?.getBoundingClientRect().width).toBe(80);
    });

    it('should ignore hidden columns when calculating offsets', async () => {
      const harness = await createFixture({ columns: PINNED_COLUMNS, columnVisibility: { name: false } });

      expect(getHeaderIds(harness)).toEqual(['age', 'id', 'email']);
      expect(getInset(harness.getHeaderCellById('age'), 'insetInlineStart')).toBe('0px');
    });

    it('should mark only the pinned column next to the scrollable columns as the edge', async () => {
      const harness = await createFixture({ columns: PINNED_COLUMNS });

      expect(harness.getHeaderCellById('name')?.classList.contains('pinned-edge')).toBe(false);
      expect(harness.getHeaderCellById('age')?.classList.contains('pinned-edge')).toBe(true);
      expect(harness.getHeaderCellById('id')?.classList.contains('pinned-edge')).toBe(false);
      expect(harness.getHeaderCellById('email')?.classList.contains('pinned-edge')).toBe(true);
    });

    it('should pin the child columns of a pinned column group', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'id', header: 'ID', accessor: 'id' },
        {
          id: 'person',
          header: 'Person',
          pin: 'end',
          columns: [
            { id: 'name', header: 'Name', accessor: 'name', width: 100 },
            { id: 'age', header: 'Age', accessor: 'age', width: 60, pin: 'start' }
          ]
        },
        { id: 'email', header: 'Email', accessor: 'email' }
      ];
      const harness = await createFixture({ columns });

      const bodyIds = [...(harness.getBodyRowByIndex(0)?.querySelectorAll('td') ?? [])].map(cell => cell.id);

      expect(bodyIds).toEqual(['age', 'id', 'email', 'name']);
    });

    it('should pin the row selection column ahead of start pinned columns', async () => {
      const harness = await createFixture({ columns: PINNED_COLUMNS, rowSelection: 'multiple' });

      expect(getHeaderIds(harness)[0]).toBe('SELECT_COLUMN_ID');
      expect(getInset(harness.getHeaderCellById('SELECT_COLUMN_ID'), 'insetInlineStart')).toBe('0px');
      expect(getInset(harness.getHeaderCellById('name'), 'insetInlineStart')).toBe('40px');
    });

    it('should pin and unpin a column from its column menu', async () => {
      const harness = await createFixture({ pinnable: true, columns: TEST_COLUMNS });

      await chooseMenuAction(harness, 'email', 'Start', 'Pin');
      expect(getHeaderIds(harness)).toEqual(['email', 'id', 'name', 'age']);

      await chooseMenuAction(harness, 'email', 'Unpin', 'Pin');
      expect(getHeaderIds(harness)).toEqual(['id', 'name', 'age', 'email']);
    });

    it('should keep the row selection column first when a column is pinned from the menu', async () => {
      const harness = await createFixture({ pinnable: true, columns: TEST_COLUMNS, rowSelection: 'multiple' });

      await chooseMenuAction(harness, 'email', 'Start', 'Pin');

      expect(getHeaderIds(harness).slice(0, 2)).toEqual(['SELECT_COLUMN_ID', 'email']);
    });

    it('should pin footer cells', async () => {
      const columns: ColumnDef<TestData>[] = PINNED_COLUMNS.map(column => ({ ...column, footer: column.header }));
      const harness = await createFixture({ columns });

      const pinnedFooterCells = harness.footerCells.filter(cell => getComputedStyle(cell).position === 'sticky');

      expect(pinnedFooterCells.length).toBe(3);
    });

    it('should update pinned columns when the columns change', async () => {
      const harness = await createFixture({ columns: PINNED_COLUMNS });

      harness.element.columns = TEST_COLUMNS;
      await settle(harness.element);

      expect(getHeaderIds(harness)).toEqual(['id', 'name', 'age', 'email']);
      expect(harness.tableElement?.querySelector('colgroup')).toBeNull();
    });
  });

  describe('Column Renaming', () => {
    const RENAMABLE_COLUMNS: ColumnDef<TestData>[] = TEST_COLUMNS.map(column => ({ ...column, renamable: true }));

    const getHeaderText = (harness: DataTableHarness, columnId: string): string | undefined =>
      harness.getHeaderCellById(columnId)?.querySelector('.cell-text')?.textContent?.trim();

    const getRenameInput = (harness: DataTableHarness, columnId: string): HTMLInputElement | null =>
      harness.getHeaderCellById(columnId)?.querySelector<HTMLInputElement>('.rename-input') ?? null;

    const doubleClickHeaderText = async (harness: DataTableHarness, columnId: string): Promise<void> => {
      const target = harness.getHeaderCellById(columnId)?.querySelector('.cell-text') as HTMLElement;
      const init = { bubbles: true, composed: true };
      target.dispatchEvent(new MouseEvent('click', { ...init, detail: 1 }));
      target.dispatchEvent(new MouseEvent('click', { ...init, detail: 2 }));
      target.dispatchEvent(new MouseEvent('dblclick', { ...init, detail: 2 }));
      await settle(harness.element);
    };

    const startRename = async (harness: DataTableHarness, columnId: string): Promise<HTMLInputElement> => {
      await chooseMenuAction(harness, columnId, 'Rename');
      return vi.waitFor(() => {
        const input = getRenameInput(harness, columnId);
        expect(input).toBeTruthy();
        return input as HTMLInputElement;
      });
    };

    it('should only offer a rename action for renamable columns', async () => {
      const columns: ColumnDef<TestData>[] = TEST_COLUMNS.map(column => ({ ...column, renamable: column.id === 'name' }));
      const harness = await createFixture({ hideable: true, columns });
      const getMenuLabels = async (columnId: string): Promise<Array<string | undefined>> => {
        const menu = harness.getHeaderCellById(columnId)?.querySelector('forge-data-table-column-menu') as HTMLElement;
        const getItems = (): Element[] => [...(menu.shadowRoot?.querySelectorAll('forge-dropdown-menu-item') ?? [])];
        (menu.shadowRoot?.querySelector('forge-icon-button') as HTMLElement).click();
        await vi.waitFor(() => expect(getItems().length).toBeGreaterThan(0));
        const labels = getItems().map(item => item.textContent?.trim());
        await userEvent.keyboard('{Escape}');
        return labels;
      };

      expect(await getMenuLabels('id')).not.toContain('Rename');
      expect(await getMenuLabels('name')).toContain('Rename');
    });

    it('should show an input with the current header when rename is chosen', async () => {
      const harness = await createFixture({ columns: RENAMABLE_COLUMNS });

      const input = await startRename(harness, 'name');

      expect(input.value).toBe('Name');
      await vi.waitFor(() => expect(harness.shadowRoot.activeElement).toBe(input));
    });

    it('should size the input to fit the whole name without scrolling', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'name', header: 'A fairly long column name', accessor: 'name', width: 60, renamable: true },
        { id: 'age', header: 'Age', accessor: 'age' }
      ];
      const harness = await createFixture({ columns });

      const input = await startRename(harness, 'name');
      expect(input.scrollWidth).toBeLessThanOrEqual(input.clientWidth);

      await userEvent.fill(input, 'An even longer name than the one before it');
      expect(input.scrollWidth).toBeLessThanOrEqual(input.clientWidth);
    });

    it('should begin editing the name when the header text is double clicked', async () => {
      const harness = await createFixture({ columns: RENAMABLE_COLUMNS });

      await doubleClickHeaderText(harness, 'name');

      const input = await vi.waitFor(() => {
        const match = getRenameInput(harness, 'name');
        expect(match).toBeTruthy();
        return match as HTMLInputElement;
      });
      expect(input.value).toBe('Name');
      await vi.waitFor(() => expect(harness.shadowRoot.activeElement).toBe(input));
    });

    it('should leave sorting unchanged when the header text is double clicked', async () => {
      const harness = await createFixture({ columns: RENAMABLE_COLUMNS, sortable: true });

      await doubleClickHeaderText(harness, 'name');

      expect(getRenameInput(harness, 'name')).toBeTruthy();
      expect(harness.getHeaderCellById('name')?.classList.contains('sort-asc')).toBe(false);
      expect(harness.getHeaderCellById('name')?.classList.contains('sort-desc')).toBe(false);
    });

    it('should keep an existing sort when the header text is double clicked', async () => {
      const harness = await createFixture({ columns: RENAMABLE_COLUMNS, sortable: true });
      await harness.clickHeaderCell(1);
      expect(harness.getHeaderCellById('name')?.classList.contains('sort-asc')).toBe(true);

      await doubleClickHeaderText(harness, 'name');

      expect(getRenameInput(harness, 'name')).toBeTruthy();
      expect(harness.getHeaderCellById('name')?.classList.contains('sort-asc')).toBe(true);
    });

    it('should not begin editing when a header that is not renamable is double clicked', async () => {
      const harness = await createFixture({ columns: TEST_COLUMNS });

      await doubleClickHeaderText(harness, 'name');

      expect(getRenameInput(harness, 'name')).toBeNull();
    });

    it('should rename the column when Enter is pressed', async () => {
      const harness = await createFixture({ columns: RENAMABLE_COLUMNS });
      const listener = vi.fn();
      harness.element.addEventListener('forge-data-table-column-rename', listener);

      const input = await startRename(harness, 'name');
      await userEvent.fill(input, 'Full name');
      await userEvent.keyboard('{Enter}');
      await settle(harness.element);

      expect(getRenameInput(harness, 'name')).toBeNull();
      expect(getHeaderText(harness, 'name')).toBe('Full name');
      expect(listener).toHaveBeenCalledOnce();
      expect(listener.mock.calls[0][0].detail).toEqual({ columnId: 'name', header: 'Full name' });
    });

    it('should return focus to the column menu after renaming', async () => {
      const harness = await createFixture({ columns: RENAMABLE_COLUMNS });

      const input = await startRename(harness, 'name');
      await userEvent.fill(input, 'Full name');
      await userEvent.keyboard('{Enter}');
      await settle(harness.element);

      const menu = harness.getHeaderCellById('name')?.querySelector('forge-data-table-column-menu');
      await vi.waitFor(() => expect(harness.shadowRoot.activeElement).toBe(menu));
    });

    it('should rename the column when the input loses focus', async () => {
      const harness = await createFixture({ columns: RENAMABLE_COLUMNS });

      const input = await startRename(harness, 'name');
      await userEvent.fill(input, 'Full name');
      input.blur();
      await settle(harness.element);

      expect(getHeaderText(harness, 'name')).toBe('Full name');
    });

    it('should keep the original header when Escape is pressed', async () => {
      const harness = await createFixture({ columns: RENAMABLE_COLUMNS });
      const listener = vi.fn();
      harness.element.addEventListener('forge-data-table-column-rename', listener);

      const input = await startRename(harness, 'name');
      await userEvent.fill(input, 'Full name');
      await userEvent.keyboard('{Escape}');
      await settle(harness.element);

      expect(getRenameInput(harness, 'name')).toBeNull();
      expect(getHeaderText(harness, 'name')).toBe('Name');
      expect(listener).not.toHaveBeenCalled();
    });

    it('should keep the original header when the new name is blank', async () => {
      const harness = await createFixture({ columns: RENAMABLE_COLUMNS });
      const listener = vi.fn();
      harness.element.addEventListener('forge-data-table-column-rename', listener);

      const input = await startRename(harness, 'name');
      await userEvent.fill(input, '   ');
      await userEvent.keyboard('{Enter}');
      await settle(harness.element);

      expect(getHeaderText(harness, 'name')).toBe('Name');
      expect(listener).not.toHaveBeenCalled();
    });

    it('should not sort the column when clicking the rename input', async () => {
      const harness = await createFixture({ columns: RENAMABLE_COLUMNS, sortable: true });

      const input = await startRename(harness, 'name');
      await userEvent.click(input);
      await settle(harness.element);

      expect(harness.getHeaderCellById('name')?.classList.contains('sort-asc')).toBe(false);
      expect(getRenameInput(harness, 'name')).toBe(input);
    });

    it('should discard renames when the columns change', async () => {
      const harness = await createFixture({ columns: RENAMABLE_COLUMNS });

      const input = await startRename(harness, 'name');
      await userEvent.fill(input, 'Full name');
      await userEvent.keyboard('{Enter}');
      await settle(harness.element);

      harness.element.columns = [...TEST_COLUMNS];
      await settle(harness.element);

      expect(getHeaderText(harness, 'name')).toBe('Name');
    });
  });

  describe('Sorting', () => {
    describe('Single Column Sorting', () => {
      it('should enable sorting when sortable is true', async () => {
        const harness = await createFixture({ sortable: true });

        await harness.clickHeaderCell(1);

        const headerCell = harness.getHeaderCellById('name');
        expect(headerCell?.classList.contains('sort-asc') || headerCell?.classList.contains('sort-desc')).toBe(true);
      });

      it('should sort ascending on first click', async () => {
        const harness = await createFixture({ sortable: true });

        await harness.clickHeaderCell(1);

        const headerCell = harness.getHeaderCellById('name');
        expect(headerCell?.classList.contains('sort-asc')).toBe(true);
      });

      it('should sort descending on second click', async () => {
        const harness = await createFixture({ sortable: true });

        await harness.clickHeaderCell(1);
        await harness.clickHeaderCell(1);

        const headerCell = harness.getHeaderCellById('name');
        expect(headerCell?.classList.contains('sort-desc')).toBe(true);
      });

      it('should clear sort on third click', async () => {
        const harness = await createFixture({ sortable: true });

        await harness.clickHeaderCell(1);
        await harness.clickHeaderCell(1);
        await harness.clickHeaderCell(1);

        const headerCell = harness.getHeaderCellById('name');
        expect(headerCell?.classList.contains('sort-asc')).toBe(false);
        expect(headerCell?.classList.contains('sort-desc')).toBe(false);
      });

      it('should show sort icon when sorted', async () => {
        const harness = await createFixture({ sortable: true });

        await harness.clickHeaderCell(1);

        const sortIcon = harness.getSortIconForColumn('name');
        expect(sortIcon).not.toBeNull();
      });

      it('should apply sort-asc class when sorted ascending', async () => {
        const harness = await createFixture({ sortable: true });

        await harness.clickHeaderCell(1);
        await harness.element.updateComplete;

        const headerCell = harness.getHeaderCellById('name');
        expect(headerCell?.classList.contains('sort-asc')).toBe(true);
        expect(headerCell?.classList.contains('sort-desc')).toBe(false);
      });

      it('should apply sort-desc class when sorted descending', async () => {
        const harness = await createFixture({ sortable: true });

        await harness.clickHeaderCell(1);
        await harness.element.updateComplete;
        await harness.clickHeaderCell(1);
        await harness.element.updateComplete;

        const headerCell = harness.getHeaderCellById('name');
        expect(headerCell?.classList.contains('sort-asc')).toBe(false);
        expect(headerCell?.classList.contains('sort-desc')).toBe(true);
      });

      it('should emit sort event when manual is true', async () => {
        const harness = await createFixture({ sortable: true, manual: true });
        const events: SortingState[] = [];
        harness.element.addEventListener('forge-data-table-sort', (evt: Event) => events.push((evt as CustomEvent<SortingState>).detail));

        await harness.clickHeaderCell(1);

        expect(events.length).toBe(1);
        expect(events[0][0].id).toBe('name');
      });

      it('should not auto-sort data when manual is true', async () => {
        const harness = await createFixture({ sortable: true, manual: true });

        const firstCellBefore = harness.getBodyCellByRowAndColumn(0, 1);
        const firstNameBefore = firstCellBefore?.textContent?.trim();

        await harness.clickHeaderCell(1);

        const firstCellAfter = harness.getBodyCellByRowAndColumn(0, 1);
        const firstNameAfter = firstCellAfter?.textContent?.trim();

        expect(firstNameAfter).toBe(firstNameBefore);
      });

      it('should auto-sort data when manual is false', async () => {
        const harness = await createFixture({ sortable: true, manual: false });

        await harness.clickHeaderCell(1);

        const firstCell = harness.getBodyCellByRowAndColumn(0, 1);
        expect(firstCell?.textContent?.trim()).toBe('Alice');
      });
    });

    describe('Multi-Column Sorting', () => {
      it('should enable multi-sort when multiSort is true', async () => {
        const harness = await createFixture({ sortable: true, multiSort: true, multiSortKey: 'shift' });

        await harness.clickHeaderCell(1);
        await harness.element.updateComplete;
        await harness.clickHeaderCellWithModifier(2, 'shift');
        await harness.element.updateComplete;

        expect(harness.getSortIconForColumn('name')).not.toBeNull();
        expect(harness.getSortIconForColumn('age')).not.toBeNull();
      });

      it('should add to sort when modifier key pressed', async () => {
        const harness = await createFixture({ sortable: true, multiSort: true, multiSortKey: 'shift' });

        await harness.clickHeaderCell(1);
        await harness.clickHeaderCellWithModifier(2, 'shift');

        expect(harness.getSortIconForColumn('name')).not.toBeNull();
        expect(harness.getSortIconForColumn('age')).not.toBeNull();
      });

      it('should respect multiSortKey setting (shift)', async () => {
        const harness = await createFixture({ sortable: true, multiSort: true, multiSortKey: 'shift' });

        await harness.clickHeaderCell(1);
        await harness.clickHeaderCellWithModifier(2, 'shift');

        const sortIndex = harness.getSortIndexForColumn('age');
        expect(sortIndex).not.toBeNull();
      });

      it('should respect multiSortKey setting (ctrl)', async () => {
        const harness = await createFixture({ sortable: true, multiSort: true, multiSortKey: 'ctrl' });

        await harness.clickHeaderCell(1);
        await harness.clickHeaderCellWithModifier(2, 'ctrl');

        const sortIndex = harness.getSortIndexForColumn('age');
        expect(sortIndex).not.toBeNull();
      });

      it('should respect multiSortKey setting (meta)', async () => {
        const harness = await createFixture({ sortable: true, multiSort: true, multiSortKey: 'meta' });

        await harness.clickHeaderCell(1);
        await harness.clickHeaderCellWithModifier(2, 'meta');

        const sortIndex = harness.getSortIndexForColumn('age');
        expect(sortIndex).not.toBeNull();
      });

      it('should respect multiSortKey setting (alt)', async () => {
        const harness = await createFixture({ sortable: true, multiSort: true, multiSortKey: 'alt' });

        await harness.clickHeaderCell(1);
        await harness.clickHeaderCellWithModifier(2, 'alt');

        const sortIndex = harness.getSortIndexForColumn('age');
        expect(sortIndex).not.toBeNull();
      });

      it('should show sort index when multiple columns sorted', async () => {
        const harness = await createFixture({ sortable: true, multiSort: true });

        await harness.clickHeaderCell(1);
        await harness.clickHeaderCellWithModifier(2, 'shift');

        const sortIndex1 = harness.getSortIndexForColumn('name');
        const sortIndex2 = harness.getSortIndexForColumn('age');
        expect(sortIndex1?.textContent?.trim()).toBe('1');
        expect(sortIndex2?.textContent?.trim()).toBe('2');
      });

      it('should not show sort index when only one column sorted', async () => {
        const harness = await createFixture({ sortable: true, multiSort: true });

        await harness.clickHeaderCell(1);

        const sortIndex = harness.getSortIndexForColumn('name');
        expect(sortIndex).toBeNull();
      });

      it('should respect maxMultiSortColCount', async () => {
        const harness = await createFixture({ sortable: true, multiSort: true, maxMultiSortColCount: 2 });

        await harness.clickHeaderCell(0);
        await harness.clickHeaderCellWithModifier(1, 'shift');
        await harness.clickHeaderCellWithModifier(2, 'shift');

        const idHeader = harness.getHeaderCellById('id');
        expect(idHeader?.classList.contains('sort-asc')).toBe(false);
      });

      it('should remove from multi-sort when multiSortRemove is true', async () => {
        const harness = await createFixture({ sortable: true, multiSort: true, multiSortRemove: true });

        await harness.clickHeaderCell(1);
        await harness.element.updateComplete;
        await harness.clickHeaderCellWithModifier(2, 'shift');
        await harness.element.updateComplete;

        expect(harness.getSortIconForColumn('name')).not.toBeNull();
        expect(harness.getSortIconForColumn('age')).not.toBeNull();

        await harness.clickHeaderCellWithModifier(2, 'shift');
        await harness.element.updateComplete;
        await harness.clickHeaderCellWithModifier(2, 'shift');
        await harness.element.updateComplete;

        expect(harness.getSortIconForColumn('age')).toBeNull();
        expect(harness.getSortIconForColumn('name')).not.toBeNull();
      });

      it('should not remove from multi-sort when multiSortRemove is false', async () => {
        const harness = await createFixture({ sortable: true, multiSort: true, multiSortRemove: false });

        await harness.clickHeaderCell(1);
        await harness.clickHeaderCellWithModifier(2, 'shift');

        expect(harness.getSortIconForColumn('name')).not.toBeNull();
        expect(harness.getSortIconForColumn('age')).not.toBeNull();

        await harness.clickHeaderCellWithModifier(2, 'shift');
        await harness.clickHeaderCellWithModifier(2, 'shift');
        await harness.clickHeaderCellWithModifier(2, 'shift');

        expect(harness.getSortIconForColumn('age')).not.toBeNull();
        expect(harness.getSortIconForColumn('name')).not.toBeNull();
      });

      it('should disable multi-sort when multiSort is false', async () => {
        const harness = await createFixture({ sortable: true, multiSort: false });

        await harness.clickHeaderCell(1);
        await harness.element.updateComplete;
        await harness.clickHeaderCellWithModifier(2, 'shift');
        await harness.element.updateComplete;

        expect(harness.getSortIconForColumn('name')).toBeNull();
        expect(harness.getSortIconForColumn('age')).not.toBeNull();
      });
    });
  });

  describe('Filter functions', () => {
    const exactly: ColumnFilter<TestData> = { filterFn: filterFn_equals, label: 'Is exactly' };
    const multiFilterColumns = (filter: ColumnDef<TestData>['filter']): ColumnDef<TestData>[] => [
      { id: 'id', header: 'ID', accessor: 'id' },
      { id: 'name', header: 'Name', accessor: 'name', filter }
    ];

    const getMenuButton = (harness: DataTableHarness): HTMLElement | null => harness.shadowRoot.querySelector('#filter-fn-button-name');
    const getMenuItems = (harness: DataTableHarness): HTMLElement[] => Array.from(harness.shadowRoot.querySelectorAll('forge-dropdown-menu-item-radio'));

    it('should filter with the filter function of the column', async () => {
      const harness = await createFixture({ columns: multiFilterColumns(filterFn_equals), filterable: true });

      await harness.typeIntoFilter(1, 'Ali');
      expect(harness.bodyRows.length).toBe(0);

      await harness.typeIntoFilter(1, 'Alice');
      expect(harness.bodyRows.length).toBe(1);
    });

    it('should filter with a filter function registered by name', async () => {
      registerFilterFns({ startsWith: filterFn_startsWith });
      const harness = await createFixture({ columns: multiFilterColumns('startsWith'), filterable: true });

      await harness.typeIntoFilter(1, 'li');
      expect(harness.bodyRows.length).toBe(0);

      await harness.typeIntoFilter(1, 'Al');
      expect(harness.bodyRows.length).toBe(1);
    });

    it('should not show the filter function menu when the column has one filter function', async () => {
      const harness = await createFixture({ columns: multiFilterColumns([filterFn_equals]), filterable: true });

      expect(getMenuButton(harness)).toBeNull();
    });

    it('should show a menu with an item for each filter function when the column has several', async () => {
      const harness = await createFixture({ columns: multiFilterColumns([filterFn_includesString, exactly]), filterable: true });

      expect(getMenuButton(harness)).not.toBeNull();
      expect(getMenuItems(harness).map(item => item.textContent?.trim())).toEqual(['Contains', 'Is exactly']);
    });

    it('should show a shared label for built-in filter functions registered under different names', async () => {
      registerFilterFns({
        arrIncludes: filterFn_arrIncludes,
        equalsString: filterFn_equalsString,
        weakEquals: filterFn_weakEquals,
        arrIncludesAll: filterFn_arrIncludesAll,
        arrIncludesSome: filterFn_arrIncludesSome,
        arrHas: filterFn_arrHas,
        inNumberRange: filterFn_inNumberRange,
        inDateRange: filterFn_inDateRange
      });
      const names = [
        'includesString',
        'arrIncludes',
        'equalsString',
        'weakEquals',
        'arrIncludesAll',
        'arrIncludesSome',
        'arrHas',
        'inNumberRange',
        'inDateRange'
      ];
      const harness = await createFixture({ columns: multiFilterColumns(names), filterable: true });

      expect(getMenuItems(harness).map(item => item.textContent?.trim())).toEqual([
        'Contains',
        'Contains',
        'Equals',
        'Equals',
        'Contains all',
        'Contains some',
        'Has',
        'In range',
        'In range'
      ]);
    });

    describe('clear item', () => {
      const getClearItem = (harness: DataTableHarness): HTMLElement | null => harness.shadowRoot.querySelector('.filter-fn-menu .filter-clear');

      it('should show a clear item after the filter functions', async () => {
        const harness = await createFixture({ columns: multiFilterColumns([filterFn_includesString, exactly]), filterable: true });

        const menu = harness.shadowRoot.querySelector('.filter-fn-menu') as HTMLElement;
        expect(getClearItem(harness)?.textContent?.trim()).toBe('Clear');
        expect(menu.lastElementChild).toBe(getClearItem(harness));
      });

      it('should disable the clear item while the column is not filtered', async () => {
        const harness = await createFixture({ columns: multiFilterColumns([filterFn_includesString, exactly]), filterable: true });

        expect(getClearItem(harness)?.hasAttribute('disabled')).toBe(true);
      });

      it('should enable the clear item while the column is filtered', async () => {
        const harness = await createFixture({ columns: multiFilterColumns([filterFn_includesString, exactly]), filterable: true });

        await harness.typeIntoFilter(1, 'Ali');

        expect(getClearItem(harness)?.hasAttribute('disabled')).toBe(false);
      });

      it('should clear the filter of the column when it is selected', async () => {
        const harness = await createFixture({ columns: multiFilterColumns([filterFn_includesString, exactly]), filterable: true });
        await harness.typeIntoFilter(1, 'Ali');
        expect(harness.bodyRows.length).toBe(1);

        getClearItem(harness)?.click();
        await settle(harness.element);

        expect(harness.bodyRows.length).toBe(3);
        expect(harness.filterInputs[1].value).toBe('');
        expect(getClearItem(harness)?.hasAttribute('disabled')).toBe(true);
      });

      it('should keep the chosen filter function when the filter is cleared', async () => {
        const harness = await createFixture({ columns: multiFilterColumns([filterFn_includesString, exactly]), filterable: true });
        getMenuItems(harness)[1].click();
        await settle(harness.element);
        await harness.typeIntoFilter(1, 'Alice');

        getClearItem(harness)?.click();
        await settle(harness.element);

        expect(getMenuItems(harness).map(item => (item as HTMLElement & { checked: boolean }).checked)).toEqual([false, true]);
      });
    });

    it('should check the first filter function by default', async () => {
      const harness = await createFixture({ columns: multiFilterColumns([filterFn_includesString, exactly]), filterable: true });

      expect(getMenuItems(harness).map(item => (item as HTMLElement & { checked: boolean }).checked)).toEqual([true, false]);
    });

    it('should filter with the first filter function by default', async () => {
      const harness = await createFixture({ columns: multiFilterColumns([filterFn_includesString, exactly]), filterable: true });

      await harness.typeIntoFilter(1, 'Ali');

      expect(harness.bodyRows.length).toBe(1);
    });

    it('should filter again with the chosen filter function when an item is selected', async () => {
      const harness = await createFixture({ columns: multiFilterColumns([filterFn_includesString, exactly]), filterable: true });
      await harness.typeIntoFilter(1, 'Ali');

      getMenuItems(harness)[1].click();
      await settle(harness.element);

      expect(harness.bodyRows.length).toBe(0);
      expect(harness.filterInputs[1].value).toBe('Ali');
    });

    it('should filter with the chosen filter function for the next value', async () => {
      const harness = await createFixture({ columns: multiFilterColumns([filterFn_includesString, exactly]), filterable: true });

      getMenuItems(harness)[1].click();
      await settle(harness.element);
      await harness.typeIntoFilter(1, 'Alice');

      expect(harness.bodyRows.length).toBe(1);
    });

    it('should check the chosen filter function', async () => {
      const harness = await createFixture({ columns: multiFilterColumns([filterFn_includesString, exactly]), filterable: true });

      getMenuItems(harness)[1].click();
      await settle(harness.element);

      expect(getMenuItems(harness).map(item => (item as HTMLElement & { checked: boolean }).checked)).toEqual([false, true]);
    });

    it('should dispatch an event when a filter function is chosen', async () => {
      const harness = await createFixture({ columns: multiFilterColumns([filterFn_includesString, exactly]), filterable: true });
      const events: CustomEvent[] = [];
      harness.element.addEventListener('forge-data-table-filter-fn-change', evt => events.push(evt as CustomEvent));

      getMenuItems(harness)[1].click();
      await settle(harness.element);

      expect(events).toHaveLength(1);
      expect(events[0].detail).toEqual({ columnId: 'name', filterFn: filterFn_equals, index: 1 });
    });

    it('should emit the filter event with the current value when a filter function is chosen with manual', async () => {
      const harness = await createFixture({ columns: multiFilterColumns([filterFn_includesString, exactly]), filterable: true, manual: true });
      await harness.typeIntoFilter(1, 'Ali');
      const events: ColumnFiltersState[] = [];
      harness.element.addEventListener('forge-data-table-filter', (evt: Event) => events.push((evt as CustomEvent<ColumnFiltersState>).detail));

      getMenuItems(harness)[1].click();
      await settle(harness.element);

      expect(events).toHaveLength(1);
      expect(events[0]).toEqual([{ id: 'name', value: 'Ali' }]);
    });

    it('should not filter again or dispatch an event when the active filter function is selected', async () => {
      const harness = await createFixture({ columns: multiFilterColumns([filterFn_includesString, exactly]), filterable: true });
      const listener = vi.fn();
      harness.element.addEventListener('forge-data-table-filter-fn-change', listener);

      getMenuItems(harness)[0].click();
      await settle(harness.element);

      expect(listener).not.toHaveBeenCalled();
    });

    it('should use the first filter function again when the columns are set', async () => {
      const columns = multiFilterColumns([filterFn_includesString, exactly]);
      const harness = await createFixture({ columns, filterable: true });
      getMenuItems(harness)[1].click();
      await settle(harness.element);

      harness.element.columns = [...columns];
      await settle(harness.element);

      expect(getMenuItems(harness).map(item => (item as HTMLElement & { checked: boolean }).checked)).toEqual([true, false]);
    });
  });

  describe('Filter fields', () => {
    interface FieldData {
      id: number;
      tags: string[];
      level: string;
      when: Date;
    }

    const FIELD_DATA: FieldData[] = [
      { id: 1, tags: ['a', 'b'], level: 'low', when: new Date(2024, 0, 10) },
      { id: 5, tags: ['b'], level: 'high', when: new Date(2024, 2, 10) },
      { id: 9, tags: ['c'], level: 'low', when: new Date(2024, 4, 10) }
    ];

    const fieldFixture = (column: ColumnDef<FieldData>): Promise<DataTableHarness> =>
      createFixture({
        columns: [column] as unknown as ColumnDef<TestData>[],
        data: FIELD_DATA as unknown as TestData[],
        filterable: true,
        manual: false
      });

    const getSelect = (harness: DataTableHarness): HTMLElement & { value: unknown } =>
      harness.shadowRoot.querySelector('.filter-container forge-select') as HTMLElement & { value: unknown };

    const choose = async (harness: DataTableHarness, value: unknown): Promise<void> => {
      getSelect(harness).value = value;
      getSelect(harness).dispatchEvent(new Event('change', { bubbles: true }));
      await settle(harness.element);
    };

    const optionLabels = (harness: DataTableHarness): (string | undefined)[] =>
      Array.from(harness.shadowRoot.querySelectorAll('.filter-container forge-option')).map(option => option.textContent?.trim());

    it('should render the default filter field when the filter is true', async () => {
      const harness = await fieldFixture({ id: 'id', header: 'Id', accessor: 'id', filter: true });

      expect(harness.filterInputs).toHaveLength(1);
    });

    it('should not render a filter field when the filter is false', async () => {
      const harness = await fieldFixture({ id: 'id', header: 'Id', accessor: 'id', filter: false });

      expect(harness.filterInputs).toHaveLength(0);
    });

    it('should render a text field when the filter function has no field configuration', async () => {
      const harness = await fieldFixture({ id: 'id', header: 'Id', accessor: 'id', filter: filterFn_equals });

      expect(harness.filterInputs).toHaveLength(1);
      expect(harness.shadowRoot.querySelector('.range-filter-container')).toBeNull();
    });

    it('should render a range field for a built-in range filter function', async () => {
      const harness = await fieldFixture({ id: 'id', header: 'Id', accessor: 'id', filter: inNumberRange });

      expect(harness.shadowRoot.querySelectorAll('.range-filter-container input')).toHaveLength(2);
    });

    it('should render a range field when the field configuration is a range', async () => {
      const filter: ColumnFilter<FieldData> = { filterFn: filterFn_weakEquals, field: { type: 'range' } };
      const harness = await fieldFixture({ id: 'id', header: 'Id', accessor: 'id', filter });

      expect(harness.shadowRoot.querySelectorAll('.range-filter-container input')).toHaveLength(2);
    });

    it('should render number range inputs with a number mask when the data type is number', async () => {
      const harness = await fieldFixture({ id: 'id', header: 'Id', accessor: 'id', filter: inNumberRange });

      const [min] = harness.filterInputs;
      min.focus();
      await userEvent.keyboard('a1b');

      expect(min.inputMode).toBe('decimal');
      expect(min.value).toBe('1');
    });

    it('should filter by the range bounds', async () => {
      const harness = await fieldFixture({ id: 'id', header: 'Id', accessor: 'id', filter: inNumberRange });

      await harness.typeIntoFilter(0, '2');
      expect(harness.bodyRows).toHaveLength(2);

      await harness.typeIntoFilter(1, '6');
      expect(harness.bodyRows).toHaveLength(1);
    });

    it('should label each range input with its bound and column header', async () => {
      const harness = await fieldFixture({ id: 'id', header: 'Id', accessor: 'id', filter: inNumberRange });

      const [min, max] = harness.filterInputs;
      const getLabel = (field: HTMLInputElement): string | undefined =>
        field
          .getAttribute('aria-labelledby')
          ?.split(' ')
          .map(id => {
            const target = harness.shadowRoot.getElementById(id);
            return target?.id === field.id ? target.getAttribute('aria-label') : target?.textContent?.trim();
          })
          .join(' ');
      expect(getLabel(min)).toBe('Filter minimum Id');
      expect(getLabel(max)).toBe('Filter maximum Id');
    });

    it('should render date pickers for a range field when the data type is date', async () => {
      const harness = await fieldFixture({ id: 'when', header: 'When', accessor: 'when', filter: inDateRange });

      expect(harness.shadowRoot.querySelectorAll('.range-filter-container forge-date-picker')).toHaveLength(2);
    });

    it('should render a select field with the configured options', async () => {
      const filter: ColumnFilter<FieldData> = {
        filterFn: filterFn_equals,
        field: {
          type: 'select',
          options: [
            { value: 'low', label: 'Low' },
            { value: 'high', label: 'High' }
          ]
        }
      };
      const harness = await fieldFixture({ id: 'level', header: 'Level', accessor: 'level', filter });

      expect(optionLabels(harness)).toEqual(['', 'Low', 'High']);
    });

    it('should filter by the chosen option of a select field', async () => {
      const filter: ColumnFilter<FieldData> = { filterFn: filterFn_equals, field: { type: 'select', options: [{ value: 'high', label: 'High' }] } };
      const harness = await fieldFixture({ id: 'level', header: 'Level', accessor: 'level', filter });

      await choose(harness, 'high');
      expect(harness.bodyRows).toHaveLength(1);

      await choose(harness, '');
      expect(harness.bodyRows).toHaveLength(3);
    });

    it('should infer the options of a select field from the column values', async () => {
      const filter: ColumnFilter<FieldData> = { filterFn: filterFn_equals, field: { type: 'select' } };
      const harness = await fieldFixture({ id: 'level', header: 'Level', accessor: 'level', filter });

      expect(optionLabels(harness)).toEqual(['', 'low', 'high']);
    });

    it('should filter by every chosen option of a multiple select field', async () => {
      const harness = await fieldFixture({ id: 'tags', header: 'Tags', accessor: 'tags', filter: arrIncludesSome });

      expect(optionLabels(harness)).toEqual(['a', 'b', 'c']);

      await choose(harness, ['a']);
      expect(harness.bodyRows).toHaveLength(1);

      await choose(harness, ['a', 'c']);
      expect(harness.bodyRows).toHaveLength(2);

      await choose(harness, []);
      expect(harness.bodyRows).toHaveLength(3);
    });

    it('should label a filter with its label in the menu', async () => {
      const harness = await fieldFixture({
        id: 'id',
        header: 'Id',
        accessor: 'id',
        filter: [
          { filterFn: filterFn_weakEquals, label: 'Same' },
          { filterFn: inNumberRange, label: 'Between' }
        ]
      });

      const items = Array.from(harness.shadowRoot.querySelectorAll('forge-dropdown-menu-item-radio'));
      expect(items.map(item => item.textContent?.trim())).toEqual(['Same', 'Between']);
    });

    it('should accept a registered filter function name in a filter', async () => {
      registerFilterFns({ equals: filterFn_equals });
      const harness = await fieldFixture({ id: 'level', header: 'Level', accessor: 'level', filter: { filterFn: 'equals', field: { type: 'select' } } });

      expect(optionLabels(harness)).toEqual(['', 'low', 'high']);
    });

    it('should use the field of the filter instead of the default field of its filter function', async () => {
      const harness = await fieldFixture({ id: 'id', header: 'Id', accessor: 'id', filter: { filterFn: inNumberRange, field: { type: 'text' } } });

      expect(harness.shadowRoot.querySelector('.range-filter-container')).toBeNull();
      expect(harness.filterInputs).toHaveLength(1);
    });

    it('should use the default field of a built-in filter function in a filter without a field', async () => {
      const harness = await fieldFixture({ id: 'id', header: 'Id', accessor: 'id', filter: { filterFn: inNumberRange } });

      expect(harness.shadowRoot.querySelectorAll('.range-filter-container input')).toHaveLength(2);
    });

    it('should keep the default field type of a built-in filter function when the field omits the type', async () => {
      const harness = await fieldFixture({ id: 'id', header: 'Id', accessor: 'id', filter: { filterFn: inNumberRange, field: { size: '10rem' } } });

      expect(harness.shadowRoot.querySelectorAll('.range-filter-container input')).toHaveLength(2);
      expect(harness.shadowRoot.querySelector<HTMLElement>('.range-filter-container forge-text-field')?.getAttribute('style')).toBe('min-inline-size: 10rem');
    });

    it('should render a text field when the field omits the type and the filter function has no default field', async () => {
      const harness = await fieldFixture({ id: 'id', header: 'Id', accessor: 'id', filter: { filterFn: filterFn_weakEquals, field: { size: '10rem' } } });

      expect(harness.filterInputs).toHaveLength(1);
      expect(harness.shadowRoot.querySelector<HTMLElement>('.filter-container forge-text-field')?.getAttribute('style')).toBe('min-inline-size: 10rem');
    });

    it('should give filter fields a minimum inline size of 64px when the size is not set', async () => {
      const harness = await fieldFixture({ id: 'id', header: 'Id', accessor: 'id', filter: { filterFn: filterFn_weakEquals } });

      const field = harness.shadowRoot.querySelector<HTMLElement>('.filter-container forge-text-field');
      expect(getComputedStyle(field as HTMLElement).minInlineSize).toBe('64px');
    });

    it('should use the size of the field as the minimum inline size when it is set', async () => {
      const harness = await fieldFixture({ id: 'id', header: 'Id', accessor: 'id', filter: { filterFn: filterFn_weakEquals, field: { size: '120px' } } });

      const field = harness.shadowRoot.querySelector<HTMLElement>('.filter-container forge-text-field');
      expect(getComputedStyle(field as HTMLElement).minInlineSize).toBe('120px');
    });

    describe('with several filter functions', () => {
      const rangeFn: ColumnFilter<FieldData> = { filterFn: filterFn_weakEquals, field: { type: 'range' } };
      const getMenuItems = (harness: DataTableHarness): HTMLElement[] => Array.from(harness.shadowRoot.querySelectorAll('forge-dropdown-menu-item-radio'));

      it('should render the field of the chosen filter function', async () => {
        const harness = await fieldFixture({ id: 'id', header: 'Id', accessor: 'id', filter: [filterFn_weakEquals, rangeFn] });
        expect(harness.shadowRoot.querySelector('.range-filter-container')).toBeNull();

        getMenuItems(harness)[1].click();
        await settle(harness.element);

        expect(harness.shadowRoot.querySelector('.range-filter-container')).not.toBeNull();
      });

      it('should clear the filter value when the chosen filter function has a field with a different value', async () => {
        const harness = await fieldFixture({ id: 'id', header: 'Id', accessor: 'id', filter: [filterFn_weakEquals, rangeFn] });
        await harness.typeIntoFilter(0, '5');
        expect(harness.bodyRows).toHaveLength(1);

        getMenuItems(harness)[1].click();
        await settle(harness.element);

        expect(harness.bodyRows).toHaveLength(3);
        expect(harness.filterInputs.every(input => input.value === '')).toBe(true);
      });

      it('should keep the filter value when the chosen filter function has a field with the same value', async () => {
        const harness = await fieldFixture({
          id: 'id',
          header: 'Id',
          accessor: 'id',
          filter: [filterFn_weakEquals, { filterFn: filterFn_weakEquals, label: 'Same' }]
        });
        await harness.typeIntoFilter(0, '5');

        getMenuItems(harness)[1].click();
        await settle(harness.element);

        expect(harness.filterInputs[0].value).toBe('5');
        expect(harness.bodyRows).toHaveLength(1);
      });
    });
  });

  describe('Filtering', () => {
    it('should show filter inputs when filterable is true', async () => {
      const harness = await createFixture({ filterable: true });

      expect(harness.filterInputs.length).toBeGreaterThan(0);
    });

    it('should not show filter inputs when filterable is false', async () => {
      const harness = await createFixture({ filterable: false });

      expect(harness.filterInputs.length).toBe(0);
    });

    it('should filter data when typing in text filter', async () => {
      const harness = await createFixture({ filterable: true, manual: false });

      await harness.typeIntoFilter(1, 'Alice');

      expect(harness.bodyRows.length).toBe(1);
      const firstCell = harness.getBodyCellByRowAndColumn(0, 1);
      expect(firstCell?.textContent?.trim()).toBe('Alice');
    });

    it('should emit filter event when manual is true', async () => {
      const harness = await createFixture({ filterable: true, manual: true });
      const events: ColumnFiltersState[] = [];
      harness.element.addEventListener('forge-data-table-filter', (evt: Event) => events.push((evt as CustomEvent<ColumnFiltersState>).detail));

      await harness.typeIntoFilter(1, 'Alice');

      expect(events.length).toBeGreaterThan(0);
    });

    it('should show a filter message with a clear button when the filter matches no rows', async () => {
      const harness = await createFixture({ filterable: true });

      await harness.typeIntoFilter(1, 'zzz');

      expect(harness.bodyRows.length).toBe(0);
      expect(harness.emptyStateMessage).toBe('No rows match your filter');
      expect(harness.clearFiltersButton?.textContent?.trim()).toBe('Clear filters');
    });

    it('should restore all rows when the clear filters button is clicked', async () => {
      const harness = await createFixture({ filterable: true });
      await harness.typeIntoFilter(1, 'zzz');

      harness.clearFiltersButton?.click();
      await settle(harness.element);

      expect(harness.emptyState).toBeNull();
      expect(harness.bodyRows.length).toBe(3);
      expect(harness.filterInputs[1].value).toBe('');
    });

    it('should not auto-filter data when manual is true', async () => {
      const harness = await createFixture({ filterable: true, manual: true });

      await harness.typeIntoFilter(1, 'Alice');

      expect(harness.bodyRows.length).toBe(3);
    });

    it('should auto-filter data when manual is false', async () => {
      const harness = await createFixture({ filterable: true, manual: false });

      await harness.typeIntoFilter(1, 'Bob');

      expect(harness.bodyRows.length).toBe(1);
    });

    it('should render text filter by default', async () => {
      const harness = await createFixture({ filterable: true });

      const input = harness.filterInputs[0];
      expect(input.type).toBe('text');
    });

    it('should render number filter when dataType is number', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'age', header: 'Age', accessor: 'age', dataType: 'number' }];
      const harness = await createFixture({ columns, filterable: true });

      const input = harness.filterInputs[0];
      expect(input.type).toBe('text');
      expect(input.inputMode).toBe('decimal');
    });

    it('should only allow numeric characters in number filter', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'age', header: 'Age', accessor: 'age', dataType: 'number' }];
      const harness = await createFixture({ columns, filterable: true });

      const input = harness.filterInputs[0];
      input.focus();
      await userEvent.keyboard('a1b2.5');

      expect(input.value).toBe('12.5');
    });

    describe('filter labels', () => {
      const getLabel = (harness: { shadowRoot: ShadowRoot }, field: Element): string | undefined =>
        field
          .getAttribute('aria-labelledby')
          ?.split(' ')
          .map(id => {
            const target = harness.shadowRoot.getElementById(id);
            return target?.id === field.id ? target.getAttribute('aria-label') : target?.textContent?.trim();
          })
          .join(' ');

      it('should label a text filter with its column header', async () => {
        const harness = await createFixture({ filterable: true });

        expect(getLabel(harness, harness.filterInputs[1])).toBe('Filter Name');
      });

      it('should label a date filter with its column header', async () => {
        const columns: ColumnDef<TestData>[] = [{ id: 'name', header: 'Name', accessor: 'name', dataType: 'date' }];
        const harness = await createFixture({ columns, filterable: true });

        expect(getLabel(harness, harness.filterInputs[0])).toBe('Filter Name');
      });
    });

    it('should render time filter when dataType is time', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'name', header: 'Name', accessor: 'name', dataType: 'time' }];
      const harness = await createFixture({ columns, filterable: true });

      expect(harness.filterInputs[0].type).toBe('time');
    });

    it('should render text filter when dataType is string', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'age', header: 'Age', accessor: 'age', dataType: 'string' }];
      const harness = await createFixture({ columns, filterable: true });

      const input = harness.filterInputs[0];
      expect(input.type).toBe('text');
      expect(input.inputMode).not.toBe('decimal');
    });

    describe('inferred data type', () => {
      const infer = async (data: Record<string, unknown>[]): Promise<{ input: HTMLInputElement; harness: DataTableHarness }> => {
        const columns = [{ id: 'value', header: 'Value', accessor: 'value' }] as ColumnDef<TestData>[];
        const harness = await createFixture({ columns, data: data as unknown as TestData[], filterable: true });
        return { input: harness.filterInputs[0], harness };
      };

      it('should render a number filter when the column values are numbers', async () => {
        const { input } = await infer([{ value: 1 }, { value: 2 }]);

        expect(input.inputMode).toBe('decimal');
      });

      it('should render a date filter when the column values are dates', async () => {
        const { harness } = await infer([{ value: new Date(2024, 0, 1) }]);

        expect(harness.shadowRoot.querySelector('forge-date-picker')).not.toBeNull();
      });

      it('should infer from the first non-empty value', async () => {
        const { input } = await infer([{ value: null }, { value: undefined }, { value: '' }, { value: 5 }]);

        expect(input.inputMode).toBe('decimal');
      });

      it('should render a plain text filter when the column values are strings', async () => {
        const { input } = await infer([{ value: 'abc' }]);

        expect(input.type).toBe('text');
        expect(input.inputMode).not.toBe('decimal');
      });

      it('should render a plain text filter when there is no data to infer from', async () => {
        const { input } = await infer([]);

        expect(input.type).toBe('text');
        expect(input.inputMode).not.toBe('decimal');
      });

      it('should prefer the data type of the column definition over the inferred one', async () => {
        const columns = [{ id: 'value', header: 'Value', accessor: 'value', dataType: 'string' }] as ColumnDef<TestData>[];
        const harness = await createFixture({ columns, data: [{ value: 1 }] as unknown as TestData[], filterable: true });

        expect(harness.filterInputs[0].inputMode).not.toBe('decimal');
      });

      it('should keep the inferred type while the filter hides every row', async () => {
        const { harness, input } = await infer([{ value: 1 }, { value: 2 }]);

        await harness.typeIntoFilter(0, '99');

        expect(harness.filterInputs[0]).toBe(input);
        expect(harness.filterInputs[0].inputMode).toBe('decimal');
      });
    });

    it('should render date filter when dataType is date', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'name', header: 'Name', accessor: 'name', dataType: 'date' }];
      const harness = await createFixture({ columns, filterable: true });

      const datePicker = harness.shadowRoot.querySelector('forge-date-picker');
      expect(datePicker).not.toBeNull();
    });

    it('should filter by multiple columns simultaneously', async () => {
      const harness = await createFixture({ filterable: true, manual: false });

      await harness.typeIntoFilter(1, 'Alice');
      await harness.element.updateComplete;

      expect(harness.bodyRows.length).toBeGreaterThan(0);

      await harness.typeIntoFilter(2, '30');
      await harness.element.updateComplete;

      expect(harness.bodyRows.length).toBeGreaterThan(0);
      if (harness.bodyRows.length > 0) {
        const firstCell = harness.getBodyCellByRowAndColumn(0, 1);
        expect(firstCell?.textContent?.trim()).toBe('Alice');
      }
    });

    it('should clear filter when input is cleared', async () => {
      const harness = await createFixture({ filterable: true, manual: false });

      await harness.typeIntoFilter(1, 'Alice');
      expect(harness.bodyRows.length).toBe(1);

      await harness.typeIntoFilter(1, '');

      expect(harness.bodyRows.length).toBe(3);
    });
  });

  describe('Global filtering', () => {
    function getNames(harness: DataTableHarness): (string | undefined)[] {
      return harness.bodyRows.map((_, index) => harness.getBodyCellByRowAndColumn(index, 1)?.textContent?.trim());
    }

    it('should show only the rows with a column containing the text', async () => {
      const harness = await createFixture();

      harness.element.globalFilter('bob');
      await settle(harness.element);

      expect(getNames(harness)).toEqual(['Bob']);
    });

    it('should match against every column', async () => {
      const harness = await createFixture();

      harness.element.globalFilter('charlie@example');
      await settle(harness.element);

      expect(getNames(harness)).toEqual(['Charlie']);
    });

    it('should match number columns', async () => {
      const harness = await createFixture();

      harness.element.globalFilter('35');
      await settle(harness.element);

      expect(getNames(harness)).toEqual(['Charlie']);
    });

    it('should filter without filterable being set', async () => {
      const harness = await createFixture({ filterable: false });

      harness.element.globalFilter('alice');
      await settle(harness.element);

      expect(getNames(harness)).toEqual(['Alice']);
    });

    it('should restore all rows when the text is empty', async () => {
      const harness = await createFixture();
      harness.element.globalFilter('alice');
      await settle(harness.element);

      harness.element.globalFilter('');
      await settle(harness.element);

      expect(harness.bodyRows.length).toBe(3);
    });

    it('should combine with column filters', async () => {
      const harness = await createFixture({ filterable: true });
      await harness.typeIntoFilter(1, 'li');

      harness.element.globalFilter('charlie');
      await settle(harness.element);

      expect(getNames(harness)).toEqual(['Charlie']);
    });

    it('should not match columns that are not globally filterable', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'name', header: 'Name', accessor: 'name' },
        { id: 'email', header: 'Email', accessor: 'email', canGlobalFilter: false }
      ];
      const harness = await createFixture({ columns });

      harness.element.globalFilter('bob@example');
      await settle(harness.element);

      expect(harness.bodyRows.length).toBe(0);
    });

    it('should match a column that is not a string or number when canGlobalFilter is true', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'name', header: 'Name', accessor: 'name' },
        { id: 'tags', header: 'Tags', accessor: 'tags' as keyof TestData, canGlobalFilter: true }
      ];
      const data = [{ ...TEST_DATA[0], tags: ['red'] }, TEST_DATA[1]] as TestData[];
      const harness = await createFixture({ columns, data });

      harness.element.globalFilter('red');
      await settle(harness.element);

      expect(harness.bodyRows.length).toBe(1);
      expect(harness.getBodyCellByRowAndColumn(0, 0)?.textContent?.trim()).toBe('Alice');
    });

    it('should apply the text set before the data has loaded', async () => {
      const harness = await createFixture({ data: [] });

      harness.element.globalFilter('bob');
      await harness.setData(TEST_DATA);

      expect(getNames(harness)).toEqual(['Bob']);
    });

    it('should not filter the rows when manual is true', async () => {
      const harness = await createFixture({ manual: true });

      harness.element.globalFilter('bob');
      await settle(harness.element);

      expect(harness.bodyRows.length).toBe(3);
    });

    it('should show a filter message when the text matches no rows', async () => {
      const harness = await createFixture();

      harness.element.globalFilter('zzz');
      await settle(harness.element);

      expect(harness.emptyStateMessage).toBe('No rows match your filter');
    });

    it('should clear the text when the clear filters button is clicked', async () => {
      const harness = await createFixture();
      harness.element.globalFilter('zzz');
      await settle(harness.element);

      harness.clearFiltersButton?.click();
      await settle(harness.element);

      expect(harness.bodyRows.length).toBe(3);
    });

    describe('filter functions', () => {
      it('should match with the filter function given by filter', async () => {
        const harness = await createFixture();
        harness.element.filter = filterFn_startsWith;

        harness.element.globalFilter('li');
        await settle(harness.element);

        expect(harness.bodyRows.length).toBe(0);
      });

      it('should match with the first function of a list', async () => {
        const harness = await createFixture();
        harness.element.filter = [filterFn_startsWith, filterFn_includesString];

        harness.element.globalFilter('al');
        await settle(harness.element);

        expect(getNames(harness)).toEqual(['Alice']);
        expect(harness.element.globalFilterFnIndex).toBe(0);
      });

      it('should accept the registered name of a filter function and a ColumnFilter', async () => {
        const harness = await createFixture();
        harness.element.filter = ['includesString', { filterFn: filterFn_startsWith, label: 'Starts with' }];

        harness.element.globalFilter('li');
        await settle(harness.element);

        expect(getNames(harness)).toEqual(['Alice', 'Charlie']);
      });

      it('should ignore a name that is not registered', async () => {
        const harness = await createFixture();
        harness.element.filter = 'notRegistered';

        harness.element.globalFilter('bob');
        await settle(harness.element);

        expect(getNames(harness)).toEqual(['Bob']);
      });

      it('should filter the rows again when another function is chosen', async () => {
        const harness = await createFixture();
        harness.element.filter = [filterFn_startsWith, filterFn_includesString];
        harness.element.globalFilter('li');
        await settle(harness.element);

        harness.element.setGlobalFilterFn(1);
        await settle(harness.element);

        expect(harness.element.globalFilterFnIndex).toBe(1);
        expect(getNames(harness)).toEqual(['Alice', 'Charlie']);
      });

      it('should ignore an index without a function', async () => {
        const harness = await createFixture();
        harness.element.filter = [filterFn_startsWith, filterFn_includesString];
        await settle(harness.element);
        const listener = vi.fn();
        harness.element.addEventListener('forge-data-table-global-filter-fn-change', listener);

        harness.element.setGlobalFilterFn(2);
        harness.element.setGlobalFilterFn(-1);
        await settle(harness.element);

        expect(harness.element.globalFilterFnIndex).toBe(0);
        expect(listener).not.toHaveBeenCalled();
      });

      it('should go back to the first function when filter is set', async () => {
        const harness = await createFixture();
        harness.element.filter = [filterFn_startsWith, filterFn_includesString];
        harness.element.setGlobalFilterFn(1);
        await settle(harness.element);

        harness.element.filter = [filterFn_startsWith, filterFn_includesString];
        await settle(harness.element);

        expect(harness.element.globalFilterFnIndex).toBe(0);
      });

      it('should use the default function again when filter is cleared', async () => {
        const harness = await createFixture();
        harness.element.filter = filterFn_startsWith;
        harness.element.globalFilter('li');
        await settle(harness.element);

        harness.element.filter = undefined;
        await settle(harness.element);

        expect(getNames(harness)).toEqual(['Alice', 'Charlie']);
      });

      it('should keep the text when another function is chosen', async () => {
        const harness = await createFixture();
        harness.element.filter = [filterFn_startsWith, filterFn_includesString];
        const events: string[] = [];
        harness.element.addEventListener('forge-data-table-global-filter', evt => events.push(evt.detail));
        harness.element.globalFilter('li');

        harness.element.setGlobalFilterFn(1);

        expect(events).toEqual(['li']);
      });

      it('should emit forge-data-table-global-filter-fn-change when a function is chosen', async () => {
        const harness = await createFixture();
        harness.element.filter = [filterFn_startsWith, filterFn_includesString];
        await settle(harness.element);
        const details: { filterFn: unknown; index: number }[] = [];
        harness.element.addEventListener('forge-data-table-global-filter-fn-change', evt => details.push(evt.detail));

        harness.element.setGlobalFilterFn(1);

        expect(details).toEqual([{ filterFn: filterFn_includesString, index: 1 }]);
      });

      it('should emit forge-data-table-global-filter-fn-change when filter is set', async () => {
        const harness = await createFixture();
        const details: { filterFn: unknown; index: number }[] = [];
        harness.element.addEventListener('forge-data-table-global-filter-fn-change', evt => details.push(evt.detail));

        harness.element.filter = filterFn_startsWith;
        await settle(harness.element);

        expect(details).toEqual([{ filterFn: filterFn_startsWith, index: 0 }]);
      });

      it('should read and write filter through config', async () => {
        const harness = await createFixture();

        harness.element.config = { filter: filterFn_startsWith };
        harness.element.globalFilter('li');
        await settle(harness.element);

        expect(harness.element.config.filter).toBe(filterFn_startsWith);
        expect(harness.bodyRows.length).toBe(0);
      });

      it('should clear filter when config sets it to undefined', async () => {
        const harness = await createFixture();
        harness.element.filter = filterFn_startsWith;

        harness.element.config = { filter: undefined };

        expect(harness.element.filter).toBeUndefined();
      });

      describe('fuzzy filtering', () => {
        it('should keep rows that match the text approximately', async () => {
          const harness = await createFixture();
          harness.element.filter = fuzzyFilter;

          harness.element.globalFilter('alce');
          await settle(harness.element);

          expect(getNames(harness)).toEqual(['Alice']);
        });

        it('should match approximately only after choosing the fuzzy function from a list', async () => {
          const harness = await createFixture();
          harness.element.filter = [filterFn_includesString, { filterFn: fuzzyFilter, label: 'Fuzzy' }];
          harness.element.globalFilter('alce');
          await settle(harness.element);
          expect(harness.bodyRows.length).toBe(0);

          harness.element.setGlobalFilterFn(1);
          await settle(harness.element);

          expect(getNames(harness)).toEqual(['Alice']);
        });
      });
    });

    describe('event', () => {
      it('should emit forge-data-table-global-filter with the text when it changes', async () => {
        const harness = await createFixture();
        const events: string[] = [];
        harness.element.addEventListener('forge-data-table-global-filter', evt => events.push(evt.detail));

        harness.element.globalFilter('bob');
        harness.element.globalFilter('bo');

        expect(events).toEqual(['bob', 'bo']);
      });

      it('should emit an empty string when the text is cleared', async () => {
        const harness = await createFixture();
        harness.element.globalFilter('bob');
        const events: string[] = [];
        harness.element.addEventListener('forge-data-table-global-filter', evt => events.push(evt.detail));

        harness.element.globalFilter('');

        expect(events).toEqual(['']);
      });

      it('should not emit when the text is unchanged', async () => {
        const harness = await createFixture();
        harness.element.globalFilter('bob');
        const listener = vi.fn();
        harness.element.addEventListener('forge-data-table-global-filter', listener);

        harness.element.globalFilter('bob');
        harness.element.globalFilter('');
        harness.element.globalFilter('');

        expect(listener).toHaveBeenCalledTimes(1);
      });

      it('should emit when manual is true', async () => {
        const harness = await createFixture({ manual: true });
        const events: string[] = [];
        harness.element.addEventListener('forge-data-table-global-filter', evt => events.push(evt.detail));

        harness.element.globalFilter('bob');

        expect(events).toEqual(['bob']);
      });
    });
  });

  describe('Row Selection', () => {
    describe('Selection Off', () => {
      it('should not show select column when rowSelection is off', async () => {
        const harness = await createFixture({ rowSelection: 'off' });

        expect(harness.selectColumnCheckboxes.length).toBe(0);
      });

      it('should not select rows when rowSelection is off', async () => {
        const harness = await createFixture({ rowSelection: 'off' });

        await harness.clickBodyRow(0);

        expect(harness.bodyRows[0].classList.contains('selected')).toBe(false);
      });
    });

    describe('Single Selection', () => {
      it('should show select column when rowSelection is single', async () => {
        const harness = await createFixture({ rowSelection: 'single' });

        expect(harness.selectColumnCheckboxes.length).toBeGreaterThan(0);
      });

      it('should not show header checkbox when rowSelection is single', async () => {
        const harness = await createFixture({ rowSelection: 'single' });

        const headerCheckbox = harness.shadowRoot.querySelector('thead forge-checkbox');
        expect(headerCheckbox).toBeNull();
      });

      it('should select single row', async () => {
        const harness = await createFixture({ rowSelection: 'single' });

        await harness.clickRowCheckbox(0);

        expect(harness.bodyRows[0].classList.contains('selected')).toBe(true);
      });

      it('should deselect previous row when selecting new row', async () => {
        const harness = await createFixture({ rowSelection: 'single' });

        await harness.clickRowCheckbox(0);
        expect(harness.bodyRows[0].classList.contains('selected')).toBe(true);

        await harness.clickRowCheckbox(1);
        expect(harness.bodyRows[0].classList.contains('selected')).toBe(false);
        expect(harness.bodyRows[1].classList.contains('selected')).toBe(true);
      });

      it('should emit row select event', async () => {
        const harness = await createFixture({ rowSelection: 'single' });
        const events: Record<string, boolean>[] = [];
        harness.element.addEventListener('forge-data-table-row-select', (evt: Event) => events.push((evt as CustomEvent<Record<string, boolean>>).detail));

        await harness.clickRowCheckbox(0);

        expect(events.length).toBe(1);
        expect(events[0]['0']).toBe(true);
      });

      it('should apply selected class to selected row', async () => {
        const harness = await createFixture({ rowSelection: 'single' });

        await harness.clickRowCheckbox(1);

        expect(harness.bodyRows[1].classList.contains('selected')).toBe(true);
      });
    });

    describe('Multiple Selection', () => {
      it('should show select column when rowSelection is multiple', async () => {
        const harness = await createFixture({ rowSelection: 'multiple' });

        expect(harness.selectColumnCheckboxes.length).toBeGreaterThan(0);
      });

      it('should show header checkbox when rowSelection is multiple', async () => {
        const harness = await createFixture({ rowSelection: 'multiple' });

        const headerCheckbox = harness.shadowRoot.querySelector('thead forge-checkbox');
        expect(headerCheckbox).not.toBeNull();
      });

      it('should select multiple rows', async () => {
        const harness = await createFixture({ rowSelection: 'multiple' });

        await harness.clickRowCheckbox(0);
        await harness.clickRowCheckbox(1);

        expect(harness.bodyRows[0].classList.contains('selected')).toBe(true);
        expect(harness.bodyRows[1].classList.contains('selected')).toBe(true);
      });

      it('should toggle row selection', async () => {
        const harness = await createFixture({ rowSelection: 'multiple' });

        await harness.clickRowCheckbox(0);
        expect(harness.bodyRows[0].classList.contains('selected')).toBe(true);

        await harness.clickRowCheckbox(0);
        expect(harness.bodyRows[0].classList.contains('selected')).toBe(false);
      });

      it('should select all rows when header checkbox clicked', async () => {
        const harness = await createFixture({ rowSelection: 'multiple' });

        await harness.clickHeaderCheckbox();

        expect(harness.bodyRows[0].classList.contains('selected')).toBe(true);
        expect(harness.bodyRows[1].classList.contains('selected')).toBe(true);
        expect(harness.bodyRows[2].classList.contains('selected')).toBe(true);
      });

      it('should deselect all rows when header checkbox clicked again', async () => {
        const harness = await createFixture({ rowSelection: 'multiple' });

        await harness.clickHeaderCheckbox();
        await harness.clickHeaderCheckbox();

        expect(harness.bodyRows[0].classList.contains('selected')).toBe(false);
        expect(harness.bodyRows[1].classList.contains('selected')).toBe(false);
        expect(harness.bodyRows[2].classList.contains('selected')).toBe(false);
      });

      it('should show indeterminate state when some rows selected', async () => {
        const harness = await createFixture({ rowSelection: 'multiple' });

        await harness.clickRowCheckbox(0);

        const headerCheckbox = harness.shadowRoot.querySelector('thead forge-checkbox') as any;
        expect(headerCheckbox.indeterminate).toBe(true);
      });

      it('should emit row select event with all selections', async () => {
        const harness = await createFixture({ rowSelection: 'multiple' });
        const events: Record<string, boolean>[] = [];
        harness.element.addEventListener('forge-data-table-row-select', (evt: Event) => events.push((evt as CustomEvent<Record<string, boolean>>).detail));

        await harness.clickRowCheckbox(0);
        await harness.clickRowCheckbox(1);

        expect(events.length).toBe(2);
        expect(events[1]['0']).toBe(true);
        expect(events[1]['1']).toBe(true);
      });

      it('should apply selected class to all selected rows', async () => {
        const harness = await createFixture({ rowSelection: 'multiple' });

        await harness.clickHeaderCheckbox();

        harness.bodyRows.forEach(row => {
          expect(row.classList.contains('selected')).toBe(true);
        });
      });
    });

    describe('Selection Mode Changes', () => {
      it('should add select column when changing from off to single', async () => {
        const harness = await createFixture({ rowSelection: 'off' });

        expect(harness.selectColumnCheckboxes.length).toBe(0);

        harness.element.rowSelection = 'single';
        await harness.element.updateComplete;

        expect(harness.selectColumnCheckboxes.length).toBeGreaterThan(0);
      });

      it('should add select column when changing from off to multiple', async () => {
        const harness = await createFixture({ rowSelection: 'off' });

        expect(harness.selectColumnCheckboxes.length).toBe(0);

        harness.element.rowSelection = 'multiple';
        await harness.element.updateComplete;

        expect(harness.selectColumnCheckboxes.length).toBeGreaterThan(0);
      });

      it('should remove select column when changing from single to off', async () => {
        const harness = await createFixture({ rowSelection: 'single' });

        expect(harness.selectColumnCheckboxes.length).toBeGreaterThan(0);

        harness.element.rowSelection = 'off';
        await harness.element.updateComplete;

        expect(harness.selectColumnCheckboxes.length).toBe(0);
      });

      it('should remove select column when changing from multiple to off', async () => {
        const harness = await createFixture({ rowSelection: 'multiple' });

        expect(harness.selectColumnCheckboxes.length).toBeGreaterThan(0);

        harness.element.rowSelection = 'off';
        await harness.element.updateComplete;

        expect(harness.selectColumnCheckboxes.length).toBe(0);
      });

      it('should update header checkbox when changing from single to multiple', async () => {
        const harness = await createFixture({ rowSelection: 'single' });

        expect(harness.shadowRoot.querySelector('thead forge-checkbox')).toBeNull();

        harness.element.rowSelection = 'multiple';
        await harness.element.updateComplete;

        expect(harness.shadowRoot.querySelector('thead forge-checkbox')).not.toBeNull();
      });

      it('should remove header checkbox when changing from multiple to single', async () => {
        const harness = await createFixture({ rowSelection: 'multiple' });

        expect(harness.shadowRoot.querySelector('thead forge-checkbox')).not.toBeNull();

        harness.element.rowSelection = 'single';
        await harness.element.updateComplete;

        expect(harness.shadowRoot.querySelector('thead forge-checkbox')).toBeNull();
      });

      it('should clear selection when changing from multiple to single', async () => {
        const harness = await createFixture({ rowSelection: 'multiple' });

        await harness.clickRowCheckbox(0);
        await harness.clickRowCheckbox(1);
        expect(harness.bodyRows[0].classList.contains('selected')).toBe(true);
        expect(harness.bodyRows[1].classList.contains('selected')).toBe(true);

        harness.element.rowSelection = 'single';
        await harness.element.updateComplete;

        const rowsStillSelected = harness.bodyRows.filter(row => row.classList.contains('selected'));
        expect(rowsStillSelected.length).toBeLessThanOrEqual(1);
      });
    });
  });

  describe('Cell Render', () => {
    it('should call the table callback for every body cell with the cell element and the template props', async () => {
      const onCellRender = vi.fn(({ element }: { element: HTMLElement }) => element.setAttribute('data-rendered', ''));
      const harness = await createFixture({ onCellRender });

      expect(onCellRender).toHaveBeenCalledTimes(TEST_DATA.length * TEST_COLUMNS.length);
      expect(harness.bodyCells.every(cell => cell.hasAttribute('data-rendered'))).toBe(true);
      const props = onCellRender.mock.calls[0][0] as Record<string, unknown>;
      expect(props.element).toBe(harness.getBodyCellByRowAndColumn(0, 0));
      expect(Object.keys(props)).toEqual(expect.arrayContaining(['row', 'column', 'cell', 'element']));
    });

    it('should modify the rendered cell content in place', async () => {
      const harness = await createFixture({
        onCellRender: ({ cell, element }: { cell: { getValue: () => unknown }; element: HTMLElement }) => {
          element.querySelector('.cell-content')?.setAttribute('data-value', String(cell.getValue()));
        }
      });

      expect(harness.getBodyCellByRowAndColumn(1, 1)?.querySelector('.cell-content')?.getAttribute('data-value')).toBe('Bob');
    });

    it('should call a column callback instead of the table callback for that column', async () => {
      const tableCallback = vi.fn();
      const columnCallback = vi.fn();
      const columns = TEST_COLUMNS.map(column => (column.id === 'age' ? { ...column, onCellRender: columnCallback } : column));
      await createFixture({ columns, onCellRender: tableCallback });

      expect(columnCallback).toHaveBeenCalledTimes(TEST_DATA.length);
      expect(tableCallback).toHaveBeenCalledTimes(TEST_DATA.length * (TEST_COLUMNS.length - 1));
    });

    it('should call a column callback without a table callback', async () => {
      const columnCallback = vi.fn();
      const columns = TEST_COLUMNS.map(column => (column.id === 'name' ? { ...column, onCellRender: columnCallback } : column));
      await createFixture({ columns });

      expect(columnCallback).toHaveBeenCalledTimes(TEST_DATA.length);
    });

    it('should run the callback again, after the content changes, when the table re-renders', async () => {
      const onCellRender = vi.fn(({ element }: { element: HTMLElement }) => element.setAttribute('data-rendered', ''));
      const harness = await createFixture({ onCellRender });
      onCellRender.mockClear();

      harness.element.striped = true;
      await settle(harness.element);

      expect(onCellRender).toHaveBeenCalledTimes(TEST_DATA.length * TEST_COLUMNS.length);
    });

    it('should apply a callback assigned after the first render', async () => {
      const harness = await createFixture();
      const onCellRender = vi.fn();

      harness.element.onCellRender = onCellRender;
      await settle(harness.element);

      expect(onCellRender).toHaveBeenCalledTimes(TEST_DATA.length * TEST_COLUMNS.length);
    });

    it('should not call the callback for the selection column', async () => {
      const onCellRender = vi.fn();
      await createFixture({ onCellRender, rowSelection: 'multiple' });

      expect(onCellRender).toHaveBeenCalledTimes(TEST_DATA.length * TEST_COLUMNS.length);
    });

    it('should not call the callback for group rows', async () => {
      const onCellRender = vi.fn();
      await createFixture({ onCellRender, grouping: ['age'] });

      expect(onCellRender).not.toHaveBeenCalled();
    });

    it('should keep rendering when the callback throws', async () => {
      const reportError = vi.spyOn(window, 'reportError').mockImplementation(() => undefined);
      const onCellRender = vi.fn(() => {
        throw new Error('boom');
      });
      const harness = await createFixture({ onCellRender });

      expect(harness.bodyCells).toHaveLength(TEST_DATA.length * TEST_COLUMNS.length);
      expect(reportError).toHaveBeenCalledTimes(TEST_DATA.length * TEST_COLUMNS.length);
      reportError.mockRestore();
    });

    it('should read and write the callback through config', async () => {
      const harness = await createFixture();
      const onCellRender = vi.fn();

      harness.element.config = { onCellRender };
      await settle(harness.element);

      expect(harness.element.config.onCellRender).toBe(onCellRender);
      expect(onCellRender).toHaveBeenCalled();
    });
  });

  describe('Cell Selection', () => {
    const cellSelectEvents = (harness: DataTableHarness): CellSelectionState[] => {
      const events: CellSelectionState[] = [];
      harness.element.addEventListener('forge-data-table-cell-select', (evt: Event) => events.push((evt as CustomEvent<CellSelectionState>).detail));
      return events;
    };

    const selectedPositions = (harness: DataTableHarness): string[] =>
      harness.bodyRows.flatMap((row, rowIndex) =>
        Array.from(row.querySelectorAll('td'))
          .map((cell, colIndex) => (cell.classList.contains('cell-selected') ? `${rowIndex}:${colIndex}` : null))
          .filter((position): position is string => position !== null)
      );

    it('should not make cells selectable when cell selection is off', async () => {
      const harness = await createFixture();

      await harness.clickBodyCell(0, 1);

      expect(harness.bodyCells.some(cell => cell.hasAttribute('tabindex'))).toBe(false);
      expect(harness.selectedCells.length).toBe(0);
    });

    it('should expose a multiselectable grid when cell selection is on', async () => {
      const harness = await createFixture({ cellSelection: true });

      expect(harness.hasCustomState('cell-selection')).toBe(true);
      await vi.waitFor(async () => {
        const { role, multiselectable } = await getTableAccessibility();
        expect(role).toBe('grid');
        expect(multiselectable).toBe(true);
      });
    });

    it('should select a cell when it is clicked', async () => {
      const harness = await createFixture({ cellSelection: true });

      await harness.clickBodyCell(1, 2);
      await settle(harness.element);

      expect(selectedPositions(harness)).toEqual(['1:2']);
      expect(harness.getBodyCellByRowAndColumn(1, 2)?.getAttribute('aria-selected')).toBe('true');
      expect(harness.getBodyCellByRowAndColumn(0, 0)?.getAttribute('aria-selected')).toBe('false');
    });

    it('should replace the selection when another cell is clicked', async () => {
      const harness = await createFixture({ cellSelection: true });

      await harness.clickBodyCell(0, 0);
      await harness.clickBodyCell(2, 3);
      await settle(harness.element);

      expect(selectedPositions(harness)).toEqual(['2:3']);
    });

    it('should emit cell select event with the selected range', async () => {
      const harness = await createFixture({ cellSelection: true });
      const events = cellSelectEvents(harness);

      await harness.clickBodyCell(1, 1);

      expect(events.length).toBe(1);
      expect(events[0]).toEqual([{ anchorRowId: '1', anchorColumnId: 'name', focusRowId: '1', focusColumnId: 'name' }]);
    });

    it('should not emit cell select event when the data first loads', async () => {
      const harness = await createFixture({ cellSelection: true });
      const events = cellSelectEvents(harness);

      await harness.setData(TEST_DATA.slice(0, 2));

      expect(events.length).toBe(0);
    });

    it('should select a range when shift-clicking', async () => {
      const harness = await createFixture({ cellSelection: true });

      await harness.clickBodyCell(0, 0);
      await harness.clickBodyCellWithModifier(1, 1, 'Shift');

      expect(selectedPositions(harness)).toEqual(['0:0', '0:1', '1:0', '1:1']);
    });

    it('should select a range when dragging across cells', async () => {
      const harness = await createFixture({ cellSelection: true });

      await harness.dragBodyCells([0, 1], [2, 2]);

      expect(selectedPositions(harness)).toEqual(['0:1', '0:2', '1:1', '1:2', '2:1', '2:2']);
    });

    it('should add a range when ctrl-clicking', async () => {
      const harness = await createFixture({ cellSelection: true });

      await harness.clickBodyCell(0, 0);
      await harness.clickBodyCellWithModifier(2, 3, 'Control');

      expect(selectedPositions(harness)).toEqual(['0:0', '2:3']);
    });

    it('should mark only the outer sides of a range as its edges', async () => {
      const harness = await createFixture({ cellSelection: true });

      await harness.dragBodyCells([0, 0], [1, 1]);

      const edgesOf = (row: number, col: number): string[] =>
        ['top', 'right', 'bottom', 'left'].filter(side => harness.getBodyCellByRowAndColumn(row, col)?.classList.contains(`selection-${side}`));
      expect(edgesOf(0, 0)).toEqual(['top', 'left']);
      expect(edgesOf(0, 1)).toEqual(['top', 'right']);
      expect(edgesOf(1, 0)).toEqual(['bottom', 'left']);
      expect(edgesOf(1, 1)).toEqual(['right', 'bottom']);
    });

    it('should make the first cell the tab stop when nothing is selected', async () => {
      const harness = await createFixture({ cellSelection: true });

      const tabStops = harness.bodyCells.filter(cell => cell.getAttribute('tabindex') === '0');
      expect(tabStops).toEqual([harness.getBodyCellByRowAndColumn(0, 0)]);
    });

    it('should move the tab stop to the selected cell', async () => {
      const harness = await createFixture({ cellSelection: true });

      await harness.clickBodyCell(1, 2);
      await settle(harness.element);

      const tabStops = harness.bodyCells.filter(cell => cell.getAttribute('tabindex') === '0');
      expect(tabStops).toEqual([harness.getBodyCellByRowAndColumn(1, 2)]);
    });

    it('should select the first cell when it receives focus with no selection', async () => {
      const harness = await createFixture({ cellSelection: true });

      harness.getBodyCellByRowAndColumn(0, 0)?.focus();
      await settle(harness.element);

      expect(selectedPositions(harness)).toEqual(['0:0']);
    });

    it('should move the selection and focus with the arrow keys', async () => {
      const harness = await createFixture({ cellSelection: true });

      await harness.clickBodyCell(0, 0);
      await userEvent.keyboard('{ArrowDown}');
      await settle(harness.element);
      await userEvent.keyboard('{ArrowRight}');
      await settle(harness.element);

      expect(selectedPositions(harness)).toEqual(['1:1']);
      expect(harness.activeCell).toBe(harness.getBodyCellByRowAndColumn(1, 1));

      await userEvent.keyboard('{ArrowUp}');
      await settle(harness.element);
      await userEvent.keyboard('{ArrowLeft}');
      await settle(harness.element);

      expect(selectedPositions(harness)).toEqual(['0:0']);
      expect(harness.activeCell).toBe(harness.getBodyCellByRowAndColumn(0, 0));
    });

    it('should not move the selection past the edge of the table', async () => {
      const harness = await createFixture({ cellSelection: true });

      await harness.clickBodyCell(0, 0);
      await userEvent.keyboard('{ArrowUp}');
      await userEvent.keyboard('{ArrowLeft}');
      await settle(harness.element);

      expect(selectedPositions(harness)).toEqual(['0:0']);
    });

    it('should extend the selection with shift and the arrow keys', async () => {
      const harness = await createFixture({ cellSelection: true });

      await harness.clickBodyCell(0, 0);
      await userEvent.keyboard('{Shift>}{ArrowDown}{ArrowRight}{/Shift}');
      await settle(harness.element);

      expect(selectedPositions(harness)).toEqual(['0:0', '0:1', '1:0', '1:1']);
      expect(harness.activeCell).toBe(harness.getBodyCellByRowAndColumn(0, 0));
    });

    it('should select every cell with ctrl+a', async () => {
      const harness = await createFixture({ cellSelection: true });

      await harness.clickBodyCell(0, 0);
      await userEvent.keyboard('{Control>}a{/Control}');
      await settle(harness.element);

      expect(harness.selectedCells.length).toBe(TEST_DATA.length * TEST_COLUMNS.length);
    });

    it('should clear the selection with escape', async () => {
      const harness = await createFixture({ cellSelection: true });

      await harness.clickBodyCell(1, 1);
      const events = cellSelectEvents(harness);
      await userEvent.keyboard('{Escape}');
      await settle(harness.element);

      expect(harness.selectedCells.length).toBe(0);
      expect(events.length).toBe(1);
      expect(events[0]).toEqual([]);
    });

    it('should select cells again after the selection is cleared with escape', async () => {
      const harness = await createFixture({ cellSelection: true });

      await harness.clickBodyCell(1, 1);
      await userEvent.keyboard('{Escape}');
      await settle(harness.element);
      await userEvent.keyboard('{ArrowDown}');
      await settle(harness.element);

      expect(selectedPositions(harness)).toEqual(['1:1']);
    });

    it('should select the sorted cells by position when the table is sorted', async () => {
      const harness = await createFixture({ cellSelection: true, sortable: true });

      await harness.clickBodyCell(0, 0);
      await harness.clickHeaderCell(2);
      await settle(harness.element);

      expect(harness.selectedCells.length).toBe(1);
      expect(harness.selectedCells[0].textContent?.trim()).toBe('1');
    });

    it('should clear the selection when the data changes', async () => {
      const harness = await createFixture({ cellSelection: true });

      await harness.clickBodyCell(0, 0);
      await harness.setData([...TEST_DATA]);

      expect(harness.selectedCells.length).toBe(0);
    });

    it('should clear the selection when cell selection is turned off', async () => {
      const harness = await createFixture({ cellSelection: true });

      await harness.clickBodyCell(0, 0);
      harness.element.cellSelection = false;
      await settle(harness.element);

      expect(harness.selectedCells.length).toBe(0);
      expect(harness.bodyCells.some(cell => cell.hasAttribute('tabindex'))).toBe(false);
      await vi.waitFor(async () => expect((await getTableAccessibility()).role).toBe('table'));
    });

    it('should not make the row selection column selectable', async () => {
      const harness = await createFixture({ cellSelection: true, rowSelection: 'multiple' });

      const selectCells = harness.bodyCells.filter(cell => cell.classList.contains('select-column'));
      expect(selectCells.length).toBe(TEST_DATA.length);
      expect(selectCells.some(cell => cell.hasAttribute('tabindex'))).toBe(false);

      await harness.clickBodyCell(0, 1);
      await userEvent.keyboard('{ArrowLeft}');
      await settle(harness.element);

      expect(selectedPositions(harness)).toEqual(['0:1']);
    });

    it('should not make editable or interactive columns selectable', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'name', header: 'Name', accessor: 'name' },
        { id: 'age', header: 'Age', accessor: 'age', editable: true },
        { id: 'email', header: 'Email', accessor: 'email', stopRowClickPropagation: true }
      ];
      const harness = await createFixture({ cellSelection: true, columns });

      await harness.clickBodyCell(0, 1);
      await harness.clickBodyCell(0, 2);

      expect(harness.selectedCells.length).toBe(0);
      expect(harness.getBodyCellByRowAndColumn(0, 1)?.hasAttribute('tabindex')).toBe(false);
      expect(harness.getBodyCellByRowAndColumn(0, 2)?.hasAttribute('tabindex')).toBe(false);
    });

    describe('enableCellSelection', () => {
      const isSelectable = (harness: DataTableHarness, row: number, column: number): boolean =>
        !!harness.getBodyCellByRowAndColumn(row, column)?.classList.contains('cell-selectable');

      it('should not make any cell selectable when the table option is false', async () => {
        const harness = await createFixture({ cellSelection: true, enableCellSelection: false });

        await harness.clickBodyCell(0, 1);
        await settle(harness.element);

        expect(harness.bodyCells.some(cell => cell.classList.contains('cell-selectable'))).toBe(false);
        expect(selectedPositions(harness)).toEqual([]);
      });

      it('should only make cells selectable where the table function returns true', async () => {
        const enableCellSelection = (cell: { row: { original: TestData } }): boolean => cell.row.original.age > 28;
        const harness = await createFixture({ cellSelection: true, enableCellSelection });

        expect([0, 1, 2].map(row => isSelectable(harness, row, 1))).toEqual([true, false, true]);

        await harness.clickBodyCell(1, 1);
        await settle(harness.element);
        expect(selectedPositions(harness)).toEqual([]);

        await harness.clickBodyCell(2, 1);
        await settle(harness.element);
        expect(selectedPositions(harness)).toEqual(['2:1']);
      });

      it('should update selectable cells when the table option changes', async () => {
        const harness = await createFixture({ cellSelection: true });
        expect(isSelectable(harness, 0, 1)).toBe(true);

        harness.element.enableCellSelection = false;
        await settle(harness.element);

        expect(isSelectable(harness, 0, 1)).toBe(false);
      });

      it('should not make cells in a column selectable when the column option is false', async () => {
        const columns: ColumnDef<TestData>[] = [
          { id: 'name', header: 'Name', accessor: 'name' },
          { id: 'age', header: 'Age', accessor: 'age', enableCellSelection: false }
        ];
        const harness = await createFixture({ cellSelection: true, columns });

        await harness.clickBodyCell(0, 1);
        await settle(harness.element);

        expect(isSelectable(harness, 0, 0)).toBe(true);
        expect(isSelectable(harness, 0, 1)).toBe(false);
        expect(selectedPositions(harness)).toEqual([]);
      });

      it('should only make cells selectable where the column function returns true', async () => {
        const columns: ColumnDef<TestData>[] = [
          { id: 'name', header: 'Name', accessor: 'name', enableCellSelection: cell => cell.row.original.name !== 'Bob' },
          { id: 'age', header: 'Age', accessor: 'age' }
        ];
        const harness = await createFixture({ cellSelection: true, columns });

        expect([0, 1, 2].map(row => isSelectable(harness, row, 0))).toEqual([true, false, true]);
        expect([0, 1, 2].map(row => isSelectable(harness, row, 1))).toEqual([true, true, true]);
      });

      it('should let a column set to true override a table option of false', async () => {
        const columns: ColumnDef<TestData>[] = [
          { id: 'name', header: 'Name', accessor: 'name', enableCellSelection: true },
          { id: 'age', header: 'Age', accessor: 'age' }
        ];
        const harness = await createFixture({ cellSelection: true, enableCellSelection: false, columns });

        await harness.clickBodyCell(0, 0);
        await settle(harness.element);

        expect(isSelectable(harness, 0, 0)).toBe(true);
        expect(isSelectable(harness, 0, 1)).toBe(false);
        expect(selectedPositions(harness)).toEqual(['0:0']);
      });

      it('should let a column set to false override a table function that returns true', async () => {
        const columns: ColumnDef<TestData>[] = [
          { id: 'name', header: 'Name', accessor: 'name', enableCellSelection: false },
          { id: 'age', header: 'Age', accessor: 'age' }
        ];
        const harness = await createFixture({ cellSelection: true, enableCellSelection: () => true, columns });

        expect(isSelectable(harness, 0, 0)).toBe(false);
        expect(isSelectable(harness, 0, 1)).toBe(true);
      });

      it('should let a column function override a table option of false', async () => {
        const columns: ColumnDef<TestData>[] = [
          { id: 'name', header: 'Name', accessor: 'name', enableCellSelection: cell => cell.row.original.name === 'Bob' }
        ];
        const harness = await createFixture({ cellSelection: true, enableCellSelection: false, columns });

        expect([0, 1, 2].map(row => isSelectable(harness, row, 0))).toEqual([false, true, false]);
      });

      it('should let an editable column opt in to selection', async () => {
        const columns: ColumnDef<TestData>[] = [{ id: 'name', header: 'Name', accessor: 'name', editable: true, enableCellSelection: true }];
        const harness = await createFixture({ cellSelection: true, columns });

        expect(isSelectable(harness, 0, 0)).toBe(true);
      });

      it('should skip unselectable cells when selecting all cells', async () => {
        const columns: ColumnDef<TestData>[] = [
          { id: 'name', header: 'Name', accessor: 'name' },
          { id: 'age', header: 'Age', accessor: 'age', enableCellSelection: false }
        ];
        const harness = await createFixture({ cellSelection: true, columns });

        await harness.clickBodyCell(0, 0);
        await userEvent.keyboard('{Control>}a{/Control}');
        await settle(harness.element);

        expect(selectedPositions(harness)).toEqual(['0:0', '1:0', '2:0']);
      });
    });

    describe('selectCellRange()', () => {
      const range = (anchor: [string, string], focus: [string, string]): CellSelectionRange => ({
        anchorRowId: anchor[0],
        anchorColumnId: anchor[1],
        focusRowId: focus[0],
        focusColumnId: focus[1]
      });

      it('should select the cells between the two corners', async () => {
        const harness = await createFixture({ cellSelection: true });

        harness.element.selectCellRange(range(['0', 'id'], ['1', 'name']));
        await settle(harness.element);

        expect(selectedPositions(harness)).toEqual(['0:0', '0:1', '1:0', '1:1']);
      });

      it('should select the range regardless of the order of the corners', async () => {
        const harness = await createFixture({ cellSelection: true });

        harness.element.selectCellRange(range(['2', 'email'], ['1', 'age']));
        await settle(harness.element);

        expect(selectedPositions(harness)).toEqual(['1:2', '1:3', '2:2', '2:3']);
      });

      it('should emit cell select event', async () => {
        const harness = await createFixture({ cellSelection: true });
        const events = cellSelectEvents(harness);

        harness.element.selectCellRange(range(['0', 'id'], ['0', 'age']));

        expect(events).toEqual([[range(['0', 'id'], ['0', 'age'])]]);
      });

      it('should replace the current selection by default', async () => {
        const harness = await createFixture({ cellSelection: true });

        await harness.clickBodyCell(2, 3);
        harness.element.selectCellRange(range(['0', 'id'], ['0', 'id']));
        await settle(harness.element);

        expect(selectedPositions(harness)).toEqual(['0:0']);
      });

      it('should add the range to the current selection in include mode', async () => {
        const harness = await createFixture({ cellSelection: true });

        harness.element.selectCellRange(range(['0', 'id'], ['0', 'id']));
        harness.element.selectCellRange(range(['2', 'email'], ['2', 'email']), { mode: 'include' });
        await settle(harness.element);

        expect(selectedPositions(harness)).toEqual(['0:0', '2:3']);
      });

      it('should remove the range from the current selection in exclude mode', async () => {
        const harness = await createFixture({ cellSelection: true });

        harness.element.selectCellRange(range(['0', 'id'], ['2', 'email']));
        harness.element.selectCellRange(range(['1', 'name'], ['1', 'age']), { mode: 'exclude' });
        await settle(harness.element);

        expect(harness.selectedCells.length).toBe(TEST_DATA.length * TEST_COLUMNS.length - 2);
        expect(selectedPositions(harness)).not.toContain('1:1');
        expect(selectedPositions(harness)).not.toContain('1:2');
      });

      it('should do nothing when cell selection is off', async () => {
        const harness = await createFixture();
        const events = cellSelectEvents(harness);

        harness.element.selectCellRange(range(['0', 'id'], ['1', 'name']));
        await settle(harness.element);

        expect(events.length).toBe(0);
        expect(harness.selectedCells.length).toBe(0);
      });

      it('should do nothing before the table has rendered', () => {
        const element = document.createElement('forge-data-table') as DataTableElement<TestData>;
        element.cellSelection = true;
        const events: Event[] = [];
        element.addEventListener('forge-data-table-cell-select', evt => events.push(evt));

        expect(() => element.selectCellRange(range(['0', 'id'], ['1', 'name']))).not.toThrow();
        expect(events.length).toBe(0);
      });
    });

    describe('getSelectedCellRangesData()', () => {
      it('should return the values of the selected cells as a grid per region', async () => {
        const harness = await createFixture({ cellSelection: true });

        harness.element.selectCellRange({ anchorRowId: '0', anchorColumnId: 'id', focusRowId: '1', focusColumnId: 'name' });

        expect(harness.element.getSelectedCellRangesData()).toEqual([
          [
            [1, 'Alice'],
            [2, 'Bob']
          ]
        ]);
      });

      it('should return a grid for each separate region', async () => {
        const harness = await createFixture({ cellSelection: true });

        await harness.clickBodyCell(0, 1);
        await harness.clickBodyCellWithModifier(2, 3, 'Control');
        await settle(harness.element);

        expect(harness.element.getSelectedCellRangesData()).toEqual([[['Alice']], [['charlie@example.com']]]);
      });

      it('should follow the displayed row order', async () => {
        const harness = await createFixture({ cellSelection: true, sortable: true });

        await harness.clickHeaderCell(2);
        await settle(harness.element);
        harness.element.selectCellRange({ anchorRowId: '1', anchorColumnId: 'name', focusRowId: '2', focusColumnId: 'name' });

        const displayedNames = harness.bodyRows.map(row => [row.querySelectorAll('td')[1].textContent?.trim()]);
        expect(displayedNames).not.toEqual(TEST_DATA.map(({ name }) => [name]));
        expect(harness.element.getSelectedCellRangesData()).toEqual([displayedNames]);
      });

      it('should reflect the new selection inside the cell select listener', async () => {
        const harness = await createFixture({ cellSelection: true });
        const data: unknown[][][][] = [];
        harness.element.addEventListener('forge-data-table-cell-select', () => data.push(harness.element.getSelectedCellRangesData()));

        await harness.clickBodyCell(1, 2);

        expect(data).toEqual([[[[25]]]]);
      });

      it('should return an empty array when nothing is selected', async () => {
        const harness = await createFixture({ cellSelection: true });

        expect(harness.element.getSelectedCellRangesData()).toEqual([]);
      });

      it('should return an empty array when cell selection is off', async () => {
        const harness = await createFixture();

        expect(harness.element.getSelectedCellRangesData()).toEqual([]);
      });

      it('should return an empty array before the table has rendered', () => {
        const element = document.createElement('forge-data-table') as DataTableElement<TestData>;

        expect(element.getSelectedCellRangesData()).toEqual([]);
      });
    });

    describe('Copying', () => {
      const stubClipboard = (): ReturnType<typeof vi.fn> => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        vi.spyOn(navigator.clipboard, 'writeText').mockImplementation(writeText);
        return writeText;
      };

      it('should copy the selected cells as CSV with ctrl+c', async () => {
        const writeText = stubClipboard();
        const harness = await createFixture({ cellSelection: true });

        await harness.clickBodyCell(0, 0);
        await userEvent.keyboard('{Shift>}{ArrowDown}{ArrowRight}{/Shift}');
        await settle(harness.element);
        await userEvent.keyboard('{Control>}c{/Control}');

        expect(writeText).toHaveBeenCalledExactlyOnceWith('1,Alice\r\n2,Bob');
      });

      it('should copy with cmd+c', async () => {
        const writeText = stubClipboard();
        const harness = await createFixture({ cellSelection: true });

        await harness.clickBodyCell(1, 1);
        await userEvent.keyboard('{Meta>}c{/Meta}');

        expect(writeText).toHaveBeenCalledExactlyOnceWith('Bob');
      });

      it('should quote values that contain CSV special characters', async () => {
        const writeText = stubClipboard();
        const harness = await createFixture({ cellSelection: true, data: [{ id: 1, name: 'Smith, "Al"', age: 30, email: 'a@example.com' }] });

        await harness.clickBodyCell(0, 1);
        await userEvent.keyboard('{Control>}c{/Control}');

        expect(writeText).toHaveBeenCalledExactlyOnceWith('"Smith, ""Al"""');
      });

      it('should write the rows of each region one after another', async () => {
        const writeText = stubClipboard();
        const harness = await createFixture({ cellSelection: true });

        await harness.clickBodyCell(0, 1);
        await harness.clickBodyCellWithModifier(2, 3, 'Control');
        await settle(harness.element);
        await userEvent.keyboard('{Control>}c{/Control}');

        expect(writeText).toHaveBeenCalledExactlyOnceWith('Alice\r\ncharlie@example.com');
      });

      it('should copy the value returned by getSelectionClipboardValue', async () => {
        const writeText = stubClipboard();
        const harness = await createFixture({ cellSelection: true });
        const converter = vi.fn((data: unknown[][][]) =>
          data
            .flat()
            .map(row => row.join('\t'))
            .join('\n')
        );
        harness.element.getSelectionClipboardValue = converter;

        await harness.clickBodyCell(0, 0);
        await userEvent.keyboard('{Shift>}{ArrowDown}{ArrowRight}{/Shift}');
        await settle(harness.element);
        await userEvent.keyboard('{Control>}c{/Control}');

        expect(converter).toHaveBeenCalledExactlyOnceWith([
          [
            [1, 'Alice'],
            [2, 'Bob']
          ]
        ]);
        expect(writeText).toHaveBeenCalledExactlyOnceWith('1\tAlice\n2\tBob');
      });

      it('should not copy when cell selection is off', async () => {
        const writeText = stubClipboard();
        const harness = await createFixture();

        await harness.clickBodyCell(0, 0);
        await userEvent.keyboard('{Control>}c{/Control}');

        expect(writeText).not.toHaveBeenCalled();
      });

      it('should not copy when no cells are selected', async () => {
        const writeText = stubClipboard();
        const harness = await createFixture({ cellSelection: true });

        await harness.clickBodyCell(0, 0);
        await userEvent.keyboard('{Escape}');
        await settle(harness.element);
        await userEvent.keyboard('{Control>}c{/Control}');

        expect(writeText).not.toHaveBeenCalled();
      });
    });

    describe('Auto-scrolling', () => {
      const nextFrames = (): Promise<void> => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

      const createOverflowingTable = async (): Promise<{ harness: DataTableHarness; container: HTMLElement }> => {
        const harness = await createFixture({ cellSelection: true });
        Object.assign(harness.element.style, { display: 'block', width: '300px' });
        (harness.tableElement as HTMLElement).style.minWidth = '700px';
        await settle(harness.element);
        const container = harness.shadowRoot.querySelector('.table-container') as HTMLElement;
        expect(container.scrollWidth).toBeGreaterThan(container.clientWidth);
        return { harness, container };
      };

      const pressCell = (harness: DataTableHarness, row: number, col: number): void => {
        const cell = harness.getBodyCellByRowAndColumn(row, col) as HTMLElement;
        const { left, top, width, height } = cell.getBoundingClientRect();
        cell.dispatchEvent(
          new MouseEvent('mousedown', { bubbles: true, composed: true, button: 0, buttons: 1, clientX: left + width / 2, clientY: top + height / 2 })
        );
      };

      const moveMouse = (clientX: number, clientY: number, buttons = 1): void => {
        document.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, buttons, clientX, clientY }));
      };

      const releaseMouse = (): void => {
        document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      };

      const selectedColumns = (harness: DataTableHarness): number[] => [...new Set(selectedPositions(harness).map(position => Number(position.split(':')[1])))];

      it('should scroll right and extend the selection when dragging to the right edge', async () => {
        const { harness, container } = await createOverflowingTable();
        const { right, top, height } = container.getBoundingClientRect();

        pressCell(harness, 0, 0);
        await settle(harness.element);
        moveMouse(right - 4, top + height / 2);

        await vi.waitFor(() => {
          expect(container.scrollLeft).toBeGreaterThan(0);
          expect(Math.max(...selectedColumns(harness))).toBeGreaterThanOrEqual(2);
        });
        releaseMouse();
      });

      it('should scroll left and extend the selection when dragging to the left edge', async () => {
        const { harness, container } = await createOverflowingTable();
        const maxScroll = container.scrollWidth - container.clientWidth;
        container.scrollLeft = maxScroll;
        await settle(harness.element);
        const { left, top, height } = container.getBoundingClientRect();

        pressCell(harness, 0, 3);
        await settle(harness.element);
        moveMouse(left + 4, top + height / 2);

        await vi.waitFor(() => {
          expect(container.scrollLeft).toBeLessThan(maxScroll);
          expect(Math.min(...selectedColumns(harness))).toBeLessThanOrEqual(1);
        });
        releaseMouse();
      });

      it('should extend the selection to the edge cell when dragging beyond the table', async () => {
        const { harness, container } = await createOverflowingTable();
        const { right, top, height } = container.getBoundingClientRect();

        pressCell(harness, 0, 0);
        await settle(harness.element);
        moveMouse(right + 200, top + height / 2);

        await vi.waitFor(() => expect(container.scrollLeft).toBe(container.scrollWidth - container.clientWidth));
        await vi.waitFor(() => expect(selectedColumns(harness)).toEqual([0, 1, 2, 3]));
        releaseMouse();
      });

      it('should not scroll when the pointer is away from the edges', async () => {
        const { harness, container } = await createOverflowingTable();
        const { left, top, width, height } = container.getBoundingClientRect();

        pressCell(harness, 0, 0);
        await settle(harness.element);
        moveMouse(left + width / 2, top + height / 2);
        await nextFrames();

        expect(container.scrollLeft).toBe(0);
        releaseMouse();
      });

      it('should stop scrolling when the mouse is released', async () => {
        const { harness, container } = await createOverflowingTable();
        const { right, top, height } = container.getBoundingClientRect();

        pressCell(harness, 0, 0);
        await settle(harness.element);
        moveMouse(right - 4, top + height / 2);
        await vi.waitFor(() => expect(container.scrollLeft).toBeGreaterThan(0));
        releaseMouse();
        const scrollLeft = container.scrollLeft;
        await nextFrames();

        expect(container.scrollLeft).toBe(scrollLeft);
      });

      it('should stop scrolling when the pointer reports that no button is pressed', async () => {
        const { harness, container } = await createOverflowingTable();
        const { right, top, height } = container.getBoundingClientRect();

        pressCell(harness, 0, 0);
        await settle(harness.element);
        moveMouse(right - 4, top + height / 2);
        await vi.waitFor(() => expect(container.scrollLeft).toBeGreaterThan(0));
        moveMouse(right - 4, top + height / 2, 0);
        const scrollLeft = container.scrollLeft;
        await nextFrames();

        expect(container.scrollLeft).toBe(scrollLeft);
      });

      it('should not scroll when the selection is not being dragged', async () => {
        const { harness, container } = await createOverflowingTable();
        const { right, top, height } = container.getBoundingClientRect();

        moveMouse(right - 4, top + height / 2);
        await nextFrames();

        expect(container.scrollLeft).toBe(0);
        expect(harness.selectedCells.length).toBe(0);
      });
    });

    it('should be accessible with cell selection on', async () => {
      const harness = await createFixture({ cellSelection: true });

      await harness.clickBodyCell(0, 0);
      await settle(harness.element);

      await expect(harness.element).toBeAccessible();
    });
  });

  describe('Row Interactions', () => {
    interface RowClickDetail {
      data: unknown;
      index: number;
    }
    type Harness = Awaited<ReturnType<typeof createFixture>>;

    const listenForRowClicks = (harness: Harness): RowClickDetail[] => {
      const events: RowClickDetail[] = [];
      harness.element.addEventListener('forge-data-table-row-click', (evt: Event) => events.push((evt as CustomEvent<RowClickDetail>).detail));
      return events;
    };

    const getCell = (harness: Harness, rowIndex: number, columnId: string): HTMLElement =>
      harness.getBodyRowByIndex(rowIndex)?.querySelector(`td[id="${columnId}"]`) as HTMLElement;

    it('should emit row click event when allowRowClick is true and the row is selectable', async () => {
      const harness = await createFixture({ allowRowClick: true, rowSelection: 'single' });
      const events = listenForRowClicks(harness);

      await userEvent.click(getCell(harness, 0, 'name'));

      expect(events.length).toBe(1);
    });

    it('should emit row click event once for each click when the table is re-rendered between clicks', async () => {
      const harness = await createFixture({ allowRowClick: true, rowSelection: 'single' });
      const events = listenForRowClicks(harness);

      await userEvent.click(getCell(harness, 0, 'name'));
      harness.element.requestUpdate();
      await harness.element.updateComplete;
      await userEvent.click(getCell(harness, 1, 'name'));

      expect(events.map(event => event.index)).toEqual([0, 1]);
    });

    it('should not emit row click event when the detail of an expanded row is clicked', async () => {
      const detail = document.createElement('div');
      detail.className = 'test-detail';
      detail.textContent = 'Detail';
      const harness = await createFixture({
        allowRowClick: true,
        rowSelection: 'single',
        getRowHasDetail: (row: TestData) => row.id === 1,
        getRowDetail: () => detail
      });
      const events = listenForRowClicks(harness);
      (harness.getBodyRowByIndex(0)?.querySelector('td[id="EXPANDER_COLUMN_ID"] forge-icon-button') as HTMLElement).click();
      await harness.element.updateComplete;
      events.length = 0;

      await userEvent.click(detail);

      expect(events.length).toBe(0);
    });

    it('should not emit row click event when allowRowClick is false', async () => {
      const harness = await createFixture({ allowRowClick: false, rowSelection: 'single' });
      const events = listenForRowClicks(harness);

      await userEvent.click(getCell(harness, 0, 'name'));

      expect(events.length).toBe(0);
    });

    it('should not emit row click event when the row cannot be selected or expanded and has no default action', async () => {
      const harness = await createFixture({ allowRowClick: true });
      const events = listenForRowClicks(harness);

      await userEvent.click(getCell(harness, 0, 'name'));

      expect(events.length).toBe(0);
    });

    it('should include row data in click event', async () => {
      const harness = await createFixture({ allowRowClick: true, rowSelection: 'single' });
      const events = listenForRowClicks(harness);

      await userEvent.click(getCell(harness, 0, 'name'));

      expect(events[0].data).toEqual(TEST_DATA[0]);
    });

    it('should include row index in click event', async () => {
      const harness = await createFixture({ allowRowClick: true, rowSelection: 'single' });
      const events = listenForRowClicks(harness);

      await userEvent.click(getCell(harness, 1, 'name'));

      expect(events[0].index).toBe(1);
    });

    it('should not emit click when clicking select column', async () => {
      const harness = await createFixture({ allowRowClick: true, rowSelection: 'single' });
      const events = listenForRowClicks(harness);

      await harness.clickRowCheckbox(0);

      expect(events.length).toBe(0);
    });

    it('should not emit click when clicking cell with stopRowClickPropagation', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'id', header: 'ID', accessor: 'id', stopRowClickPropagation: true },
        { id: 'name', header: 'Name', accessor: 'name' }
      ];
      const harness = await createFixture({ columns, allowRowClick: true, rowSelection: 'single' });
      const events = listenForRowClicks(harness);

      await userEvent.click(getCell(harness, 0, 'id'));

      expect(events.length).toBe(0);
      expect(harness.bodyRows[0].classList.contains('selected')).toBe(false);
    });

    it('should stop row click propagation on checkbox cell', async () => {
      const harness = await createFixture({ allowRowClick: true, rowSelection: 'single' });
      const events = listenForRowClicks(harness);

      const selectCell = harness.getBodyCellByRowAndColumn(0, 0);
      await userEvent.click(selectCell!);

      expect(events.length).toBe(0);
    });

    it('should select a row when it is clicked and rows are selectable', async () => {
      const harness = await createFixture({ allowRowClick: true, rowSelection: 'multiple' });

      await userEvent.click(getCell(harness, 0, 'name'));

      expect(harness.bodyRows[0].classList.contains('selected')).toBe(true);
      expect(harness.bodyRows[1].classList.contains('selected')).toBe(false);
    });

    it('should deselect a selected row when it is clicked', async () => {
      const harness = await createFixture({ allowRowClick: true, rowSelection: 'multiple' });

      await userEvent.click(getCell(harness, 0, 'name'));
      await userEvent.click(getCell(harness, 0, 'name'));

      expect(harness.bodyRows[0].classList.contains('selected')).toBe(false);
    });

    it('should replace the selected row when rowSelection is single', async () => {
      const harness = await createFixture({ allowRowClick: true, rowSelection: 'single' });

      await userEvent.click(getCell(harness, 0, 'name'));
      await userEvent.click(getCell(harness, 1, 'name'));

      expect(harness.bodyRows[0].classList.contains('selected')).toBe(false);
      expect(harness.bodyRows[1].classList.contains('selected')).toBe(true);
    });

    it('should expand and collapse a row when it is clicked and rows are expandable but not selectable', async () => {
      const harness = await createFixture({ allowRowClick: true, getRowHasDetail: () => true });

      await userEvent.click(getCell(harness, 0, 'name'));
      await harness.element.updateComplete;

      expect(harness.shadowRoot.querySelectorAll('.expanded-content')).toHaveLength(1);

      await userEvent.click(getCell(harness, 0, 'name'));
      await harness.element.updateComplete;

      expect(harness.shadowRoot.querySelectorAll('.expanded-content')).toHaveLength(0);
    });

    it('should select instead of expand when the row is selectable and expandable', async () => {
      const harness = await createFixture({ allowRowClick: true, getRowHasDetail: () => true, rowSelection: 'multiple' });

      await userEvent.click(getCell(harness, 0, 'name'));
      await harness.element.updateComplete;

      expect(harness.bodyRows[0].classList.contains('selected')).toBe(true);
      expect(harness.shadowRoot.querySelectorAll('.expanded-content')).toHaveLength(0);
    });

    it('should not emit row click event for a row that cannot expand', async () => {
      const harness = await createFixture({
        allowRowClick: true,
        getSubRows: (row: TestData) => (row.id === 1 ? [{ id: 10, name: 'Child', age: 5, email: 'child@example.com' }] : undefined)
      });
      const events = listenForRowClicks(harness);

      await userEvent.click(getCell(harness, 1, 'name'));

      expect(events.length).toBe(0);
    });

    describe('default action', () => {
      const createDefaultActionColumns = (onClick: () => void): ColumnDef<TestData>[] => [
        { id: 'id', header: 'ID', accessor: 'id' },
        {
          id: 'name',
          header: 'Name',
          accessor: 'name',
          cell: ({ row }) => html`<span forge-default-action tabindex="0" @click=${onClick}>${row.original.name}</span>`
        }
      ];

      it('should click the element with forge-default-action when the row is clicked', async () => {
        const onClick = vi.fn();
        const harness = await createFixture({ columns: createDefaultActionColumns(onClick), allowRowClick: true });

        await userEvent.click(getCell(harness, 0, 'id'));

        expect(onClick).toHaveBeenCalledTimes(1);
      });

      it('should click the default action instead of selecting or expanding the row', async () => {
        const onClick = vi.fn();
        const harness = await createFixture({
          columns: createDefaultActionColumns(onClick),
          allowRowClick: true,
          rowSelection: 'multiple',
          getRowHasDetail: () => true
        });

        await userEvent.click(getCell(harness, 0, 'id'));
        await harness.element.updateComplete;

        expect(onClick).toHaveBeenCalledTimes(1);
        expect(harness.bodyRows[0].classList.contains('selected')).toBe(false);
        expect(harness.shadowRoot.querySelectorAll('.expanded-content')).toHaveLength(0);
      });

      it('should click the default action of the clicked row only', async () => {
        const onClick = vi.fn();
        const harness = await createFixture({ columns: createDefaultActionColumns(onClick), allowRowClick: true });

        await userEvent.click(getCell(harness, 1, 'id'));

        expect(onClick).toHaveBeenCalledTimes(1);
      });

      it('should not click the default action a second time when the element itself is clicked', async () => {
        const onClick = vi.fn();
        const harness = await createFixture({ columns: createDefaultActionColumns(onClick), allowRowClick: true });
        const events = listenForRowClicks(harness);

        await userEvent.click(getCell(harness, 0, 'name').querySelector('[forge-default-action]') as HTMLElement);

        expect(onClick).toHaveBeenCalledTimes(1);
        expect(events.length).toBe(0);
      });

      it('should emit row click event when the row is clicked', async () => {
        const harness = await createFixture({ columns: createDefaultActionColumns(vi.fn()), allowRowClick: true });
        const events = listenForRowClicks(harness);

        await userEvent.click(getCell(harness, 0, 'id'));

        expect(events).toHaveLength(1);
        expect(events[0].index).toBe(0);
      });

      it('should not click the default action when allowRowClick is false', async () => {
        const onClick = vi.fn();
        const harness = await createFixture({ columns: createDefaultActionColumns(onClick), allowRowClick: false });

        await userEvent.click(getCell(harness, 0, 'id'));

        expect(onClick).not.toHaveBeenCalled();
      });

      it('should click a default action in content slotted into a cell', async () => {
        const onClick = vi.fn();
        const columns: ColumnDef<TestData>[] = [
          { id: 'id', header: 'ID', accessor: 'id' },
          {
            id: 'name',
            header: 'Name',
            accessor: 'name',
            useTemplateSlot: true,
            cell: () => {
              const link = document.createElement('span');
              link.setAttribute('forge-default-action', '');
              link.addEventListener('click', onClick);
              return link as unknown as string;
            }
          }
        ];
        const harness = await createFixture({ columns, allowRowClick: true });
        await harness.element.updateComplete;

        await userEvent.click(getCell(harness, 0, 'id'));

        expect(onClick).toHaveBeenCalledTimes(1);
      });
    });

    describe('styles', () => {
      const getStateLayerContent = (row: HTMLElement | undefined): string => getComputedStyle(row?.querySelector('td') as HTMLElement, '::before').content;
      const getCursor = (row: HTMLElement | undefined): string => getComputedStyle(row as HTMLElement).cursor;

      it('should apply the clickable styles and state layer to a selectable row', async () => {
        const harness = await createFixture({ allowRowClick: true, rowSelection: 'single' });
        const row = harness.getBodyRowByIndex(0);

        expect(row?.classList.contains('clickable')).toBe(true);
        expect(getCursor(row)).toBe('pointer');
        expect(getStateLayerContent(row)).toBe('""');
      });

      it('should apply the clickable styles to an expandable row', async () => {
        const harness = await createFixture({ allowRowClick: true, getRowHasDetail: () => true });

        expect(harness.getBodyRowByIndex(0)?.classList.contains('clickable')).toBe(true);
        expect(getCursor(harness.getBodyRowByIndex(0))).toBe('pointer');
      });

      it('should apply the clickable styles to a row with a default action', async () => {
        const columns: ColumnDef<TestData>[] = [
          { id: 'id', header: 'ID', accessor: 'id' },
          { id: 'name', header: 'Name', accessor: 'name', cell: () => html`<a href="#" forge-default-action>Open</a>` }
        ];
        const harness = await createFixture({ columns, allowRowClick: true });
        const row = harness.getBodyRowByIndex(0);

        expect(row?.classList.contains('has-default-action')).toBe(true);
        expect(getCursor(row)).toBe('pointer');
        expect(getStateLayerContent(row)).toBe('""');
      });

      it('should not apply the clickable styles when the row has nothing to click', async () => {
        const harness = await createFixture({ allowRowClick: true });
        const row = harness.getBodyRowByIndex(0);

        expect(row?.classList.contains('clickable')).toBe(false);
        expect(row?.classList.contains('has-default-action')).toBe(false);
        expect(getCursor(row)).not.toBe('pointer');
        expect(getStateLayerContent(row)).not.toBe('""');
      });

      it('should not apply the clickable styles when allowRowClick is false', async () => {
        const harness = await createFixture({ allowRowClick: false, rowSelection: 'single' });
        const row = harness.getBodyRowByIndex(0);

        expect(row?.classList.contains('clickable')).toBe(false);
        expect(getCursor(row)).not.toBe('pointer');
      });
    });
  });

  describe('Expandable Rows', () => {
    it('should render the sub rows of an expanded row when getSubRows is set', async () => {
      const children: TestData[] = [{ id: 10, name: 'Child of Alice', age: 5, email: 'child@example.com' }];
      const columns: ColumnDef<TestData>[] = [{ id: 'name', header: 'Name', accessor: 'name' }];
      const harness = await createFixture({ columns, getSubRows: (row: TestData) => (row.id === 1 ? children : undefined) });

      expect(harness.bodyRows).toHaveLength(TEST_DATA.length);
      expect(harness.getBodyRowByIndex(0)?.querySelector('td[id="EXPANDER_COLUMN_ID"] forge-icon-button')).not.toBeNull();
      expect(harness.getBodyRowByIndex(1)?.querySelector('td[id="EXPANDER_COLUMN_ID"] forge-icon-button')).toBeNull();
      expect(harness.getBodyRowByIndex(2)?.querySelector('td[id="EXPANDER_COLUMN_ID"] forge-icon-button')).toBeNull();

      const iconButton = harness.getBodyRowByIndex(0)?.querySelector('td[id="EXPANDER_COLUMN_ID"] forge-icon-button') as HTMLElement;
      iconButton.click();
      await harness.element.updateComplete;

      expect(harness.bodyRows.some(row => row.textContent?.includes('Child of Alice'))).toBe(true);
    });

    it('should not render the built-in expander for a row without sub rows when getSubRows is set', async () => {
      const children: TestData[] = [{ id: 10, name: 'Child of Alice', age: 5, email: 'child@example.com' }];
      const harness = await createFixture({ getSubRows: (row: TestData) => (row.id === 1 ? children : undefined) });

      const expanderButtons = harness.shadowRoot.querySelectorAll('tbody forge-icon-button');

      expect(expanderButtons).toHaveLength(1);
    });

    it('should render the expander for every row when getRowHasDetail returns true for every row', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'name', header: 'Name', accessor: 'name' }];
      const harness = await createFixture({ columns, getRowHasDetail: () => true });

      expect(harness.shadowRoot.querySelectorAll('tbody forge-icon-button')).toHaveLength(TEST_DATA.length);
    });

    it('should not render the expanded content row for an expanded row with sub rows when getSubRows is set', async () => {
      const children: TestData[] = [{ id: 10, name: 'Child of Alice', age: 5, email: 'child@example.com' }];
      const harness = await createFixture({ getSubRows: (row: TestData) => (row.id === 1 ? children : undefined) });

      (harness.getBodyRowByIndex(0)?.querySelector('forge-icon-button') as HTMLElement).click();
      await harness.element.updateComplete;

      expect(harness.bodyRows).toHaveLength(TEST_DATA.length + children.length);
      expect(harness.shadowRoot.querySelectorAll('.expanded-content')).toHaveLength(0);
    });

    it('should render the sub rows when getSubRows is set after the rows have loaded', async () => {
      const children: TestData[] = [{ id: 10, name: 'Child of Alice', age: 5, email: 'child@example.com' }];
      const columns: ColumnDef<TestData>[] = [{ id: 'name', header: 'Name', accessor: 'name' }];
      const harness = await createFixture({ columns });

      expect(harness.shadowRoot.querySelectorAll('tbody forge-icon-button')).toHaveLength(0);

      harness.element.getSubRows = (row: TestData) => (row.id === 1 ? children : undefined);
      await settle(harness.element);

      const iconButton = harness.getBodyRowByIndex(0)?.querySelector('td[id="EXPANDER_COLUMN_ID"] forge-icon-button') as HTMLElement;
      iconButton.click();
      await harness.element.updateComplete;

      expect(harness.bodyRows.some(row => row.textContent?.includes('Child of Alice'))).toBe(true);
    });

    it('should show expanded content slot', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'name', header: 'Name', accessor: 'name' }];
      const harness = await createFixture({ columns, getRowHasDetail: () => true });

      const firstRow = harness.getBodyRowByIndex(0);
      const expanderCell = firstRow?.querySelector('td[id="EXPANDER_COLUMN_ID"]');
      const iconButton = expanderCell?.querySelector('forge-icon-button') as HTMLElement;

      iconButton.click();
      await harness.element.updateComplete;

      const expandedContent = harness.shadowRoot.querySelector('.expanded-content');
      expect(expandedContent).not.toBeNull();

      const slot = expandedContent?.querySelector('slot');
      expect(slot).not.toBeNull();
      expect(slot?.getAttribute('name')).toMatch(/^expanded:row-/);
    });

    it('should render expanded row with full colspan', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'name', header: 'Name', accessor: 'name' },
        { id: 'age', header: 'Age', accessor: 'age' }
      ];
      const harness = await createFixture({ columns, getRowHasDetail: () => true });

      const firstRow = harness.getBodyRowByIndex(0);
      const expanderCell = firstRow?.querySelector('td[id="EXPANDER_COLUMN_ID"]');
      const iconButton = expanderCell?.querySelector('forge-icon-button') as HTMLElement;

      iconButton.click();
      await harness.element.updateComplete;

      const expandedRow = harness.shadowRoot.querySelector('tr:has(.expanded-content)');
      const expandedCell = expandedRow?.querySelector('td');

      expect(expandedCell?.getAttribute('colspan')).toBe('3');
    });
  });

  describe('Row details', () => {
    const children: TestData[] = [{ id: 10, name: 'Child of Alice', age: 5, email: 'child@example.com' }];
    const columns: ColumnDef<TestData>[] = [
      { id: 'name', header: 'Name', accessor: 'name' },
      { id: 'age', header: 'Age', accessor: 'age' }
    ];
    const getRowHasDetail = (row: TestData): boolean => row.id === 1;
    const getRowDetail = (row: TestData): HTMLElement => {
      const el = document.createElement('div');
      el.className = 'test-detail';
      el.textContent = `Detail for ${row.name}`;
      return el;
    };
    const expandFirstRow = async (harness: DataTableHarness): Promise<void> => {
      (harness.getBodyRowByIndex(0)?.querySelector('td[id="EXPANDER_COLUMN_ID"] forge-icon-button') as HTMLElement).click();
      await harness.element.updateComplete;
    };

    it('should only render the expander for rows that have a detail when getRowHasDetail is set', async () => {
      const harness = await createFixture({ columns, getRowHasDetail, getRowDetail });

      expect(harness.shadowRoot.querySelectorAll('tbody forge-icon-button')).toHaveLength(1);
      expect(harness.getBodyRowByIndex(0)?.querySelector('td[id="EXPANDER_COLUMN_ID"] forge-icon-button')).not.toBeNull();
    });

    it('should render the detail in a single full span row when a row with a detail is expanded', async () => {
      const harness = await createFixture({ columns, getRowHasDetail, getRowDetail });

      await expandFirstRow(harness);

      const details = harness.shadowRoot.querySelectorAll('.expanded-content');
      expect(details).toHaveLength(1);
      expect(details[0].querySelector('.test-detail')?.textContent).toBe('Detail for Alice');
      expect(details[0].closest('td')?.getAttribute('colspan')).toBe('3');
      expect(details[0].closest('tr')?.previousElementSibling).toBe(harness.getBodyRowByIndex(0));
    });

    it('should remove the detail row when the row is collapsed', async () => {
      const harness = await createFixture({ columns, getRowHasDetail, getRowDetail });

      await expandFirstRow(harness);
      await expandFirstRow(harness);

      expect(harness.shadowRoot.querySelectorAll('.expanded-content')).toHaveLength(0);
    });

    it('should not call getRowDetail again when the table re-renders while the row stays expanded', async () => {
      const detail = vi.fn(getRowDetail);
      const harness = await createFixture({ columns, getRowHasDetail, getRowDetail: detail });

      await expandFirstRow(harness);
      const calls = detail.mock.calls.length;
      harness.element.striped = true;
      await harness.element.updateComplete;

      expect(detail.mock.calls.length).toBe(calls);
      expect(harness.shadowRoot.querySelectorAll('.test-detail')).toHaveLength(1);
    });

    it('should expand rows that have sub rows but no detail when both getSubRows and getRowHasDetail are set', async () => {
      const harness = await createFixture({
        columns,
        getRowHasDetail: (row: TestData) => row.id === 1,
        getRowDetail,
        getSubRows: (row: TestData) => (row.id === 2 ? children : undefined)
      });

      expect(harness.getBodyRowByIndex(0)?.querySelector('td[id="EXPANDER_COLUMN_ID"] forge-icon-button')).not.toBeNull();
      expect(harness.getBodyRowByIndex(1)?.querySelector('td[id="EXPANDER_COLUMN_ID"] forge-icon-button')).not.toBeNull();
      expect(harness.getBodyRowByIndex(2)?.querySelector('td[id="EXPANDER_COLUMN_ID"] forge-icon-button')).toBeNull();

      (harness.getBodyRowByIndex(1)?.querySelector('td[id="EXPANDER_COLUMN_ID"] forge-icon-button') as HTMLElement).click();
      await harness.element.updateComplete;

      expect(harness.shadowRoot.querySelectorAll('.expanded-content')).toHaveLength(0);
      expect(harness.bodyRows.some(row => row.textContent?.includes('Child of Alice'))).toBe(true);
    });

    it('should render the sub rows after the detail row when a row has both', async () => {
      const harness = await createFixture({
        columns,
        getRowHasDetail,
        getRowDetail,
        getSubRows: (row: TestData) => (row.id === 1 ? children : undefined)
      });

      await expandFirstRow(harness);

      const rows = [...harness.shadowRoot.querySelectorAll('tbody tr')];
      expect(rows[0].textContent).toContain('Alice');
      expect(rows[1].querySelector('.test-detail')).not.toBeNull();
      expect(rows[2].textContent).toContain('Child of Alice');
    });

    it('should not render a detail row for an expanded row without a detail when getRowHasDetail is set', async () => {
      const harness = await createFixture({
        columns,
        getRowHasDetail: (row: TestData) => row.id !== 1,
        getRowDetail,
        getSubRows: (row: TestData) => (row.id === 1 ? children : undefined)
      });

      await expandFirstRow(harness);

      expect(harness.shadowRoot.querySelectorAll('.expanded-content')).toHaveLength(0);
      expect(harness.bodyRows.some(row => row.textContent?.includes('Child of Alice'))).toBe(true);
    });

    it('should render the row slot for a row that has a detail when getRowDetail is not set', async () => {
      const harness = await createFixture({ columns, getRowHasDetail });

      expect(harness.shadowRoot.querySelectorAll('tbody forge-icon-button')).toHaveLength(1);

      await expandFirstRow(harness);

      const slot = harness.shadowRoot.querySelector('.expanded-content slot');
      expect(slot?.getAttribute('name')).toMatch(/^expanded:row-/);
    });

    it('should not render the row slot for a row without a detail when getRowHasDetail is set', async () => {
      const harness = await createFixture({
        columns,
        getRowHasDetail: (row: TestData) => row.id !== 1,
        getSubRows: (row: TestData) => (row.id === 1 ? children : undefined)
      });

      await expandFirstRow(harness);

      expect(harness.shadowRoot.querySelectorAll('.expanded-content')).toHaveLength(0);
    });

    const appendSlotted = async (harness: DataTableHarness, rowId: string): Promise<HTMLElement> => {
      const content = document.createElement('div');
      content.slot = `expanded:row-${rowId}`;
      content.textContent = `Slotted detail ${rowId}`;
      harness.element.append(content);
      await settle(harness.element);
      return content;
    };
    const getExpander = (harness: DataTableHarness, index: number): HTMLElement | null | undefined =>
      harness.getBodyRowByIndex(index)?.querySelector('td[id="EXPANDER_COLUMN_ID"] forge-icon-button');

    it('should expand a row with slotted content when getRowHasDetail does not return true for it', async () => {
      const harness = await createFixture({ columns, getRowHasDetail, getRowDetail });

      expect(getExpander(harness, 1)).toBeNull();

      await appendSlotted(harness, '1');

      expect(getExpander(harness, 1)).not.toBeNull();
      expect(getExpander(harness, 2)).toBeNull();
    });

    it('should render the slot of a row with slotted content when it is expanded', async () => {
      const harness = await createFixture({ columns, getRowHasDetail: () => false });
      await appendSlotted(harness, '0');

      await expandFirstRow(harness);

      expect(harness.shadowRoot.querySelector('.expanded-content slot')?.getAttribute('name')).toBe('expanded:row-0');
    });

    it('should stop expanding a row when its slotted content is removed', async () => {
      const harness = await createFixture({ columns, getRowHasDetail: () => false });
      const content = await appendSlotted(harness, '0');
      expect(getExpander(harness, 0)).not.toBeNull();

      content.remove();
      await settle(harness.element);

      expect(getExpander(harness, 0)).toBeNull();
    });

    it('should prefer getRowDetail over slotted content for a row that has a detail', async () => {
      const harness = await createFixture({ columns, getRowHasDetail, getRowDetail });
      await appendSlotted(harness, '0');

      await expandFirstRow(harness);

      expect(harness.shadowRoot.querySelector('.expanded-content .test-detail')).not.toBeNull();
      expect(harness.shadowRoot.querySelector('.expanded-content slot')).toBeNull();
    });
  });

  describe('Expander column', () => {
    const columns: ColumnDef<TestData>[] = [
      { id: 'name', header: 'Name', accessor: 'name' },
      { id: 'age', header: 'Age', accessor: 'age' }
    ];

    it('should render an expander column at the start when rows can expand', async () => {
      const harness = await createFixture({ columns, getRowHasDetail: () => true });

      const firstRow = harness.getBodyRowByIndex(0);
      const cells = firstRow?.querySelectorAll('td');

      expect(cells).toHaveLength(3);
      expect(cells?.[0].querySelector('forge-icon-button')).not.toBeNull();
      expect(cells?.[1].textContent).toContain('Alice');
    });

    it('should not render an expander column when no rows can expand', async () => {
      const harness = await createFixture({ columns });

      expect(harness.getBodyRowByIndex(0)?.querySelector('forge-icon-button')).toBeNull();
      expect(harness.getBodyRowByIndex(0)?.querySelectorAll('td')).toHaveLength(2);
    });

    it('should render the expander column when alwaysShowExpanderColumn is set and no rows can expand', async () => {
      const harness = await createFixture({ columns, alwaysShowExpanderColumn: true });

      expect(harness.shadowRoot.querySelectorAll('thead th')).toHaveLength(3);
      expect(harness.getBodyRowByIndex(0)?.querySelectorAll('td')).toHaveLength(3);
      expect(harness.shadowRoot.querySelectorAll('tbody forge-icon-button')).toHaveLength(0);
    });

    it('should remove the expander column when alwaysShowExpanderColumn is unset and no rows can expand', async () => {
      const harness = await createFixture({ columns, alwaysShowExpanderColumn: true });

      harness.element.alwaysShowExpanderColumn = false;
      await settle(harness.element);

      expect(harness.getBodyRowByIndex(0)?.querySelectorAll('td')).toHaveLength(2);
    });

    it('should render the expander column once a loaded row can expand', async () => {
      const harness = await createFixture({ columns });
      expect(harness.getBodyRowByIndex(0)?.querySelectorAll('td')).toHaveLength(2);

      harness.element.getRowHasDetail = (row: TestData) => row.id === 1;
      await settle(harness.element);

      expect(harness.getBodyRowByIndex(0)?.querySelectorAll('td')).toHaveLength(3);
    });

    it('should not expand a row whose getSubRows returns an empty array', async () => {
      const harness = await createFixture({ columns, getSubRows: () => [] });

      expect(harness.getBodyRowByIndex(0)?.querySelectorAll('td')).toHaveLength(2);
    });

    it('should expand and collapse a row when the expander button is clicked', async () => {
      const harness = await createFixture({ columns, getRowHasDetail: () => true });
      const getButton = (): HTMLElement | null | undefined => harness.getBodyRowByIndex(0)?.querySelector<HTMLElement>('forge-icon-button');

      getButton()?.click();
      await harness.element.updateComplete;

      expect(harness.shadowRoot.querySelectorAll('.expanded-content')).toHaveLength(1);
      expect(getButton()?.getAttribute('aria-expanded')).toBe('true');

      getButton()?.click();
      await harness.element.updateComplete;

      expect(harness.shadowRoot.querySelectorAll('.expanded-content')).toHaveLength(0);
      expect(getButton()?.getAttribute('aria-expanded')).toBe('false');
    });

    it('should not dispatch a row click when the expander button is clicked', async () => {
      const harness = await createFixture({ columns, getRowHasDetail: () => true, allowRowClick: true });
      const handler = vi.fn();
      harness.element.addEventListener('forge-data-table-row-click', handler);

      harness.getBodyRowByIndex(0)?.querySelector<HTMLElement>('forge-icon-button')?.click();
      await harness.element.updateComplete;

      expect(handler).not.toHaveBeenCalled();
    });

    it('should render an expander header cell with no column menu', async () => {
      const harness = await createFixture({ columns, getRowHasDetail: () => true });

      const headerCells = harness.shadowRoot.querySelectorAll('thead th');

      expect(headerCells).toHaveLength(3);
      expect(headerCells[0].querySelector('forge-data-table-column-menu')).toBeNull();
    });

    it('should place the expander column after the row selection column', async () => {
      const harness = await createFixture({ columns, getRowHasDetail: () => true, rowSelection: 'multiple' });

      const cells = harness.getBodyRowByIndex(0)?.querySelectorAll('td');

      expect(cells).toHaveLength(4);
      expect(cells?.[0].querySelector('forge-checkbox')).not.toBeNull();
      expect(cells?.[1].querySelector('forge-icon-button')).not.toBeNull();
    });

    it('should expand and collapse a row when it is double clicked', async () => {
      const harness = await createFixture({ columns, getRowHasDetail: () => true });

      await userEvent.dblClick(harness.getBodyCellByRowAndColumn(0, 1)!);
      await harness.element.updateComplete;

      expect(harness.shadowRoot.querySelectorAll('.expanded-content')).toHaveLength(1);

      await userEvent.dblClick(harness.getBodyCellByRowAndColumn(0, 1)!);
      await harness.element.updateComplete;

      expect(harness.shadowRoot.querySelectorAll('.expanded-content')).toHaveLength(0);
    });

    it('should not expand a row when it is double clicked and rows are not expandable', async () => {
      const harness = await createFixture({ columns });

      await userEvent.dblClick(harness.getBodyCellByRowAndColumn(0, 0)!);
      await harness.element.updateComplete;

      expect(harness.shadowRoot.querySelectorAll('.expanded-content')).toHaveLength(0);
    });

    it('should not toggle a row twice when its expander button is double clicked', async () => {
      const harness = await createFixture({ columns, getRowHasDetail: () => true });

      await userEvent.dblClick(harness.getBodyRowByIndex(0)!.querySelector('forge-icon-button')!);
      await harness.element.updateComplete;

      expect(harness.shadowRoot.querySelectorAll('.expanded-content')).toHaveLength(0);
    });

    it('should expand and collapse a group row when it is double clicked', async () => {
      const harness = await createFixture({ columns, grouping: ['name'] });
      const rowCount = (): number => harness.shadowRoot.querySelectorAll('tbody tr').length;
      const collapsedCount = rowCount();

      await userEvent.dblClick(harness.getBodyCellByRowAndColumn(0, 1)!);
      await harness.element.updateComplete;

      expect(rowCount()).toBe(collapsedCount + 1);

      await userEvent.dblClick(harness.getBodyCellByRowAndColumn(0, 1)!);
      await harness.element.updateComplete;

      expect(rowCount()).toBe(collapsedCount);
    });

    it('should not toggle a group row twice when its toggle button is double clicked', async () => {
      const harness = await createFixture({ columns, grouping: ['name'] });
      const collapsedCount = harness.shadowRoot.querySelectorAll('tbody tr').length;

      await userEvent.dblClick(harness.getBodyRowByIndex(0)!.querySelector('forge-icon-button')!);
      await harness.element.updateComplete;

      expect(harness.shadowRoot.querySelectorAll('tbody tr').length).toBe(collapsedCount);
    });

    it('should set open on the group toggle open icon when the group is expanded', async () => {
      const harness = await createFixture({ columns, grouping: ['name'] });
      const getOpenIcon = (): HTMLElement & { open: boolean } =>
        harness.getBodyRowByIndex(0)!.querySelector('forge-icon-button forge-open-icon') as HTMLElement & { open: boolean; updateComplete: Promise<boolean> };

      expect(getOpenIcon().open).toBe(false);

      harness.getBodyRowByIndex(0)!.querySelector<HTMLElement>('forge-icon-button')!.click();
      await harness.element.updateComplete;

      expect(getOpenIcon().open).toBe(true);
    });

    it('should set open on the expander open icon when the row is expanded', async () => {
      const harness = await createFixture({ columns, getRowHasDetail: () => true });
      const getOpenIcon = (): HTMLElement & { open: boolean } =>
        harness.getBodyRowByIndex(0)!.querySelector('forge-icon-button forge-open-icon') as HTMLElement & { open: boolean; updateComplete: Promise<boolean> };

      expect(getOpenIcon().open).toBe(false);

      harness.getBodyRowByIndex(0)!.querySelector<HTMLElement>('forge-icon-button')!.click();
      await harness.element.updateComplete;

      expect(getOpenIcon().open).toBe(true);
    });

    it('should leave the expander cell of a group row empty', async () => {
      const harness = await createFixture({ columns, getRowHasDetail: () => true, grouping: ['name'] });

      const groupRow = harness.getBodyRowByIndex(0);

      expect(groupRow?.classList.contains('group-row')).toBe(true);
      expect(groupRow?.querySelector('td')?.querySelector('forge-icon-button')).toBeNull();
      expect(groupRow?.querySelectorAll('forge-icon-button')).toHaveLength(1);
    });
  });

  describe('Row Grouping', () => {
    const GROUP_DATA: TestData[] = [
      { id: 1, name: 'Alice', age: 30, email: 'red' },
      { id: 2, name: 'Bob', age: 20, email: 'red' },
      { id: 3, name: 'Charlie', age: 40, email: 'blue' },
      { id: 4, name: 'Dana', age: 10, email: 'blue' },
      { id: 5, name: 'Eve', age: 50, email: 'green' }
    ];

    const GROUP_COLUMNS: ColumnDef<TestData>[] = [
      { id: 'name', header: 'Name', accessor: 'name' },
      { id: 'age', header: 'Age', accessor: 'age', aggregate: 'sum' },
      { id: 'email', header: 'Team', accessor: 'email', groupable: true }
    ];

    const TEAM_CELL = 0;
    const NAME_CELL = 1;
    const AGE_CELL = 2;

    const createGroupedFixture = (options: Record<string, unknown> = {}): Promise<DataTableHarness> =>
      createFixture({ data: GROUP_DATA, columns: GROUP_COLUMNS, grouping: ['email'], ...options });

    const getCellText = (harness: DataTableHarness, rowIndex: number, cellIndex: number): string | undefined =>
      harness.getBodyCellByRowAndColumn(rowIndex, cellIndex)?.textContent?.replace(/\s+/g, ' ').trim();

    const toggleGroup = async (harness: DataTableHarness, rowIndex: number): Promise<void> => {
      (harness.getBodyRowByIndex(rowIndex)?.querySelector('forge-icon-button') as HTMLElement).click();
      await settle(harness.element);
    };

    it('should render a collapsed group row for each grouped value', async () => {
      const harness = await createGroupedFixture();

      expect(harness.bodyRows).toHaveLength(3);
      expect(harness.shadowRoot.querySelectorAll('tbody tr.group-row')).toHaveLength(3);
      expect(getCellText(harness, 0, 0)).toBe('red (2)');
      expect(getCellText(harness, 1, 0)).toBe('blue (2)');
      expect(getCellText(harness, 2, 0)).toBe('green (1)');
    });

    it('should not group the rows when grouping is empty', async () => {
      const harness = await createGroupedFixture({ grouping: [] });

      expect(harness.bodyRows).toHaveLength(GROUP_DATA.length);
      expect(harness.shadowRoot.querySelector('tr.group-row')).toBeNull();
    });

    it('should show the rows of a group when its toggle is clicked', async () => {
      const harness = await createGroupedFixture();

      await toggleGroup(harness, 0);

      expect(harness.bodyRows).toHaveLength(5);
      expect(getCellText(harness, 1, NAME_CELL)).toBe('Alice');
      expect(getCellText(harness, 2, NAME_CELL)).toBe('Bob');
      expect(harness.getBodyRowByIndex(1)?.classList.contains('group-row')).toBe(false);
    });

    it('should hide the rows of a group when its toggle is clicked again', async () => {
      const harness = await createGroupedFixture();

      await toggleGroup(harness, 0);
      await toggleGroup(harness, 0);

      expect(harness.bodyRows).toHaveLength(3);
    });

    it('should expose the expanded state of a group on its toggle', async () => {
      const harness = await createGroupedFixture();
      const getToggle = (): Element | null | undefined => harness.getBodyRowByIndex(0)?.querySelector('forge-icon-button');

      expect(getToggle()?.getAttribute('aria-expanded')).toBe('false');
      expect(getToggle()?.getAttribute('aria-label')).toBe('Expand red');

      await toggleGroup(harness, 0);

      expect(getToggle()?.getAttribute('aria-expanded')).toBe('true');
      expect(getToggle()?.getAttribute('aria-label')).toBe('Collapse red');
    });

    it('should name a group row after its column and value', async () => {
      const harness = await createGroupedFixture();

      expect(harness.getBodyRowByIndex(0)?.getAttribute('aria-label')).toBe('Team: red');
    });

    it('should move the grouped column to the start of the table', async () => {
      const harness = await createGroupedFixture();

      expect(harness.headerCells.map(cell => cell.textContent?.trim())).toEqual(['Team', 'Name', 'Age']);
    });

    it('should move the grouped column after the selection column when rows are selectable', async () => {
      const harness = await createGroupedFixture({ rowSelection: 'multiple' });

      expect(harness.headerCells.map(cell => cell.textContent?.trim()).slice(1)).toEqual(['Team', 'Name', 'Age']);
      expect(harness.headerCells[0].classList.contains('select-column')).toBe(true);
    });

    it('should keep the grouped column first when columns are reorderable', async () => {
      const harness = await createGroupedFixture({ reorderable: true, rowSelection: 'multiple' });

      expect(harness.headerCells.map(cell => cell.textContent?.trim()).slice(1)).toEqual(['Team', 'Name', 'Age']);
    });

    it('should place several grouped columns in grouping order after the selection column', async () => {
      const harness = await createGroupedFixture({ grouping: ['email', 'name'], rowSelection: 'multiple' });

      expect(harness.headerCells.map(cell => cell.textContent?.trim()).slice(1)).toEqual(['Team', 'Name', 'Age']);
    });

    it('should restore the column order when grouping is removed', async () => {
      const harness = await createGroupedFixture();

      harness.element.grouping = [];
      await settle(harness.element);

      expect(harness.headerCells.map(cell => cell.textContent?.trim())).toEqual(['Name', 'Age', 'Team']);
    });

    it('should render a cell for every column in a group row', async () => {
      const harness = await createGroupedFixture();

      expect(harness.getBodyRowByIndex(0)?.querySelectorAll('td')).toHaveLength(GROUP_COLUMNS.length);
    });

    it('should show the aggregate of a group in the columns that set aggregate', async () => {
      const harness = await createGroupedFixture();

      expect(getCellText(harness, 0, AGE_CELL)).toBe('50');
      expect(getCellText(harness, 1, AGE_CELL)).toBe('50');
      expect(getCellText(harness, 2, AGE_CELL)).toBe('50');
    });

    it('should leave the cells of columns without an aggregate empty in a group row', async () => {
      const harness = await createGroupedFixture();

      expect(getCellText(harness, 0, NAME_CELL)).toBe('');
    });

    it('should format the aggregate of a group with the format of the column', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'name', header: 'Name', accessor: 'name' },
        { id: 'age', header: 'Age', accessor: 'age', aggregate: 'sum', format: new CurrencyFormatter() },
        { id: 'email', header: 'Team', accessor: 'email' }
      ];
      const harness = await createGroupedFixture({ columns });

      expect(getCellText(harness, 0, AGE_CELL)).toBe(new CurrencyFormatter().format(50));
    });

    it('should show the aggregatedCell of a column in a group row instead of the aggregate', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'name', header: 'Name', accessor: 'name' },
        { id: 'age', header: 'Age', accessor: 'age', aggregate: 'sum', aggregatedCell: ({ getValue }) => `Total ${getValue()}` },
        { id: 'email', header: 'Team', accessor: 'email' }
      ];
      const harness = await createGroupedFixture({ columns });

      expect(getCellText(harness, 0, AGE_CELL)).toBe('Total 50');
    });

    it('should show a string aggregatedCell in a group row', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'name', header: 'Name', accessor: 'name' },
        { id: 'age', header: 'Age', accessor: 'age', aggregate: 'sum', aggregatedCell: 'Sum' },
        { id: 'email', header: 'Team', accessor: 'email' }
      ];
      const harness = await createGroupedFixture({ columns });

      expect(getCellText(harness, 0, AGE_CELL)).toBe('Sum');
    });

    it('should format the aggregate of a group with a Formatter aggregatedCell', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'name', header: 'Name', accessor: 'name' },
        { id: 'age', header: 'Age', accessor: 'age', aggregate: 'sum', format: new NumberFormatter(), aggregatedCell: new CurrencyFormatter() },
        { id: 'email', header: 'Team', accessor: 'email' }
      ];
      const harness = await createGroupedFixture({ columns });

      expect(getCellText(harness, 0, AGE_CELL)).toBe(new CurrencyFormatter().format(50));
    });

    it('should not use the aggregatedCell in the rows of a group', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'name', header: 'Name', accessor: 'name' },
        { id: 'age', header: 'Age', accessor: 'age', aggregate: 'sum', aggregatedCell: 'Sum' },
        { id: 'email', header: 'Team', accessor: 'email' }
      ];
      const harness = await createGroupedFixture({ columns });

      await toggleGroup(harness, 0);

      expect(getCellText(harness, 1, AGE_CELL)).toBe('30');
    });

    it('should show an aggregatedCell function in a group row without an aggregate', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'name', header: 'Name', accessor: 'name', aggregatedCell: ({ row }) => `${row.subRows.length} people` },
        { id: 'email', header: 'Team', accessor: 'email' }
      ];
      const harness = await createGroupedFixture({ columns });

      expect(getCellText(harness, 0, NAME_CELL)).toBe('2 people');
    });

    it('should use a custom aggregation function for a group', async () => {
      const longestName = constructAggregationFn<any, TestData>({
        aggregate: ({ rows, getValue }) => Math.max(...rows.map(row => String(getValue(row)).length))
      });
      const columns: ColumnDef<TestData>[] = [
        { id: 'name', header: 'Name', accessor: 'name', aggregate: longestName },
        { id: 'email', header: 'Team', accessor: 'email' }
      ];
      const harness = await createGroupedFixture({ columns });

      expect(getCellText(harness, 0, NAME_CELL)).toBe('5');
      expect(getCellText(harness, 1, NAME_CELL)).toBe('7');
    });

    it('should show the group in the first visible column when the grouped column is hidden', async () => {
      const harness = await createGroupedFixture({ columnVisibility: { email: false } });

      expect(getCellText(harness, 0, 0)).toBe('red (2)');
    });

    it('should start align the group cell regardless of the column alignment', async () => {
      const columns = GROUP_COLUMNS.map(column => (column.id === 'email' ? { ...column, align: 'end' as const } : column));
      const harness = await createGroupedFixture({ columns });

      expect(harness.getBodyCellByRowAndColumn(0, TEAM_CELL)?.hasAttribute('data-align')).toBe(false);
    });

    it('should leave the grouped column empty in the rows of a group', async () => {
      const harness = await createGroupedFixture();

      await toggleGroup(harness, 0);

      expect(getCellText(harness, 1, TEAM_CELL)).toBe('');
      expect(getCellText(harness, 2, TEAM_CELL)).toBe('');
      expect(getCellText(harness, 1, NAME_CELL)).toBe('Alice');
    });

    it('should show the grouped value again when grouping is removed', async () => {
      const harness = await createGroupedFixture();

      harness.element.grouping = [];
      await settle(harness.element);

      expect(getCellText(harness, 0, 2)).toBe('red');
    });

    it('should group by several columns in order', async () => {
      const harness = await createGroupedFixture({ grouping: ['email', 'name'] });

      expect(harness.bodyRows).toHaveLength(3);

      await toggleGroup(harness, 0);

      expect(harness.bodyRows).toHaveLength(5);
      expect(getCellText(harness, 1, NAME_CELL)).toBe('Alice (1)');
      expect(getCellText(harness, 1, AGE_CELL)).toBe('30');
      expect(getCellText(harness, 1, TEAM_CELL)).toBe('');
      expect(getCellText(harness, 2, NAME_CELL)).toBe('Bob (1)');
    });

    it('should show an empty label for rows without a value in the grouped column', async () => {
      const data = [...GROUP_DATA, { id: 6, name: 'Frank', age: 5, email: '' }];
      const harness = await createGroupedFixture({ data });

      expect(getCellText(harness, 3, 0)).toBe('(Empty) (1)');
    });

    it('should group the rows when grouping is set after the first render', async () => {
      const harness = await createGroupedFixture({ grouping: [] });

      harness.element.grouping = ['email'];
      await settle(harness.element);

      expect(harness.bodyRows).toHaveLength(3);
    });

    describe('single group column', () => {
      const headerTexts = (harness: DataTableHarness): (string | undefined)[] => harness.headerCells.map(cell => cell.textContent?.trim());

      it('should show a single Groups column instead of the grouped column', async () => {
        const harness = await createGroupedFixture({ singleGroupColumn: true });

        expect(headerTexts(harness)).toEqual(['Groups', 'Name', 'Age']);
      });

      it('should keep the grouped columns in place when the option is off', async () => {
        const harness = await createGroupedFixture();

        expect(headerTexts(harness)).toEqual(['Team', 'Name', 'Age']);
      });

      it('should not show the Groups column while nothing is grouped', async () => {
        const harness = await createGroupedFixture({ singleGroupColumn: true, grouping: [] });

        expect(headerTexts(harness)).toEqual(['Name', 'Age', 'Team']);
      });

      it('should show and remove the Groups column when grouping changes', async () => {
        const harness = await createGroupedFixture({ singleGroupColumn: true, grouping: [] });

        harness.element.grouping = ['email'];
        await settle(harness.element);
        expect(headerTexts(harness)).toEqual(['Groups', 'Name', 'Age']);

        harness.element.grouping = [];
        await settle(harness.element);
        expect(headerTexts(harness)).toEqual(['Name', 'Age', 'Team']);
      });

      it('should show the group label and count in the Groups column', async () => {
        const harness = await createGroupedFixture({ singleGroupColumn: true });

        expect(harness.bodyRows).toHaveLength(3);
        expect(getCellText(harness, 0, 0)).toBe('red (2)');
        expect(getCellText(harness, 1, 0)).toBe('blue (2)');
      });

      it('should leave the Groups cell empty in data rows', async () => {
        const harness = await createGroupedFixture({ singleGroupColumn: true });

        await toggleGroup(harness, 0);

        expect(getCellText(harness, 1, 0)).toBe('');
        expect(getCellText(harness, 1, 1)).toBe('Alice');
      });

      it('should keep the Groups column after the selection column', async () => {
        const harness = await createGroupedFixture({ singleGroupColumn: true, rowSelection: 'multiple' });

        expect(headerTexts(harness).slice(1)).toEqual(['Groups', 'Name', 'Age']);
      });

      it('should show nested groups in the Groups column indented by depth', async () => {
        const harness = await createGroupedFixture({ singleGroupColumn: true, grouping: ['email', 'name'] });

        await toggleGroup(harness, 0);

        const [outer, inner] = [0, 1].map(index => harness.getBodyCellByRowAndColumn(index, 0)?.querySelector<HTMLElement>('.group-cell'));
        expect(getCellText(harness, 1, 0)).toBe('Alice (1)');
        expect(outer?.style.paddingInlineStart).toBe('');
        expect(inner?.style.paddingInlineStart).not.toBe('');
      });

      it('should not offer a column menu on the Groups header', async () => {
        const harness = await createGroupedFixture({ singleGroupColumn: true });

        expect(harness.headerCells[0].querySelector('forge-data-table-column-menu')).toBeNull();
      });

      it('should still export the grouped column', async () => {
        const harness = await createGroupedFixture({ singleGroupColumn: true });
        const createObjectURL = vi.spyOn(URL, 'createObjectURL').mockImplementation(() => 'blob:test');
        const revokeObjectURL = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
        const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);

        try {
          harness.element.exportToCsv();
          const blob = createObjectURL.mock.calls[0][0] as Blob;
          const lines = (await blob.text()).replace(/^\uFEFF/, '').split('\r\n');

          expect(lines[0]).toBe('Team,Name,Age');
          expect(lines).toHaveLength(GROUP_DATA.length + 1);
        } finally {
          createObjectURL.mockRestore();
          revokeObjectURL.mockRestore();
          click.mockRestore();
        }
      });

      it('should report the option through config', async () => {
        const harness = await createGroupedFixture({ singleGroupColumn: true });

        expect(harness.element.config.singleGroupColumn).toBe(true);
      });
    });

    it('should sort the rows within each group', async () => {
      const harness = await createGroupedFixture({ sortable: true });

      await harness.clickHeaderCell(AGE_CELL);
      await harness.clickHeaderCell(AGE_CELL);
      await toggleGroup(harness, 0);

      expect(harness.getHeaderCellById('age')?.classList.contains('sort-asc')).toBe(true);
      expect([1, 2].map(index => getCellText(harness, index, NAME_CELL))).toEqual(['Bob', 'Alice']);
    });

    it('should not dispatch row click for a group row', async () => {
      const harness = await createGroupedFixture({ allowRowClick: true });
      const handler = vi.fn();
      harness.element.addEventListener('forge-data-table-row-click', handler);

      await harness.clickBodyCell(0, AGE_CELL);

      expect(handler).not.toHaveBeenCalled();
    });

    it('should not render expanded row content for a group row when rows are expandable', async () => {
      const harness = await createGroupedFixture({ getRowHasDetail: () => true });

      await toggleGroup(harness, 0);

      expect(harness.shadowRoot.querySelectorAll('.expanded-content')).toHaveLength(0);
    });

    it('should not make the cells of a group row selectable', async () => {
      const harness = await createGroupedFixture({ cellSelection: true });

      await toggleGroup(harness, 0);

      expect(harness.getBodyRowByIndex(0)?.querySelector('.cell-selectable')).toBeNull();
      expect(harness.getBodyRowByIndex(1)?.querySelector('.cell-selectable')).not.toBeNull();
    });

    it('should render a cell for every column in a group row when virtualized', async () => {
      const harness = await createGroupedFixture({ virtualized: true });

      const groupRows = harness.shadowRoot.querySelectorAll('tbody tr.group-row');

      expect(groupRows).toHaveLength(3);
      expect(groupRows[0].querySelectorAll('td')).toHaveLength(GROUP_COLUMNS.length);
    });

    it('should keep the footer aggregate over every row when rows are grouped', async () => {
      const harness = await createGroupedFixture();

      expect(harness.footerCells.map(cell => cell.textContent?.trim())).toContain('150');
    });

    describe('Row Selection', () => {
      interface CheckboxState {
        checked: boolean;
        indeterminate: boolean;
      }

      const createSelectableFixture = (options: Record<string, unknown> = {}): Promise<DataTableHarness> =>
        createGroupedFixture({ rowSelection: 'multiple', ...options });

      const getCheckbox = (harness: DataTableHarness, rowIndex: number): (HTMLElement & CheckboxState) | null =>
        harness.getBodyRowByIndex(rowIndex)?.querySelector('forge-checkbox') ?? null;

      const clickCheckbox = async (harness: DataTableHarness, rowIndex: number): Promise<void> => {
        getCheckbox(harness, rowIndex)?.click();
        await settle(harness.element);
      };

      const trackSelection = (harness: DataTableHarness): (() => string[]) => {
        let selection: Record<string, boolean> = {};
        harness.element.addEventListener('forge-data-table-row-select', evt => (selection = (evt as CustomEvent).detail));
        return () => Object.keys(selection).filter(id => selection[id]);
      };

      it('should keep the selection column in a group row with a checkbox', async () => {
        const harness = await createSelectableFixture();

        const cells = harness.getBodyRowByIndex(0)?.querySelectorAll('td');

        expect(cells).toHaveLength(GROUP_COLUMNS.length + 1);
        expect(cells?.[0].classList.contains('select-column')).toBe(true);
        expect(cells?.[0].querySelector('forge-checkbox')).not.toBeNull();
      });

      it('should show the group in the first column after the checkbox', async () => {
        const harness = await createSelectableFixture();

        expect(getCellText(harness, 0, 1)).toBe('red (2)');
        expect(getCellText(harness, 0, 3)).toBe('50');
      });

      it('should not render a checkbox in a group row when only one row can be selected', async () => {
        const harness = await createSelectableFixture({ rowSelection: 'single' });

        const cells = harness.getBodyRowByIndex(0)?.querySelectorAll('td');

        expect(cells).toHaveLength(GROUP_COLUMNS.length + 1);
        expect(cells?.[0].classList.contains('select-column')).toBe(true);
        expect(getCheckbox(harness, 0)).toBeNull();
      });

      it('should render the group checkbox unchecked when no rows in the group are selected', async () => {
        const harness = await createSelectableFixture();

        expect(getCheckbox(harness, 0)?.checked).toBe(false);
        expect(getCheckbox(harness, 0)?.indeterminate).toBe(false);
      });

      it('should select every row in the group when the group checkbox is checked', async () => {
        const harness = await createSelectableFixture();
        const getSelection = trackSelection(harness);

        await clickCheckbox(harness, 0);

        expect(getSelection()).toEqual(['0', '1']);
        expect(getCheckbox(harness, 0)?.checked).toBe(true);
        expect(getCheckbox(harness, 1)?.checked).toBe(false);
      });

      it('should dispatch a single row select event when the group checkbox is checked', async () => {
        const harness = await createSelectableFixture();
        const handler = vi.fn();
        harness.element.addEventListener('forge-data-table-row-select', handler);

        await clickCheckbox(harness, 0);

        expect(handler).toHaveBeenCalledTimes(1);
      });

      it('should select the rows of the group that are shown in the rows when the group is expanded', async () => {
        const harness = await createSelectableFixture();

        await clickCheckbox(harness, 0);
        await toggleGroup(harness, 0);

        expect(getCheckbox(harness, 1)?.checked).toBe(true);
        expect(getCheckbox(harness, 2)?.checked).toBe(true);
      });

      it('should deselect every row in the group when the group checkbox is unchecked', async () => {
        const harness = await createSelectableFixture();
        const getSelection = trackSelection(harness);

        await clickCheckbox(harness, 0);
        await clickCheckbox(harness, 0);

        expect(getSelection()).toEqual([]);
        expect(getCheckbox(harness, 0)?.checked).toBe(false);
      });

      it('should leave rows in other groups selected when the group checkbox is unchecked', async () => {
        const harness = await createSelectableFixture();
        const getSelection = trackSelection(harness);

        await clickCheckbox(harness, 1);
        await clickCheckbox(harness, 0);
        await clickCheckbox(harness, 0);

        expect(getSelection()).toEqual(['2', '3']);
      });

      it('should be indeterminate when only some rows in the group are selected', async () => {
        const harness = await createSelectableFixture();

        await toggleGroup(harness, 0);
        await harness.clickRowCheckbox(1);
        await settle(harness.element);

        expect(getCheckbox(harness, 0)?.checked).toBe(false);
        expect(getCheckbox(harness, 0)?.indeterminate).toBe(true);
      });

      it('should be checked when every row in the group is selected one by one', async () => {
        const harness = await createSelectableFixture();

        await toggleGroup(harness, 0);
        await harness.clickRowCheckbox(1);
        await harness.clickRowCheckbox(2);
        await settle(harness.element);

        expect(getCheckbox(harness, 0)?.checked).toBe(true);
        expect(getCheckbox(harness, 0)?.indeterminate).toBe(false);
      });

      it('should select every row in the group when an indeterminate group checkbox is checked', async () => {
        const harness = await createSelectableFixture();
        const getSelection = trackSelection(harness);

        await toggleGroup(harness, 0);
        await harness.clickRowCheckbox(1);
        await clickCheckbox(harness, 0);

        expect(getSelection()).toEqual(['0', '1']);
        expect(getCheckbox(harness, 0)?.checked).toBe(true);
        expect(getCheckbox(harness, 0)?.indeterminate).toBe(false);
      });

      it('should select the rows of nested groups when the outer group checkbox is checked', async () => {
        const harness = await createSelectableFixture({ grouping: ['email', 'name'] });
        const getSelection = trackSelection(harness);

        await clickCheckbox(harness, 0);
        await toggleGroup(harness, 0);

        expect(getSelection()).toEqual(['0', '1']);
        expect(getCheckbox(harness, 1)?.checked).toBe(true);
        expect(getCheckbox(harness, 2)?.checked).toBe(true);
      });

      it('should be indeterminate when only some rows in nested groups are selected', async () => {
        const harness = await createSelectableFixture({ grouping: ['email', 'name'] });

        await toggleGroup(harness, 0);
        await clickCheckbox(harness, 1);

        expect(getCheckbox(harness, 0)?.indeterminate).toBe(true);
        expect(getCheckbox(harness, 1)?.checked).toBe(true);
        expect(getCheckbox(harness, 2)?.checked).toBe(false);
      });

      it('should not add group rows to the row selection', async () => {
        const harness = await createSelectableFixture();
        const getSelection = trackSelection(harness);

        await clickCheckbox(harness, 0);

        expect(getSelection().some(id => id.includes('email:'))).toBe(false);
      });

      it('should reflect the header checkbox when every group is selected', async () => {
        const harness = await createSelectableFixture();

        await clickCheckbox(harness, 0);
        await clickCheckbox(harness, 1);
        await clickCheckbox(harness, 2);

        expect((harness.shadowRoot.querySelector('thead forge-checkbox') as HTMLElement & CheckboxState).checked).toBe(true);
      });
    });

    describe('Column Menu', () => {
      it('should group the rows and dispatch the grouping when the group action is chosen', async () => {
        const harness = await createGroupedFixture({ grouping: [] });
        const handler = vi.fn();
        harness.element.addEventListener('forge-data-table-grouping', handler);

        await chooseMenuAction(harness, 'email', 'Group');

        expect(handler).toHaveBeenCalledTimes(1);
        expect((handler.mock.calls[0][0] as CustomEvent).detail).toEqual(['email']);
        expect(harness.element.grouping).toEqual(['email']);
        expect(harness.bodyRows).toHaveLength(3);
      });

      it('should ungroup the rows when the group action is chosen for a grouped column', async () => {
        const harness = await createGroupedFixture();

        await chooseMenuAction(harness, 'email', 'Group');

        expect(harness.element.grouping).toEqual([]);
        expect(harness.bodyRows).toHaveLength(GROUP_DATA.length);
      });

      it('should not offer the group action when the column is not groupable', async () => {
        const harness = await createGroupedFixture({ hideable: true, grouping: [], columns: GROUP_COLUMNS.map(column => ({ ...column, groupable: false })) });
        const menu = harness.getHeaderCellById('email')?.querySelector('forge-data-table-column-menu');
        (menu?.shadowRoot?.querySelector('forge-icon-button') as HTMLElement).click();
        const getItems = (): Element[] => [...(menu?.shadowRoot?.querySelectorAll(`forge-dropdown-menu > ${MENU_ITEM_SELECTOR}`) ?? [])];
        await vi.waitFor(() => expect(getItems().length).toBeGreaterThan(0));

        const labels = getItems().map(item => item.querySelector(':scope > span')?.textContent?.trim());

        expect(labels).not.toContain('Group');
      });
    });
  });

  describe('Virtualization', () => {
    it('should create virtualizer when virtualized is true', async () => {
      const largeData = Array.from({ length: 100 }, (_, i) => ({
        id: i,
        name: `User ${i}`,
        age: 20 + (i % 50),
        email: `user${i}@example.com`
      }));
      const harness = await createFixture({ data: largeData, virtualized: true });

      expect(harness.tbodyElement?.classList.contains('virtualized-tbody')).toBe(true);
    });

    it('should not create virtualizer when virtualized is false', async () => {
      const harness = await createFixture({ virtualized: false });

      expect(harness.tbodyElement?.classList.contains('virtualized-tbody')).toBe(false);
      expect(harness.tbodyElement?.classList.contains('standard-tbody')).toBe(true);
    });

    it('should render only visible rows', async () => {
      const largeData = Array.from({ length: 100 }, (_, i) => ({
        id: i,
        name: `User ${i}`,
        age: 20 + (i % 50),
        email: `user${i}@example.com`
      }));
      const harness = await createFixture({ data: largeData, virtualized: true });

      expect(harness.bodyRows.length).toBeLessThan(largeData.length);
    });

    it('should update virtualizer when data changes', async () => {
      const initialData = Array.from({ length: 10 }, (_, i) => ({
        id: i,
        name: `User ${i}`,
        age: 20 + i,
        email: `user${i}@example.com`
      }));
      const harness = await createFixture({ data: initialData, virtualized: true });

      const initialRowCount = harness.bodyRows.length;

      const newData = Array.from({ length: 100 }, (_, i) => ({
        id: i,
        name: `User ${i}`,
        age: 20 + i,
        email: `user${i}@example.com`
      }));
      await harness.setData(newData);

      const newRowCount = harness.bodyRows.length;
      expect(newRowCount).toBeGreaterThanOrEqual(initialRowCount);
    });

    it('should use dense row height when dense is true', async () => {
      const largeData = Array.from({ length: 100 }, (_, i) => ({
        id: i,
        name: `User ${i}`,
        age: 20 + i,
        email: `user${i}@example.com`
      }));
      const harness = await createFixture({ data: largeData, virtualized: true, dense: true });

      const virtualizedRow = harness.shadowRoot.querySelector('tr.virtualized-tr') as HTMLElement;
      expect(virtualizedRow).not.toBeNull();

      const height = virtualizedRow.style.height;
      expect(height).toBe('32px');
    });

    it('should use default row height when dense is false', async () => {
      const largeData = Array.from({ length: 100 }, (_, i) => ({
        id: i,
        name: `User ${i}`,
        age: 20 + i,
        email: `user${i}@example.com`
      }));
      const harness = await createFixture({ data: largeData, virtualized: true, dense: false });

      const virtualizedRow = harness.shadowRoot.querySelector('tr.virtualized-tr') as HTMLElement;
      expect(virtualizedRow).not.toBeNull();

      const height = virtualizedRow.style.height;
      expect(height).toBe('48px');
    });

    it('should position rows absolutely with transform', async () => {
      const largeData = Array.from({ length: 100 }, (_, i) => ({
        id: i,
        name: `User ${i}`,
        age: 20 + i,
        email: `user${i}@example.com`
      }));
      const harness = await createFixture({ data: largeData, virtualized: true });

      const virtualizedRow = harness.shadowRoot.querySelector('tr.virtualized-tr') as HTMLElement;
      expect(virtualizedRow).not.toBeNull();
      expect(virtualizedRow.style.position).toBe('absolute');
      expect(virtualizedRow.style.transform).toMatch(/translateY\(/);
    });

    it('should set tbody height to total size', async () => {
      const largeData = Array.from({ length: 100 }, (_, i) => ({
        id: i,
        name: `User ${i}`,
        age: 20 + i,
        email: `user${i}@example.com`
      }));
      const harness = await createFixture({ data: largeData, virtualized: true });

      const tbody = harness.tbodyElement;
      const computedStyle = window.getComputedStyle(tbody!);
      const height = parseInt(computedStyle.height, 10);

      expect(height).toBeGreaterThan(1000);
    });

    it('should cleanup virtualizer when virtualized changes to false', async () => {
      const largeData = Array.from({ length: 100 }, (_, i) => ({
        id: i,
        name: `User ${i}`,
        age: 20 + i,
        email: `user${i}@example.com`
      }));
      const harness = await createFixture({ data: largeData, virtualized: true });

      expect(harness.tbodyElement?.classList.contains('virtualized-tbody')).toBe(true);

      harness.element.virtualized = false;
      await harness.element.updateComplete;

      expect(harness.tbodyElement?.classList.contains('virtualized-tbody')).toBe(false);
      expect(harness.tbodyElement?.classList.contains('standard-tbody')).toBe(true);
    });
  });

  describe('Column content', () => {
    it('should render a header function', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'name', header: ({ column }) => html`<em>Header ${column.id}</em>`, accessor: 'name' }];
      const harness = await createFixture({ columns });

      expect(harness.getHeaderCellById('name')?.querySelector('em')?.textContent).toBe('Header name');
    });

    it('should render a string cell as static text', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'name', header: 'Name', accessor: 'name', cell: 'Static' }];
      const harness = await createFixture({ columns });

      expect(harness.bodyCells.map(cell => cell.textContent?.trim())).toEqual(['Static', 'Static', 'Static']);
    });

    it('should render a cell function that returns a template', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'name', header: 'Name', accessor: 'name', cell: ({ getValue }) => html`<b>${getValue()}</b>` }];
      const harness = await createFixture({ columns });

      expect(harness.bodyCells.map(cell => cell.querySelector('b')?.textContent)).toEqual(['Alice', 'Bob', 'Charlie']);
    });

    it('should give a cell function the TanStack cell context', async () => {
      const cell = vi.fn(({ row }: { row: { original: TestData } }) => row.original.name);
      const columns: ColumnDef<TestData>[] = [{ id: 'name', header: 'Name', accessor: 'age', cell }];
      const harness = await createFixture({ columns });

      expect(harness.bodyCells.map(bodyCell => bodyCell.textContent?.trim())).toEqual(['Alice', 'Bob', 'Charlie']);
      expect(cell.mock.calls[0][0]).toEqual(expect.objectContaining({ table: expect.anything(), column: expect.anything(), cell: expect.anything() }));
    });

    it('should show the formatted value for a Formatter cell', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'age', header: 'Age', accessor: 'age', format: new CurrencyFormatter() }];
      const harness = await createFixture({ columns });

      expect(harness.bodyCells[0].textContent?.trim()).toBe(new CurrencyFormatter().format(30));
    });

    it('should render the cell function of a template slot column in the light DOM', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'name', header: 'Name', accessor: 'name', useTemplateSlot: true, cell: ({ getValue }) => `<i>${getValue()}</i>` }
      ];
      const harness = await createFixture({ columns });

      expect(Array.from(harness.element.querySelectorAll('[data-custom-cell] i')).map(el => el.textContent)).toEqual(['Alice', 'Bob', 'Charlie']);
    });

    it('should render a cell function that returns a Lit template in the light DOM of a template slot column', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'name', header: 'Name', accessor: 'name', useTemplateSlot: true, cell: ({ getValue }) => html`<span class="lit">${getValue()}</span>` }
      ];
      const harness = await createFixture({ columns });

      expect(Array.from(harness.element.querySelectorAll('[data-custom-cell] .lit')).map(el => el.textContent)).toEqual(['Alice', 'Bob', 'Charlie']);
    });

    it('should render an editable column with a string cell for the rows that are not editable', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'name', header: 'Name', accessor: 'name', cell: 'Locked', editable: row => row.id === 1 }];
      const harness = await createFixture({ columns });

      expect(harness.bodyCells[0].querySelector('input')).not.toBeNull();
      expect(harness.bodyCells[1].textContent?.trim()).toBe('Locked');
    });
  });

  describe('Footer', () => {
    it('should not render footer when no columns have footer', async () => {
      const harness = await createFixture();

      expect(harness.tfootElement).toBeNull();
    });

    it('should render footer when columns have footer', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'id', header: 'ID', accessor: 'id', footer: 'Total' },
        { id: 'name', header: 'Name', accessor: 'name' }
      ];
      const harness = await createFixture({ columns });

      expect(harness.tfootElement).not.toBeNull();
      expect(harness.footerCells.length).toBeGreaterThan(0);
    });

    it('should render static footer text', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'id', header: 'ID', accessor: 'id', footer: 'Total Rows' },
        { id: 'name', header: 'Name', accessor: 'name' }
      ];
      const harness = await createFixture({ columns });

      const footerCell = harness.footerCells[0];
      expect(footerCell.textContent?.trim()).toBe('Total Rows');
    });

    it('should render dynamic footer from a function', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'id', header: 'ID', accessor: 'id', footer: ({ table }) => `Count: ${table.getFilteredRowModel().rows.length}` },
        { id: 'name', header: 'Name', accessor: 'name' }
      ];
      const harness = await createFixture({ columns });

      const footerCell = harness.footerCells[0];
      expect(footerCell.textContent?.trim()).toBe('Count: 3');
    });

    it('should read the filtered rows in a footer function', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'name', header: 'Name', accessor: 'name' },
        {
          id: 'age',
          header: 'Age',
          accessor: 'age',
          footer: ({ table }) => {
            const rows = table.getFilteredRowModel().rows;
            return `Avg: ${(rows.reduce((sum, row) => sum + row.original.age, 0) / rows.length).toFixed(0)}`;
          }
        }
      ];
      const harness = await createFixture({ columns, filterable: true, manual: false });

      await harness.typeIntoFilter(0, 'Alice');

      const footerCell = harness.footerCells[1];
      expect(footerCell.textContent?.trim()).toBe('Avg: 30');
    });

    it('should update footer when data changes', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'id', header: 'ID', accessor: 'id', footer: ({ table }) => `Total: ${table.getFilteredRowModel().rows.length}` }
      ];
      const harness = await createFixture({ columns });

      expect(harness.footerCells[0].textContent?.trim()).toBe('Total: 3');

      await harness.setData([TEST_DATA[0]]);

      expect(harness.footerCells[0].textContent?.trim()).toBe('Total: 1');
    });

    it('should render the aggregated value in the footer when a column has an aggregate', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'age', header: 'Age', accessor: 'age', aggregate: 'sum' }];
      const harness = await createFixture({ columns });

      expect(harness.footerCells[0].textContent?.trim()).toBe('90');
    });

    it('should render a range in the footer when the aggregate is extent', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'age', header: 'Age', accessor: 'age', aggregate: 'extent' }];
      const harness = await createFixture({ columns });

      expect(harness.footerCells[0].textContent?.trim()).toBe('25 – 35');
    });

    it('should aggregate with a custom aggregation function', async () => {
      const aggregate = constructAggregationFn({ aggregate: ({ rows }) => `${rows.length} people` });
      const columns: ColumnDef<TestData>[] = [{ id: 'name', header: 'Name', accessor: 'name', aggregate }];
      const harness = await createFixture({ columns });

      expect(harness.footerCells[0].textContent?.trim()).toBe('3 people');
    });

    it('should aggregate only the filtered rows', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'name', header: 'Name', accessor: 'name' },
        { id: 'age', header: 'Age', accessor: 'age', aggregate: 'mean' }
      ];
      const harness = await createFixture({ columns, filterable: true, manual: false });

      await harness.typeIntoFilter(0, 'Alice');

      expect(harness.footerCells[1].textContent?.trim()).toBe('30');
    });

    it('should update the aggregated value when data changes', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'age', header: 'Age', accessor: 'age', aggregate: 'sum' }];
      const harness = await createFixture({ columns });

      await harness.setData([TEST_DATA[0]]);

      expect(harness.footerCells[0].textContent?.trim()).toBe('30');
    });

    it('should aggregate the raw accessor value when the column has a formatter', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'age', header: 'Age', accessor: 'age', format: new NumberFormatter(), aggregate: 'sum' }];
      const harness = await createFixture({ columns });

      expect(harness.footerCells[0].textContent?.trim()).toBe('90');
    });

    it('should apply the column formatter to the aggregated value', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'age', header: 'Age', accessor: 'age', format: new CurrencyFormatter(), aggregate: 'sum' }];
      const harness = await createFixture({ columns });

      expect(harness.footerCells[0].textContent?.trim()).toBe(new CurrencyFormatter().format(90));
    });

    it('should apply the column formatter to each end of an extent range', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'age', header: 'Age', accessor: 'age', format: new CurrencyFormatter(), aggregate: 'extent' }];
      const harness = await createFixture({ columns });

      const formatter = new CurrencyFormatter();
      expect(harness.footerCells[0].textContent?.trim()).toBe(`${formatter.format(25)} – ${formatter.format(35)}`);
    });

    it('should not apply the column formatter to a count', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'age', header: 'Age', accessor: 'age', format: new CurrencyFormatter(), aggregate: 'count' }];
      const harness = await createFixture({ columns });

      expect(harness.footerCells[0].textContent?.trim()).toBe('3');
    });

    it.each([
      ['NumberFormatter', () => new NumberFormatter()],
      ['CurrencyFormatter', () => new CurrencyFormatter()]
    ])('should align the aggregated footer cell to end when a %s is used', async (_name, createFormatter) => {
      const columns: ColumnDef<TestData>[] = [{ header: 'Age', accessor: 'age', format: createFormatter(), aggregate: 'sum' }];
      const harness = await createFixture({ columns });

      expect(getComputedStyle(harness.footerCells[0]).textAlign).toBe('end');
    });

    it('should align the aggregated footer cell when align is set', async () => {
      const columns: ColumnDef<TestData>[] = [{ header: 'Age', accessor: 'age', aggregate: 'sum', align: 'center' }];
      const harness = await createFixture({ columns });

      expect(getComputedStyle(harness.footerCells[0]).textAlign).toBe('center');
    });

    it('should not align a static footer cell when align is set', async () => {
      const columns: ColumnDef<TestData>[] = [{ header: 'Age', accessor: 'age', footer: 'Total', aggregate: 'sum', align: 'end' }];
      const harness = await createFixture({ columns });

      expect(getComputedStyle(harness.footerCells[0]).textAlign).not.toBe('end');
    });

    it('should prefer a static footer over the aggregated value', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'age', header: 'Age', accessor: 'age', footer: 'Total', aggregate: 'sum' }];
      const harness = await createFixture({ columns });

      expect(harness.footerCells[0].textContent?.trim()).toBe('Total');
    });

    it('should read the aggregated value in a footer function', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'age', header: 'Age', accessor: 'age', aggregate: 'sum', footer: ({ column }) => `Total: ${column.getAggregationValue()}` }
      ];
      const harness = await createFixture({ columns });

      expect(harness.footerCells[0].textContent?.trim()).toBe('Total: 90');
    });

    it('should format the aggregated value with a Formatter footer', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'age', header: 'Age', accessor: 'age', aggregate: 'sum', footer: new CurrencyFormatter() }];
      const harness = await createFixture({ columns });

      expect(harness.footerCells[0].textContent?.trim()).toBe(new CurrencyFormatter().format(90));
    });

    it('should prefer a Formatter footer over the Formatter of the cell', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'age', header: 'Age', accessor: 'age', aggregate: 'sum', format: new NumberFormatter(), footer: new CurrencyFormatter() }
      ];
      const harness = await createFixture({ columns });

      expect(harness.footerCells[0].textContent?.trim()).toBe(new CurrencyFormatter().format(90));
    });

    it('should not render a footer for a Formatter footer without an aggregate', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'age', header: 'Age', accessor: 'age', footer: new CurrencyFormatter() }];
      const harness = await createFixture({ columns });

      expect(harness.tfootElement).toBeNull();
    });

    it('should render a footer function that returns a template', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'id', header: 'ID', accessor: 'id', footer: ({ column }) => html`<strong>${column.id}</strong>` }];
      const harness = await createFixture({ columns });

      expect(harness.footerCells[0].querySelector('strong')?.textContent).toBe('id');
    });

    it('should apply correct colspan to footer cells', async () => {
      const columns: ColumnDef<TestData>[] = [
        {
          id: 'group',
          header: 'Group',
          footer: 'Group Footer',
          columns: [
            { id: 'child1', header: 'Child 1', accessor: 'name' },
            { id: 'child2', header: 'Child 2', accessor: 'age' }
          ]
        }
      ];
      const harness = await createFixture({ columns });

      const footerCells = harness.shadowRoot.querySelectorAll('tfoot th');
      expect(footerCells.length).toBeGreaterThan(0);
      const parentFooterCell = Array.from(footerCells).find(cell => cell.textContent?.includes('Group Footer'));
      expect(parentFooterCell?.getAttribute('colspan')).toBe('2');
    });
  });

  describe('Editable Columns', () => {
    it('should render an input with the cell value when the column is editable', async () => {
      const columns: ColumnDef<TestData>[] = [{ header: 'Name', accessor: 'name', editable: true }];
      const harness = await createFixture({ columns });

      const inputs = harness.shadowRoot.querySelectorAll<HTMLInputElement>('tbody td input');
      expect(Array.from(inputs).map(input => input.value)).toEqual(['Alice', 'Bob', 'Charlie']);
    });

    it('should label the input with the column header', async () => {
      const columns: ColumnDef<TestData>[] = [{ header: 'Name', accessor: 'name', editable: true }];
      const harness = await createFixture({ columns });

      expect(harness.shadowRoot.querySelector('tbody td input')?.getAttribute('aria-label')).toBe('Name');
    });

    it('should not render an input when the column is not editable', async () => {
      const columns: ColumnDef<TestData>[] = [{ header: 'Name', accessor: 'name', editable: false }];
      const harness = await createFixture({ columns });

      expect(harness.shadowRoot.querySelector('tbody td input')).toBeNull();
      expect(harness.bodyCells[0].textContent?.trim()).toBe('Alice');
    });

    it('should render an input only in rows where the editable function returns true', async () => {
      const columns: ColumnDef<TestData>[] = [{ header: 'Name', accessor: 'name', editable: row => row.age > 28 }];
      const harness = await createFixture({ columns });

      const hasInput = harness.bodyCells.map(cell => !!cell.querySelector('input'));
      expect(hasInput).toEqual([true, false, true]);
    });

    it('should cover the entire cell with the input', async () => {
      const columns: ColumnDef<TestData>[] = [{ header: 'Name', accessor: 'name', editable: true }];
      const harness = await createFixture({ columns });

      const cell = harness.bodyCells[0].getBoundingClientRect();
      const input = harness.shadowRoot.querySelector('tbody td input') as HTMLInputElement;
      const inputRect = input.getBoundingClientRect();

      expect(inputRect.left).toBeCloseTo(cell.left, 0);
      expect(inputRect.top).toBeCloseTo(cell.top, 0);
      expect(inputRect.width).toBeCloseTo(cell.width, 0);
      expect(inputRect.height).toBeCloseTo(cell.height - 1, 0);
    });

    it('should show the focus indicator only when the input is focused', async () => {
      const columns: ColumnDef<TestData>[] = [{ header: 'Name', accessor: 'name', editable: true }];
      const harness = await createFixture({ columns });
      const input = harness.shadowRoot.querySelector('tbody td input') as HTMLInputElement;
      const wrapper = input.parentElement as HTMLElement;

      expect(getComputedStyle(wrapper, '::after').display).not.toBe('block');

      await userEvent.click(input);

      expect(getComputedStyle(wrapper, '::after').display).toBe('block');
    });
  });

  describe('Styling Options', () => {
    it('should apply striped custom state when striped is true', async () => {
      const harness = await createFixture({ striped: true });

      expect(harness.hasCustomState('striped')).toBe(true);
    });

    it('should apply hover custom state when hover is true', async () => {
      const harness = await createFixture({ hover: true });

      expect(harness.hasCustomState('hover')).toBe(true);
    });

    it('should apply dense custom state when dense is true', async () => {
      const harness = await createFixture({ dense: true });

      expect(harness.hasCustomState('dense')).toBe(true);
    });

    it('should apply bordered custom state when bordered is true', async () => {
      const harness = await createFixture({ bordered: true });

      expect(harness.hasCustomState('bordered')).toBe(true);
    });

    it('should apply sticky-header custom state when stickyHeader is true', async () => {
      const harness = await createFixture({ stickyHeader: true });

      expect(harness.hasCustomState('sticky-header')).toBe(true);
    });

    it('should apply sticky-footer custom state when stickyFooter is true', async () => {
      const harness = await createFixture({ stickyFooter: true });

      expect(harness.hasCustomState('sticky-footer')).toBe(true);
    });

    it('should apply resizable custom state when resizable is true', async () => {
      const harness = await createFixture({ resizable: true });

      expect(harness.hasCustomState('resizable')).toBe(true);
    });

    it('should apply filterable custom state when filterable is true', async () => {
      const harness = await createFixture({ filterable: true });

      expect(harness.hasCustomState('filterable')).toBe(true);
    });

    it('should apply row-selection custom state when rowSelection is not off', async () => {
      const harness = await createFixture({ rowSelection: 'single' });

      expect(harness.hasCustomState('row-selection')).toBe(true);
    });

    it('should apply allow-row-click custom state when allowRowClick is true', async () => {
      const harness = await createFixture({ allowRowClick: true });

      expect(harness.hasCustomState('allow-row-click')).toBe(true);
    });

    it('should apply virtualized custom state when virtualized is true', async () => {
      const harness = await createFixture({ virtualized: true });

      expect(harness.hasCustomState('virtualized')).toBe(true);
    });

    it('should update custom states when properties change', async () => {
      const harness = await createFixture({ striped: false });

      expect(harness.hasCustomState('striped')).toBe(false);

      harness.element.striped = true;
      await harness.element.updateComplete;

      expect(harness.hasCustomState('striped')).toBe(true);
    });
  });

  describe('Data', () => {
    it('should render the rows it is given', async () => {
      const harness = await createFixture({ data: [TEST_DATA[1]] });

      expect(harness.bodyRows.length).toBe(1);
      expect(harness.getBodyRowByIndex(0)?.querySelectorAll('td')[1].textContent?.trim()).toBe('Bob');
    });

    it('should render the rows in the same update as the property', async () => {
      const harness = await createFixture({ data: [] });

      harness.element.data = TEST_DATA;
      await harness.element.updateComplete;

      expect(harness.bodyRows.length).toBe(TEST_DATA.length);
    });

    it('should render the new rows when data is replaced', async () => {
      const harness = await createFixture();

      harness.element.data = [TEST_DATA[0]];
      await settle(harness.element);

      expect(harness.bodyRows.length).toBe(1);
    });

    it('should clear the rows when data is set to undefined', async () => {
      const harness = await createFixture();

      expect(harness.bodyRows.length).toBe(TEST_DATA.length);

      harness.element.data = undefined as unknown as TestData[];
      await settle(harness.element);

      expect(harness.bodyRows.length).toBe(0);
    });

    it('should not detect rows added to the array in place', async () => {
      const rows = [...TEST_DATA];
      const harness = await createFixture({ data: rows });

      rows.push({ id: 99, name: 'Zed', age: 50, email: 'zed@example.com' });
      harness.element.requestUpdate();
      await settle(harness.element);

      expect(harness.bodyRows.length).toBe(TEST_DATA.length);
    });

    it('should virtualize the rows it is given', async () => {
      const largeData = Array.from({ length: 100 }, (_, i) => ({ id: i, name: `User ${i}`, age: 20 + i, email: `user${i}@example.com` }));
      const harness = await createFixture({ data: largeData, virtualized: true });

      expect(harness.bodyRows.length).toBeGreaterThan(0);
      expect(harness.bodyRows.length).toBeLessThan(largeData.length);
    });
  });

  describe('Dynamic Property Changes', () => {
    it('should handle data changes', async () => {
      const harness = await createFixture();

      expect(harness.bodyRows.length).toBe(3);

      await harness.setData([TEST_DATA[0]]);

      expect(harness.bodyRows.length).toBe(1);
    });

    it('should handle columns changes', async () => {
      const harness = await createFixture();

      expect(harness.headerCells.length).toBe(4);

      harness.element.columns = [TEST_COLUMNS[0]];
      await harness.element.updateComplete;

      expect(harness.headerCells.length).toBe(1);
    });

    it('should handle sortable toggle', async () => {
      const harness = await createFixture({ sortable: false });

      expect(harness.element.sortable).toBe(false);

      harness.element.sortable = true;
      await harness.element.updateComplete;

      expect(harness.element.sortable).toBe(true);
    });

    it('should handle filterable toggle', async () => {
      const harness = await createFixture({ filterable: false });

      expect(harness.filterInputs.length).toBe(0);

      harness.element.filterable = true;
      await harness.element.updateComplete;

      expect(harness.filterInputs.length).toBeGreaterThan(0);
    });

    it('should handle resizable toggle', async () => {
      const harness = await createFixture({ resizable: false });

      expect(harness.resizers.length).toBe(0);

      harness.element.resizable = true;
      await harness.element.updateComplete;

      expect(harness.resizers.length).toBeGreaterThan(0);
    });

    it('should handle rowSelection changes', async () => {
      const harness = await createFixture({ rowSelection: 'off' });

      expect(harness.selectColumnCheckboxes.length).toBe(0);

      harness.element.rowSelection = 'single';
      await harness.element.updateComplete;

      expect(harness.selectColumnCheckboxes.length).toBeGreaterThan(0);
    });

    it('should handle reorderable toggle', async () => {
      const harness = await createFixture({ reorderable: false });

      expect(harness.element.columnOrder.length).toBe(0);

      harness.element.reorderable = true;
      await harness.element.updateComplete;

      expect(harness.element.columnOrder.length).toBeGreaterThan(0);
    });

    it('should handle virtualized toggle', async () => {
      const harness = await createFixture({ virtualized: false });

      expect(harness.tbodyElement?.classList.contains('virtualized-tbody')).toBe(false);

      harness.element.virtualized = true;
      await harness.element.updateComplete;

      expect(harness.tbodyElement?.classList.contains('virtualized-tbody')).toBe(true);
    });

    it('should handle multiple property changes simultaneously', async () => {
      const harness = await createFixture();

      harness.element.striped = true;
      harness.element.hover = true;
      harness.element.bordered = true;
      await harness.element.updateComplete;

      expect(harness.hasCustomState('striped')).toBe(true);
      expect(harness.hasCustomState('hover')).toBe(true);
      expect(harness.hasCustomState('bordered')).toBe(true);
    });

    it('should recreate table controller when key properties change', async () => {
      const harness = await createFixture({ sortable: false });

      harness.element.sortable = true;
      await harness.element.updateComplete;

      expect(harness.element.sortable).toBe(true);
      await harness.clickHeaderCell(1);
      await harness.element.updateComplete;

      const headerCell = harness.getHeaderCellById('name');
      expect(headerCell?.classList.contains('sort-asc') || headerCell?.classList.contains('sort-desc')).toBe(true);
    });
  });

  describe('CSV Export', () => {
    async function exportCsv(harness: DataTableHarness, filename?: string): Promise<{ csv: string; filename: string }> {
      let blob: Blob | undefined;
      let downloadName = '';
      const createObjectURL = vi.spyOn(URL, 'createObjectURL').mockImplementation(value => {
        blob = value as Blob;
        return 'blob:test';
      });
      const revokeObjectURL = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
      const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
        downloadName = this.download;
      });

      try {
        harness.element.exportToCsv(filename);
      } finally {
        createObjectURL.mockRestore();
        revokeObjectURL.mockRestore();
        click.mockRestore();
      }

      const text = (await blob?.text()) ?? '';
      return { csv: text.replace(/^\uFEFF/, ''), filename: downloadName };
    }

    const lines = (csv: string): string[] => csv.split('\r\n');

    it('should export only the data rows when rows are grouped', async () => {
      const columns: ColumnDef<TestData>[] = [
        { id: 'name', header: 'Name', accessor: 'name' },
        { id: 'email', header: 'Team', accessor: 'email' }
      ];
      const data = [
        { id: 1, name: 'Alice', age: 30, email: 'red' },
        { id: 2, name: 'Bob', age: 20, email: 'blue' },
        { id: 3, name: 'Charlie', age: 40, email: 'red' }
      ];
      const harness = await createFixture({ data, columns, grouping: ['email'] });

      const { csv } = await exportCsv(harness);

      expect(lines(csv)).toEqual(['Team,Name', 'red,Alice', 'red,Charlie', 'blue,Bob']);
    });

    it('should export a header row and a row for each item', async () => {
      const harness = await createFixture();

      const { csv } = await exportCsv(harness);

      expect(lines(csv)).toEqual(['ID,Name,Age,Email', '1,Alice,30,alice@example.com', '2,Bob,25,bob@example.com', '3,Charlie,35,charlie@example.com']);
    });

    it('should use the default filename when none is provided', async () => {
      const harness = await createFixture();

      const { filename } = await exportCsv(harness);

      expect(filename).toBe('data-table.csv');
    });

    it('should use the provided filename', async () => {
      const harness = await createFixture();

      const { filename } = await exportCsv(harness, 'people.csv');

      expect(filename).toBe('people.csv');
    });

    it('should export the rows in their sorted order', async () => {
      const harness = await createFixture({ sortable: true });
      await harness.clickHeaderCell(2);
      const displayedNames = harness.bodyRows.map(row => row.querySelectorAll('td')[1].textContent?.trim());

      const { csv } = await exportCsv(harness);

      expect(displayedNames).not.toEqual(TEST_DATA.map(item => item.name));
      expect(
        lines(csv)
          .slice(1)
          .map(line => line.split(',')[1])
      ).toEqual(displayedNames);
    });

    it('should only export rows that match the filters', async () => {
      const harness = await createFixture({ filterable: true });
      await harness.typeIntoFilter(1, 'bob');
      await settle(harness.element);

      const { csv } = await exportCsv(harness);

      expect(lines(csv)).toEqual(['ID,Name,Age,Email', '2,Bob,25,bob@example.com']);
    });

    it('should export the columns in their reordered order', async () => {
      const harness = await createFixture({ reorderable: true });
      harness.element.columnOrder = ['email', 'name', 'id', 'age'];
      await settle(harness.element);

      const { csv } = await exportCsv(harness);

      expect(lines(csv)[0]).toBe('Email,Name,ID,Age');
    });

    it('should not export hidden columns', async () => {
      const harness = await createFixture();
      harness.element.hideColumn('age');
      await settle(harness.element);

      const { csv } = await exportCsv(harness);

      expect(lines(csv)[0]).toBe('ID,Name,Email');
    });

    it('should export pinned columns in the order they are displayed', async () => {
      const harness = await createFixture({
        columns: [
          { id: 'id', header: 'ID', accessor: 'id' },
          { id: 'name', header: 'Name', accessor: 'name', pin: 'end' },
          { id: 'age', header: 'Age', accessor: 'age', pin: 'start' }
        ]
      });

      const { csv } = await exportCsv(harness);

      expect(lines(csv)[0]).toBe('Age,ID,Name');
    });

    it('should use renamed column headers', async () => {
      const harness = await createFixture({ columns: [{ id: 'name', header: 'Name', accessor: 'name', renamable: true }] });
      await chooseMenuAction(harness, 'name', 'Rename');
      const input = harness.shadowRoot.querySelector<HTMLInputElement>('.rename-input') as HTMLInputElement;
      input.value = 'Full name';
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
      await settle(harness.element);

      const { csv } = await exportCsv(harness);

      expect(lines(csv)[0]).toBe('Full name');
    });

    it('should not export the selection column', async () => {
      const harness = await createFixture({ rowSelection: 'multiple' });

      const { csv } = await exportCsv(harness);

      expect(lines(csv)[0]).toBe('ID,Name,Age,Email');
    });

    it('should export formatted values for columns with a formatter', async () => {
      const harness = await createFixture({
        columns: [
          { id: 'name', header: 'Name', accessor: 'name' },
          { id: 'age', header: 'Age', accessor: 'age', format: new NumberFormatter({ minimumFractionDigits: 2 }) }
        ]
      });

      const { csv } = await exportCsv(harness);

      expect(lines(csv)[1]).toBe('Alice,30.00');
    });

    it('should quote values that contain delimiters, quotes or line breaks', async () => {
      const harness = await createFixture({
        columns: [{ id: 'name', header: 'Name', accessor: 'name' }],
        data: [
          { id: 1, name: 'Smith, Alice', age: 30, email: '' },
          { id: 2, name: 'Say "hi"', age: 25, email: '' },
          { id: 3, name: 'Two\nlines', age: 35, email: '' }
        ]
      });

      const { csv } = await exportCsv(harness);

      expect(lines(csv)).toEqual(['Name', '"Smith, Alice"', '"Say ""hi"""', '"Two\nlines"']);
    });

    it('should export only the header row when there is no data', async () => {
      const harness = await createFixture({ data: [] });

      const { csv } = await exportCsv(harness);

      expect(csv).toBe('ID,Name,Age,Email');
    });
  });

  describe('Print', () => {
    interface PrintResult {
      doc: Document;
      print: ReturnType<typeof vi.fn>;
      addEventListener: ReturnType<typeof vi.fn>;
      frame: HTMLIFrameElement;
    }

    function printTable(harness: DataTableHarness, title?: string): PrintResult {
      const print = vi.fn();
      const addEventListener = vi.fn();
      const fakeWindow = { focus: vi.fn(), print, addEventListener };
      const contentWindow = vi.spyOn(HTMLIFrameElement.prototype, 'contentWindow', 'get').mockReturnValue(fakeWindow as unknown as Window);
      let frame: HTMLIFrameElement | undefined;
      const append = vi.spyOn(document.body, 'append').mockImplementation((...nodes: (Node | string)[]) => {
        frame = nodes.find((node): node is HTMLIFrameElement => node instanceof HTMLIFrameElement);
      });

      try {
        harness.element.print(title);
        frame?.dispatchEvent(new Event('load'));
      } finally {
        append.mockRestore();
        contentWindow.mockRestore();
      }

      const printedHtml = frame?.srcdoc ?? '';
      return { doc: new DOMParser().parseFromString(printedHtml, 'text/html'), print, addEventListener, frame: frame as HTMLIFrameElement };
    }

    const cellText = (doc: Document, selector: string): (string | null)[] => [...doc.querySelectorAll(selector)].map(cell => cell.textContent);

    it('should print a header row and a row for each item', async () => {
      const harness = await createFixture();

      const { doc } = printTable(harness);

      expect(cellText(doc, 'th')).toEqual(['ID', 'Name', 'Age', 'Email']);
      expect(doc.querySelectorAll('tbody tr')).toHaveLength(TEST_DATA.length);
      expect(cellText(doc, 'tbody tr:first-child td')).toEqual(['1', 'Alice', '30', 'alice@example.com']);
    });

    it('should open the print dialog once the document has loaded', async () => {
      const harness = await createFixture();

      const { print } = printTable(harness);

      expect(print).toHaveBeenCalledOnce();
    });

    it('should print a title heading when one is provided', async () => {
      const harness = await createFixture();

      const { doc } = printTable(harness, 'People');

      expect(doc.querySelector('h1')?.textContent).toBe('People');
      expect(doc.title).toBe('People');
    });

    it('should not print a heading when no title is provided', async () => {
      const harness = await createFixture();

      const { doc } = printTable(harness);

      expect(doc.querySelector('h1')).toBeNull();
    });

    it('should print every row, not only the rows rendered in the viewport', async () => {
      const data = Array.from({ length: 100 }, (_, index) => ({ id: index, name: `User ${index}`, age: 20 + (index % 50), email: `user${index}@example.com` }));
      const harness = await createFixture({ data, virtualized: true });

      const { doc } = printTable(harness);

      expect(harness.bodyRows.length).toBeLessThan(data.length);
      expect(doc.querySelectorAll('tbody tr')).toHaveLength(data.length);
    });

    it('should only print rows that match the filters', async () => {
      const harness = await createFixture({ filterable: true });
      await harness.typeIntoFilter(1, 'bob');
      await settle(harness.element);

      const { doc } = printTable(harness);

      expect(cellText(doc, 'tbody td')).toEqual(['2', 'Bob', '25', 'bob@example.com']);
    });

    it('should print the rows in their sorted order', async () => {
      const harness = await createFixture({ sortable: true });
      await harness.clickHeaderCell(2);
      const displayedNames = harness.bodyRows.map(row => row.querySelectorAll('td')[1].textContent?.trim());

      const { doc } = printTable(harness);

      expect(displayedNames).not.toEqual(TEST_DATA.map(item => item.name));
      expect([...doc.querySelectorAll('tbody tr')].map(row => row.querySelectorAll('td')[1].textContent)).toEqual(displayedNames);
    });

    it('should not print hidden columns', async () => {
      const harness = await createFixture();
      harness.element.hideColumn('age');
      await settle(harness.element);

      const { doc } = printTable(harness);

      expect(cellText(doc, 'th')).toEqual(['ID', 'Name', 'Email']);
    });

    it('should print formatted values for columns with a formatter', async () => {
      const harness = await createFixture({
        columns: [
          { id: 'name', header: 'Name', accessor: 'name' },
          { id: 'age', header: 'Age', accessor: 'age', format: new NumberFormatter({ minimumFractionDigits: 2 }) }
        ]
      });

      const { doc } = printTable(harness);

      expect(cellText(doc, 'tbody tr:first-child td')).toEqual(['Alice', '30.00']);
    });

    it('should align cells according to the column alignment', async () => {
      const harness = await createFixture({
        columns: [
          { id: 'name', header: 'Name', accessor: 'name' },
          { id: 'age', header: 'Age', accessor: 'age', align: 'end' }
        ]
      });

      const { doc } = printTable(harness);

      expect(doc.querySelector('th:nth-child(2)')?.classList.contains('align-end')).toBe(true);
      expect(doc.querySelector('td:nth-child(2)')?.classList.contains('align-end')).toBe(true);
      expect(doc.querySelector('td:nth-child(1)')?.className).toBe('');
    });

    it('should escape HTML in headers and values', async () => {
      const harness = await createFixture({
        columns: [{ id: 'name', header: 'Name', accessor: 'name' }],
        data: [{ id: 1, name: '<img src=x onerror=alert(1)> & "co"', age: 30, email: '' }]
      });

      const { doc } = printTable(harness);

      expect(doc.querySelector('img')).toBeNull();
      expect(cellText(doc, 'tbody td')).toEqual(['<img src=x onerror=alert(1)> & "co"']);
    });

    it('should remove the print frame after printing', async () => {
      const harness = await createFixture();
      const { frame, addEventListener } = printTable(harness);
      document.body.append(frame);
      const [eventName, onAfterPrint] = addEventListener.mock.calls[0];

      onAfterPrint();

      expect(eventName).toBe('afterprint');
      expect(frame.isConnected).toBe(false);
    });

    it('should print only the header row when there is no data', async () => {
      const harness = await createFixture({ data: [] });

      const { doc } = printTable(harness);

      expect(cellText(doc, 'th')).toEqual(['ID', 'Name', 'Age', 'Email']);
      expect(doc.querySelectorAll('tbody tr')).toHaveLength(0);
    });
  });

  describe('Configuration Object', () => {
    it('should return the current value of every configuration property', async () => {
      const harness = await createFixture({ sortable: true, rowSelection: 'multiple' });
      const { config } = harness.element;

      expect(config.sortable).toBe(true);
      expect(config.rowSelection).toBe('multiple');
      expect(config.columns).toBe(harness.element.columns);
      expect(config.data).toBe(harness.element.data);
      expect(config.multiSortKey).toBe('shift');
      Object.entries(config).forEach(([key, value]) => {
        expect(value).toBe((harness.element as unknown as Record<string, unknown>)[key]);
      });
      expect(Object.keys(config)).toContain('getSelectionClipboardValue');
    });

    it('should report getSubRows through config', async () => {
      const getSubRows = (row: TestData): TestData[] | undefined => (row.id === 1 ? [TEST_DATA[1]] : undefined);
      const harness = await createFixture({ getSubRows });

      expect(harness.element.config.getSubRows).toBe(getSubRows);
    });

    it('should apply getSubRows when set through config', async () => {
      const harness = await createFixture();
      const getSubRows = (): undefined => undefined;

      harness.element.config = { getSubRows };

      expect(harness.element.getSubRows).toBe(getSubRows);
    });

    it('should clear getSubRows when config sets it to undefined', async () => {
      const harness = await createFixture({ getSubRows: () => undefined });

      harness.element.config = { getSubRows: undefined };

      expect(harness.element.getSubRows).toBeUndefined();
    });

    it('should apply every field when the configuration is set', async () => {
      const harness = await createFixture();

      harness.element.config = {
        data: [TEST_DATA[0]],
        columns: [TEST_COLUMNS[0], TEST_COLUMNS[1]],
        sortable: true,
        resizable: true,
        striped: true,
        rowSelection: 'single',
        multiSortKey: 'ctrl',
        maxMultiSortColCount: 2
      };
      await settle(harness.element);

      expect(harness.element.sortable).toBe(true);
      expect(harness.element.resizable).toBe(true);
      expect(harness.element.striped).toBe(true);
      expect(harness.element.rowSelection).toBe('single');
      expect(harness.element.multiSortKey).toBe('ctrl');
      expect(harness.element.maxMultiSortColCount).toBe(2);
      expect(harness.hasCustomState('striped')).toBe(true);
      expect(harness.headerCells.length).toBe(3);
      expect(harness.bodyRows.length).toBe(1);
    });

    it('should leave properties that are not in the configuration unchanged', async () => {
      const harness = await createFixture({ sortable: true, hover: true });

      harness.element.config = { striped: true };
      await settle(harness.element);

      expect(harness.element.striped).toBe(true);
      expect(harness.element.sortable).toBe(true);
      expect(harness.element.hover).toBe(true);
      expect(harness.bodyRows.length).toBe(3);
    });

    it('should ignore undefined fields except for data and maxMultiSortColCount', async () => {
      const harness = await createFixture({ maxMultiSortColCount: 3 });
      const { data, columns } = harness.element;

      harness.element.config = { columns: undefined, sortable: undefined };
      await settle(harness.element);

      expect(harness.element.columns).toBe(columns);
      expect(harness.element.sortable).toBe(false);
      expect(harness.element.data).toBe(data);

      harness.element.config = { maxMultiSortColCount: undefined, data: undefined };
      await settle(harness.element);

      expect(harness.element.maxMultiSortColCount).toBeUndefined();
      expect(harness.element.data).toBeUndefined();
      expect(harness.bodyRows.length).toBe(0);
    });

    it('should ignore fields that are not part of the configuration', async () => {
      const harness = await createFixture();

      harness.element.config = { unknown: 'value', tagName: 'DIV' } as never;
      await settle(harness.element);

      expect((harness.element as unknown as Record<string, unknown>).unknown).toBeUndefined();
      expect(harness.element.tagName).toBe('FORGE-DATA-TABLE');
    });

    it('should reflect individually set properties in the configuration', async () => {
      const harness = await createFixture();

      harness.element.dense = true;
      harness.element.grouping = ['name'];

      expect(harness.element.config.dense).toBe(true);
      expect(harness.element.config.grouping).toEqual(['name']);
    });

    it('should round trip the configuration to another table', async () => {
      const source = await createFixture({ sortable: true, bordered: true, rowSelection: 'multiple', stickyHeader: true });
      const target = await createFixture();

      target.element.config = source.element.config;
      await settle(target.element);

      expect(target.element.config).toEqual(source.element.config);
      expect(target.hasCustomState('bordered')).toBe(true);
      expect(target.hasCustomState('sticky-header')).toBe(true);
      expect(target.selectColumnCheckboxes.length).toBeGreaterThan(0);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty data array', async () => {
      const harness = await createFixture({ data: [] });

      expect(harness.bodyRows.length).toBe(0);
      expect(harness.tableElement).not.toBeNull();
    });

    it('should handle empty columns array', async () => {
      const harness = await createFixture({ columns: [] });

      expect(harness.headerCells.length).toBe(0);
      expect(harness.tableElement).not.toBeNull();
    });

    it('should handle single row', async () => {
      const harness = await createFixture({ data: [TEST_DATA[0]] });

      expect(harness.bodyRows.length).toBe(1);
    });

    it('should handle single column', async () => {
      const harness = await createFixture({ columns: [TEST_COLUMNS[0]] });

      expect(harness.headerCells.length).toBe(1);
    });

    it('should handle very large datasets', async () => {
      const largeData = Array.from({ length: 1000 }, (_, i) => ({
        id: i,
        name: `User ${i}`,
        age: 20 + (i % 50),
        email: `user${i}@example.com`
      }));
      const harness = await createFixture({ data: largeData, virtualized: true });

      expect(harness.tableElement).not.toBeNull();
      expect(harness.tbodyElement?.classList.contains('virtualized-tbody')).toBe(true);
    });

    it('should handle column with no header', async () => {
      const columns: ColumnDef<TestData>[] = [{ accessor: 'name' }];
      const harness = await createFixture({ columns });

      expect(harness.headerCells.length).toBe(1);
    });

    it('should handle column with no accessor', async () => {
      const columns: ColumnDef<TestData>[] = [{ header: 'Test' }];
      const harness = await createFixture({ columns });

      expect(harness.headerCells.length).toBe(1);
    });

    it('should handle malformed column definitions gracefully', async () => {
      const columns: ColumnDef<TestData>[] = [{}, { header: '' }, { id: '' }];
      const harness = await createFixture({ columns });

      expect(harness.tableElement).not.toBeNull();
      expect(harness.headerCells.length).toBe(3);
    });
  });

  describe('Row Names', () => {
    function getAccessibleName(harness: DataTableHarness, element: Element | null | undefined): string {
      const ids = element?.getAttribute('aria-labelledby')?.split(' ') ?? [];
      return ids
        .map(id => {
          const target = harness.shadowRoot.getElementById(id);
          return target?.getAttribute('aria-label') ?? target?.textContent?.trim();
        })
        .join(' ');
    }

    it('should name each row with the default row name', async () => {
      const harness = await createFixture();

      expect(harness.bodyRows.map(row => row.getAttribute('aria-label'))).toEqual(['Row 1', 'Row 2', 'Row 3']);
    });

    it('should name each row using getRowName', async () => {
      const harness = await createFixture();

      harness.element.getRowName = row => `Person ${row.name}`;
      await settle(harness.element);

      expect(harness.bodyRows.map(row => row.getAttribute('aria-label'))).toEqual(['Person Alice', 'Person Bob', 'Person Charlie']);
    });

    it('should give every row a unique id', async () => {
      const harness = await createFixture();

      const ids = harness.bodyRows.map(row => row.id);
      expect(ids.every(Boolean)).toBe(true);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('should label the meter cell with the row name and column header', async () => {
      const columns: ColumnDef<TestData>[] = [{ header: 'Age', accessor: 'age', cell: meterCell({ min: 0, max: 50 }) }];
      const harness = await createFixture({ columns });
      harness.element.getRowName = row => row.name;
      await settle(harness.element);

      const meter = harness.getBodyCellByRowAndColumn(1, 0)?.querySelector('forge-meter');
      expect(getAccessibleName(harness, meter)).toBe('Bob Age');
    });

    it('should label the rating cell with the row name and column header', async () => {
      const columns: ColumnDef<TestData>[] = [{ header: 'Age', accessor: 'age', cell: ratingCell({ min: 0, max: 50 }) }];
      const harness = await createFixture({ columns });
      harness.element.getRowName = row => row.name;
      await settle(harness.element);

      const meter = harness.getBodyCellByRowAndColumn(2, 0)?.querySelector('[role="meter"]');
      expect(getAccessibleName(harness, meter)).toBe('Charlie Age');
    });

    it('should label the input of an editable cell with the row name and column header', async () => {
      const columns: ColumnDef<TestData>[] = [{ header: 'Name', accessor: 'name', editable: true }];
      const harness = await createFixture({ columns });
      harness.element.getRowName = row => `Person ${row.name}`;
      await settle(harness.element);

      const input = harness.getBodyCellByRowAndColumn(0, 0)?.querySelector('input');
      expect(getAccessibleName(harness, input)).toBe('Person Alice Name');
    });

    it('should label the row selection checkbox with the row name', async () => {
      const harness = await createFixture({ rowSelection: 'multiple' });
      harness.element.getRowName = row => row.name;
      await settle(harness.element);

      const checkbox = harness.getBodyRowByIndex(1)?.querySelector('forge-checkbox');
      expect(getAccessibleName(harness, checkbox)).toBe('Bob');
    });

    it('should label the expander button with its label and the row name', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'name', header: 'Name', accessor: 'name' }];
      const harness = await createFixture({ columns, getRowHasDetail: () => true });
      harness.element.getRowName = row => row.name;
      await settle(harness.element);

      const button = harness.getBodyRowByIndex(0)?.querySelector('forge-icon-button');
      expect(getAccessibleName(harness, button)).toBe('Toggle row expansion Alice');
    });

    it('should label action buttons with their text and the row name', async () => {
      const columns: ColumnDef<TestData>[] = [
        {
          id: 'actions',
          header: 'Actions',
          cell: actionCell([
            { text: 'Edit', icon: 'edit', onClick: () => undefined },
            { text: 'Archive', type: 'button', onClick: () => undefined }
          ])
        }
      ];
      const harness = await createFixture({ columns });
      harness.element.getRowName = row => row.name;
      await settle(harness.element);

      const [iconButton, button] = Array.from(harness.getBodyRowByIndex(1)?.querySelectorAll('forge-icon-button, forge-button') ?? []);
      expect(getAccessibleName(harness, iconButton)).toBe('Edit Bob');
      expect(getAccessibleName(harness, button)).toBe('Archive Bob');
    });

    it('should reference the column header text when the header is renamed', async () => {
      const columns: ColumnDef<TestData>[] = [{ id: 'age', header: 'Age', accessor: 'age', cell: meterCell({ min: 0, max: 50 }) }];
      const harness = await createFixture({ columns });

      const headerTextId = harness.getBodyCellByRowAndColumn(0, 0)?.querySelector('forge-meter')?.getAttribute('aria-labelledby')?.split(' ')[1];
      expect(harness.shadowRoot.getElementById(headerTextId ?? '')).toBe(harness.getHeaderCellById('age')?.querySelector('.cell-text'));
    });
  });
});
