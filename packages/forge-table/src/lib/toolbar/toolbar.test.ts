import { html } from 'lit';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-lit';
import { userEvent } from 'vitest/browser';
import { getTableAccessibility } from '../../testing/accessibility.js';
import '../data-table/data-table.js';
import type { ColumnDef, DataTableElement } from '../data-table/data-table.js';
import '../tool-panel/tool-panel.js';
import type { ToolPanelElement } from '../tool-panel/tool-panel.js';
import './toolbar.js';
import type { ToolbarElement } from './toolbar.js';

interface TestData {
  id: number;
  name: string;
  age: number;
}

const TEST_DATA: TestData[] = [
  { id: 1, name: 'Alice', age: 30 },
  { id: 2, name: 'Bob', age: 25 },
  { id: 3, name: 'Charlie', age: 35 }
];

const TEST_COLUMNS: ColumnDef<TestData>[] = [
  { id: 'id', header: 'ID', property: 'id' },
  { id: 'name', header: 'Name', property: 'name' },
  { id: 'age', header: 'Age', property: 'age' }
];

interface Fixture {
  toolbar: ToolbarElement;
  table: DataTableElement<TestData>;
}

async function createFixture(options: { features?: string; withTable?: boolean } = {}): Promise<Fixture> {
  const { features, withTable = true } = options;
  const screen = await render(html`
    <forge-data-table-toolbar features=${features ?? ''}>
      <span slot="title">People</span>
    </forge-data-table-toolbar>
    <forge-data-table .columns=${TEST_COLUMNS} .data=${TEST_DATA}></forge-data-table>
  `);
  const toolbar = screen.container.querySelector('forge-data-table-toolbar') as ToolbarElement;
  const table = screen.container.querySelector('forge-data-table') as DataTableElement<TestData>;
  await table.updateComplete;
  await vi.waitFor(() => expect(table.shadowRoot?.querySelectorAll('tbody tr').length).toBe(TEST_DATA.length));
  if (withTable) {
    toolbar.tableElement = table;
  }
  await toolbar.updateComplete;
  return { toolbar, table };
}

function getButtons(toolbar: ToolbarElement): HTMLElement[] {
  return Array.from(toolbar.shadowRoot?.querySelectorAll<HTMLElement>('forge-icon-button') ?? []);
}

function getTooltipLabels(toolbar: ToolbarElement): (string | undefined)[] {
  return Array.from(toolbar.shadowRoot?.querySelectorAll('forge-tooltip') ?? []).map(tooltip => tooltip.textContent?.trim());
}

function getColumnsMenu(toolbar: ToolbarElement): HTMLElement & { open: boolean } {
  return toolbar.shadowRoot?.querySelector('forge-dropdown-menu') as HTMLElement & { open: boolean };
}

function getShowAllItem(toolbar: ToolbarElement): HTMLElement & { disabled: boolean } {
  return getColumnsMenu(toolbar).querySelector('forge-dropdown-menu-item') as HTMLElement & { disabled: boolean };
}

function getColumnItems(toolbar: ToolbarElement): (HTMLElement & { checked: boolean })[] {
  return Array.from(getColumnsMenu(toolbar).querySelectorAll<HTMLElement & { checked: boolean }>('forge-dropdown-menu-item-checkbox'));
}

describe('Toolbar', () => {
  describe('table association', () => {
    it('should connect to the data table with the id given by table', async () => {
      const { toolbar, table } = await createFixture({ withTable: false });
      table.id = 'people';

      toolbar.table = 'people';
      await toolbar.updateComplete;

      expect(toolbar.tableElement).toBe(table);
    });

    it('should connect to the data table with the id given by the table attribute', async () => {
      const { toolbar, table } = await createFixture({ withTable: false });
      table.id = 'people';

      toolbar.setAttribute('table', 'people');
      await toolbar.updateComplete;

      expect(toolbar.tableElement).toBe(table);
    });

    it('should connect to the data table when table is set in the markup before the first update', async () => {
      const screen = await render(html`
        <forge-data-table-toolbar table="people"></forge-data-table-toolbar>
        <forge-data-table id="people" .columns=${TEST_COLUMNS}></forge-data-table>
      `);
      const toolbar = screen.container.querySelector('forge-data-table-toolbar') as ToolbarElement;
      const table = screen.container.querySelector('forge-data-table') as DataTableElement<TestData>;
      await toolbar.updateComplete;

      expect(toolbar.tableElement).toBe(table);
    });

    it('should clear tableElement when no element has the id', async () => {
      const { toolbar } = await createFixture();

      toolbar.table = 'missing';
      await toolbar.updateComplete;

      expect(toolbar.tableElement).toBeNull();
    });
  });

  describe('table label', () => {
    it('should label the table with the title', async () => {
      const { toolbar, table } = await createFixture();

      expect(table.ariaLabelledByElements).toEqual([toolbar.querySelector('[slot="title"]')]);
    });

    it('should expose the title as the accessible name of the table', async () => {
      await createFixture();

      await vi.waitFor(async () => expect((await getTableAccessibility()).name).toBe('People'));
    });

    it('should not label the table when the toolbar has no title', async () => {
      const { toolbar, table } = await createFixture();

      toolbar.querySelector('[slot="title"]')?.remove();
      await toolbar.updateComplete;

      expect(table.ariaLabelledByElements).toBeNull();
    });

    it('should label the table with the new title when the title is replaced', async () => {
      const { toolbar, table } = await createFixture();
      const title = document.createElement('span');
      title.slot = 'title';
      title.textContent = 'Employees';

      toolbar.querySelector('[slot="title"]')?.replaceWith(title);
      await vi.waitFor(() => expect(table.ariaLabelledByElements).toEqual([title]));
    });

    it('should stop labelling the table when the toolbar is removed', async () => {
      const { toolbar, table } = await createFixture();

      toolbar.remove();

      expect(table.ariaLabelledByElements).toBeNull();
    });

    it('should stop labelling the previous table when connected to another table', async () => {
      const { toolbar, table } = await createFixture();
      const other = document.createElement('forge-data-table') as unknown as DataTableElement<TestData>;
      table.parentElement?.append(other);

      toolbar.tableElement = other;
      await toolbar.updateComplete;

      expect(table.ariaLabelledByElements).toBeNull();
      expect(other.ariaLabelledByElements).toEqual([toolbar.querySelector('[slot="title"]')]);
    });
  });

  describe('layout', () => {
    it('should render the title slot', async () => {
      const { toolbar } = await createFixture();

      expect(toolbar.querySelector('[slot="title"]')?.textContent).toBe('People');
      expect(toolbar.shadowRoot?.querySelector('slot[name="title"]')).not.toBeNull();
    });
  });

  describe('features', () => {
    it('should not render any buttons when no features are set', async () => {
      const { toolbar } = await createFixture();

      expect(getButtons(toolbar)).toHaveLength(0);
    });

    it('should render a button for each feature in the features attribute', async () => {
      const { toolbar } = await createFixture({ features: 'columns, export, search' });

      expect(getButtons(toolbar)).toHaveLength(3);
      expect(getTooltipLabels(toolbar)).toEqual(['Columns', 'Export', 'Search']);
    });

    it('should render a button for each feature in the features property', async () => {
      const { toolbar } = await createFixture();

      toolbar.features = ['print', 'reload'];
      await toolbar.updateComplete;

      expect(getTooltipLabels(toolbar)).toEqual(['Print', 'Reload']);
    });
  });

  describe('columns', () => {
    it('should render the menu while the columns button is present, even when it is closed', async () => {
      const { toolbar } = await createFixture({ features: 'columns' });

      expect(getColumnsMenu(toolbar)).not.toBeNull();
      expect(getColumnsMenu(toolbar).open).toBe(false);
    });

    it('should not render a menu when the columns button is not present', async () => {
      const { toolbar } = await createFixture({ features: 'export' });

      expect(toolbar.shadowRoot?.querySelector('forge-dropdown-menu')).toBeNull();
    });

    it('should keep the same menu element when the menu is opened and closed', async () => {
      const { toolbar } = await createFixture({ features: 'columns' });
      const menu = getColumnsMenu(toolbar);

      await userEvent.click(getButtons(toolbar)[0]);
      await vi.waitFor(() => expect(menu.open).toBe(true));
      await userEvent.keyboard('{Escape}');
      await vi.waitFor(() => expect(menu.open).toBe(false));

      expect(getColumnsMenu(toolbar)).toBe(menu);
    });

    it('should open the menu when the columns button is clicked', async () => {
      const { toolbar } = await createFixture({ features: 'columns' });

      await userEvent.click(getButtons(toolbar)[0]);

      await vi.waitFor(() => expect(getColumnsMenu(toolbar).open).toBe(true));
    });

    it('should list every column with visible columns checked', async () => {
      const { toolbar, table } = await createFixture({ features: 'columns' });
      table.hideColumn('age');
      await toolbar.updateComplete;

      const items = getColumnItems(toolbar);

      expect(items.map(item => item.textContent?.trim())).toEqual(['ID', 'Name', 'Age']);
      expect(items.map(item => item.checked)).toEqual([true, true, false]);
    });

    it('should render a show all item followed by a divider before the column items', async () => {
      const { toolbar } = await createFixture({ features: 'columns' });

      const [first, second, third] = Array.from(getColumnsMenu(toolbar).children);

      expect(first.tagName.toLowerCase()).toBe('forge-dropdown-menu-item');
      expect(first.textContent?.trim()).toBe('Show all');
      expect(second.tagName.toLowerCase()).toBe('forge-divider');
      expect(third.tagName.toLowerCase()).toBe('forge-dropdown-menu-item-checkbox');
    });

    it('should show every hidden column when the show all item is clicked', async () => {
      const { toolbar, table } = await createFixture({ features: 'columns' });
      table.hideColumn('id');
      table.hideColumn('age');
      await toolbar.updateComplete;
      await userEvent.click(getButtons(toolbar)[0]);
      await vi.waitFor(() => expect(getColumnsMenu(toolbar).open).toBe(true));

      await userEvent.click(getShowAllItem(toolbar));
      await toolbar.updateComplete;

      expect(table.columnVisibility['id']).not.toBe(false);
      expect(table.columnVisibility['age']).not.toBe(false);
      expect(getColumnItems(toolbar).map(item => item.checked)).toEqual([true, true, true]);
    });

    it('should disable the show all item when every column is visible', async () => {
      const { toolbar, table } = await createFixture({ features: 'columns' });
      expect(getShowAllItem(toolbar).disabled).toBe(true);

      table.hideColumn('name');
      await toolbar.updateComplete;

      expect(getShowAllItem(toolbar).disabled).toBe(false);
    });

    it('should hide a column when its item is unchecked', async () => {
      const { toolbar, table } = await createFixture({ features: 'columns' });
      await userEvent.click(getButtons(toolbar)[0]);
      await vi.waitFor(() => expect(getColumnsMenu(toolbar).open).toBe(true));

      await userEvent.click(getColumnItems(toolbar)[1]);

      expect(table.columnVisibility['name']).toBe(false);
    });

    it('should show a hidden column when its item is checked', async () => {
      const { toolbar, table } = await createFixture({ features: 'columns' });
      table.hideColumn('name');
      await toolbar.updateComplete;
      await userEvent.click(getButtons(toolbar)[0]);
      await vi.waitFor(() => expect(getColumnsMenu(toolbar).open).toBe(true));

      await userEvent.click(getColumnItems(toolbar)[1]);

      expect(table.columnVisibility['name']).not.toBe(false);
    });

    it('should keep the menu open when a column item is toggled', async () => {
      const { toolbar } = await createFixture({ features: 'columns' });
      await userEvent.click(getButtons(toolbar)[0]);
      await vi.waitFor(() => expect(getColumnsMenu(toolbar).open).toBe(true));

      await userEvent.click(getColumnItems(toolbar)[0]);

      expect(getColumnsMenu(toolbar).open).toBe(true);
    });

    it('should update the checked items when column visibility changes elsewhere', async () => {
      const { toolbar, table } = await createFixture({ features: 'columns' });

      table.hideColumn('id');
      await toolbar.updateComplete;

      expect(getColumnItems(toolbar)[0].checked).toBe(false);
    });

    it('should not throw when the columns button is clicked without a connected table', async () => {
      const { toolbar } = await createFixture({ features: 'columns', withTable: false });

      await expect(userEvent.click(getButtons(toolbar)[0])).resolves.not.toThrow();
      expect(getColumnItems(toolbar)).toHaveLength(0);
    });
  });

  describe('export', () => {
    it('should export the connected table to CSV when the export button is clicked', async () => {
      const { toolbar, table } = await createFixture({ features: 'export' });
      const exportToCsv = vi.spyOn(table, 'exportToCsv').mockImplementation(() => undefined);

      await userEvent.click(getButtons(toolbar)[0]);

      expect(exportToCsv).toHaveBeenCalledOnce();
    });

    it('should not throw when the export button is clicked without a connected table', async () => {
      const { toolbar } = await createFixture({ features: 'export', withTable: false });

      await expect(userEvent.click(getButtons(toolbar)[0])).resolves.not.toThrow();
    });

    it('should not export when a different feature button is clicked', async () => {
      const { toolbar, table } = await createFixture({ features: 'search,export' });
      const exportToCsv = vi.spyOn(table, 'exportToCsv').mockImplementation(() => undefined);

      await userEvent.click(getButtons(toolbar)[0]);

      expect(exportToCsv).not.toHaveBeenCalled();
    });
  });

  describe('reload', () => {
    it('should reload the connected table when the reload button is clicked', async () => {
      const { toolbar, table } = await createFixture({ features: 'reload' });
      const reload = vi.spyOn(table, 'reload');

      await userEvent.click(getButtons(toolbar)[0]);

      expect(reload).toHaveBeenCalledOnce();
    });

    it('should call loadData again with the current query when the reload button is clicked', async () => {
      const { toolbar, table } = await createFixture({ features: 'reload' });
      const loadData = vi.fn(() => ({ data: TEST_DATA }));
      table.loadData = loadData;
      await vi.waitFor(() => expect(loadData).toHaveBeenCalledOnce());

      await userEvent.click(getButtons(toolbar)[0]);

      await vi.waitFor(() => expect(loadData).toHaveBeenCalledTimes(2));
      expect(loadData.mock.calls[1][0]).toMatchObject({ sorting: [], globalFilter: '' });
    });

    it('should not throw when the reload button is clicked without a connected table', async () => {
      const { toolbar } = await createFixture({ features: 'reload', withTable: false });

      await expect(userEvent.click(getButtons(toolbar)[0])).resolves.not.toThrow();
    });

    it('should not reload when a different feature button is clicked', async () => {
      const { toolbar, table } = await createFixture({ features: 'search,reload' });
      const reload = vi.spyOn(table, 'reload');

      await userEvent.click(getButtons(toolbar)[0]);

      expect(reload).not.toHaveBeenCalled();
    });
  });

  describe('print', () => {
    it('should print the connected table when the print button is clicked', async () => {
      const { toolbar, table } = await createFixture({ features: 'print' });
      const print = vi.spyOn(table, 'print').mockImplementation(() => undefined);

      await userEvent.click(getButtons(toolbar)[0]);

      expect(print).toHaveBeenCalledOnce();
    });

    it('should not throw when the print button is clicked without a connected table', async () => {
      const { toolbar } = await createFixture({ features: 'print', withTable: false });

      await expect(userEvent.click(getButtons(toolbar)[0])).resolves.not.toThrow();
    });

    it('should not print when a different feature button is clicked', async () => {
      const { toolbar, table } = await createFixture({ features: 'search,print' });
      const print = vi.spyOn(table, 'print').mockImplementation(() => undefined);

      await userEvent.click(getButtons(toolbar)[0]);

      expect(print).not.toHaveBeenCalled();
    });

    it('should not export when the print button is clicked', async () => {
      const { toolbar, table } = await createFixture({ features: 'print' });
      vi.spyOn(table, 'print').mockImplementation(() => undefined);
      const exportToCsv = vi.spyOn(table, 'exportToCsv').mockImplementation(() => undefined);

      await userEvent.click(getButtons(toolbar)[0]);

      expect(exportToCsv).not.toHaveBeenCalled();
    });
  });

  describe('select', () => {
    it('should turn on row selection when the select button is clicked and selection is off', async () => {
      const { toolbar, table } = await createFixture({ features: 'select' });

      await userEvent.click(getButtons(toolbar)[0]);

      expect(table.rowSelection).toBe('multiple');
    });

    it('should turn off row selection when the select button is clicked and selection is on', async () => {
      const { toolbar, table } = await createFixture({ features: 'select' });
      await userEvent.click(getButtons(toolbar)[0]);
      await userEvent.click(getButtons(toolbar)[0]);

      expect(table.rowSelection).toBe('off');
    });

    it('should show the select button as on when row selection is enabled', async () => {
      const { toolbar, table } = await createFixture({ features: 'select' });

      await userEvent.click(getButtons(toolbar)[0]);
      await toolbar.updateComplete;
      expect((getButtons(toolbar)[0] as HTMLElement & { on: boolean }).on).toBe(true);

      await userEvent.click(getButtons(toolbar)[0]);
      await toolbar.updateComplete;
      expect((getButtons(toolbar)[0] as HTMLElement & { on: boolean }).on).toBe(false);
      expect(table.rowSelection).toBe('off');
    });

    it('should not throw when the select button is clicked without a connected table', async () => {
      const { toolbar } = await createFixture({ features: 'select', withTable: false });

      await expect(userEvent.click(getButtons(toolbar)[0])).resolves.not.toThrow();
    });
  });

  describe('filter', () => {
    it('should turn on column filtering when the filter button is clicked and filtering is off', async () => {
      const { toolbar, table } = await createFixture({ features: 'filter' });

      await userEvent.click(getButtons(toolbar)[0]);

      expect(table.filterable).toBe(true);
    });

    it('should turn off column filtering when the filter button is clicked and filtering is on', async () => {
      const { toolbar, table } = await createFixture({ features: 'filter' });
      await userEvent.click(getButtons(toolbar)[0]);
      await userEvent.click(getButtons(toolbar)[0]);

      expect(table.filterable).toBe(false);
    });

    it('should show the filter button as on when column filtering is enabled', async () => {
      const { toolbar } = await createFixture({ features: 'filter' });

      await userEvent.click(getButtons(toolbar)[0]);
      await toolbar.updateComplete;
      expect((getButtons(toolbar)[0] as HTMLElement & { on: boolean }).on).toBe(true);

      await userEvent.click(getButtons(toolbar)[0]);
      await toolbar.updateComplete;
      expect((getButtons(toolbar)[0] as HTMLElement & { on: boolean }).on).toBe(false);
    });

    it('should not change row selection when the filter button is clicked', async () => {
      const { toolbar, table } = await createFixture({ features: 'filter' });

      await userEvent.click(getButtons(toolbar)[0]);

      expect(table.rowSelection).toBe('off');
    });

    it('should not throw when the filter button is clicked without a connected table', async () => {
      const { toolbar } = await createFixture({ features: 'filter', withTable: false });

      await expect(userEvent.click(getButtons(toolbar)[0])).resolves.not.toThrow();
    });
  });

  describe('tools', () => {
    async function createToolsFixture(options: { byId?: boolean } = {}): Promise<Fixture & { toolPanel: ToolPanelElement }> {
      const { toolbar, table } = await createFixture({ features: 'tools' });
      const toolPanel = document.createElement('forge-data-table-tool-panel') as unknown as ToolPanelElement;
      if (options.byId) {
        table.id = 'people';
        toolPanel.table = 'people';
      } else {
        toolPanel.tableElement = table;
      }
      toolbar.after(toolPanel);
      await toolPanel.updateComplete;
      toolbar.requestUpdate();
      await toolbar.updateComplete;
      return { toolbar, table, toolPanel };
    }

    it('should show the tools button as on while the tool panel is visible', async () => {
      const { toolbar } = await createToolsFixture();

      expect((getButtons(toolbar)[0] as HTMLElement & { on: boolean }).on).toBe(true);
    });

    it('should hide the tool panel when the tools button is clicked', async () => {
      const { toolbar, toolPanel } = await createToolsFixture();

      await userEvent.click(getButtons(toolbar)[0]);
      await toolbar.updateComplete;

      expect(toolPanel.hidden).toBe(true);
      expect((getButtons(toolbar)[0] as HTMLElement & { on: boolean }).on).toBe(false);
    });

    it('should show the tool panel when the tools button is clicked while it is hidden', async () => {
      const { toolbar, toolPanel } = await createToolsFixture();
      await userEvent.click(getButtons(toolbar)[0]);

      await userEvent.click(getButtons(toolbar)[0]);
      await toolbar.updateComplete;

      expect(toolPanel.hidden).toBe(false);
      expect((getButtons(toolbar)[0] as HTMLElement & { on: boolean }).on).toBe(true);
    });

    it('should find the tool panel connected to the table by id', async () => {
      const { toolbar, toolPanel } = await createToolsFixture({ byId: true });

      await userEvent.click(getButtons(toolbar)[0]);

      expect(toolPanel.hidden).toBe(true);
    });

    it('should not hide a tool panel connected to another table', async () => {
      const { toolbar, toolPanel } = await createToolsFixture();
      const otherTable = document.createElement('forge-data-table') as unknown as DataTableElement<TestData>;
      toolPanel.tableElement = otherTable;

      await userEvent.click(getButtons(toolbar)[0]);

      expect(toolPanel.hidden).toBe(false);
    });

    it('should not throw when the tools button is clicked without a tool panel', async () => {
      const { toolbar } = await createFixture({ features: 'tools' });

      await expect(userEvent.click(getButtons(toolbar)[0])).resolves.not.toThrow();
    });
  });

  it('should be accessible', async () => {
    const { toolbar } = await createFixture({ features: 'export' });

    await expect(toolbar).toBeAccessible();
  });
});
