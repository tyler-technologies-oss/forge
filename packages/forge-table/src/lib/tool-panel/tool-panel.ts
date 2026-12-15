import { IconRegistry, type ITreeItemReorderEventData, type TreeItemComponent } from '@tylertech/forge';
import type { IDropdownMenuItemSelectEventData } from '@tylertech/forge/dropdown-menu';
import {
  tylIconAdd,
  tylIconArrowDownward,
  tylIconArrowUpward,
  tylIconClose,
  tylIconFilterList,
  tylIconSearch,
  tylIconViewColumn
} from '@tylertech/tyler-icons';
import { html, LitElement, nothing, type PropertyValues, type TemplateResult, unsafeCSS } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { map } from 'lit/directives/map.js';
import { repeat } from 'lit/directives/repeat.js';
import { COLUMN_ORDER_EVENT, COLUMN_VISIBILITY_EVENT, COLUMNS_CHANGE_EVENT, SORT_CONFIG_CHANGE_EVENT, SORT_EVENT } from '../data-table/constants.js';
import type { DataTableElement } from '../data-table/data-table.js';
import { releaseTableFeatures, requestTableFeatures } from '../data-table/features/feature-requests.js';
import {
  buildColumnTree,
  type ColumnTreeNode,
  filterColumnTree,
  findColumnTreeNode,
  getColumnTreeIds,
  getLeafNodes,
  moveColumnTreeNode
} from './column-tree.js';
import { TOOL_PANEL_DEFAULT_TOOL, TOOL_PANEL_TAG_NAME, TOOL_PANEL_TOOL_ICONS, TOOL_PANEL_TOOL_LABELS, TOOL_PANEL_TOOLS } from './constants.js';

import '@tylertech/forge/button';
import '@tylertech/forge/card';
import '@tylertech/forge/checkbox';
import '@tylertech/forge/dropdown-menu';
import '@tylertech/forge/dropdown-menu/dropdown-menu-item';
import '@tylertech/forge/icon';
import '@tylertech/forge/icon-button';
import '@tylertech/forge/tabs';
import '@tylertech/forge/text-field';
import '@tylertech/forge/tooltip';
import '@tylertech/forge/tree';

import styles from './tool-panel.scss';

/**
 * A panel of tools for a `forge-data-table`.
 *
 * Renders a card with a vertical tab bar of icon tabs, one for each tool: columns and filters. The columns tab controls a tab panel, to the left of the
 * tab bar, that holds a tree of the table's columns; it is the active tab at first. The tree nests the columns of a column group under it, and its checkboxes show and hide the columns: checking or unchecking a group does
 * so for all of its columns. Above the tree, a search field filters the items by label and a checkbox shows or hides all the columns, whatever the search. Reordering the items, which is off while searching, reorders the columns within their group; a column can't be moved out of its group or into another one.
 * Below the tree, while the table is `sortable`, a sorting section lists the columns the table is sorted by, in order of priority. Each item has a button that shows and changes the direction of the sort and a button that clears it, and a button below the list adds a column to the sort through a menu.
 * Connect a data table by setting `table` to its id, or by assigning the element to `tableElement`.
 *
 * @tag forge-data-table-tool-panel
 * @internal
 */
@customElement(TOOL_PANEL_TAG_NAME)
export class ToolPanelElement extends LitElement {
  static {
    IconRegistry.define([tylIconAdd, tylIconArrowDownward, tylIconArrowUpward, tylIconClose, tylIconFilterList, tylIconSearch, tylIconViewColumn]);
  }

  public static override styles = unsafeCSS(styles);

  /**
   * The id of the data table that the tool panel controls. The table is looked up in the same root as the tool panel and assigned to `tableElement`.
   */
  @property()
  public table: string | undefined;

  /**
   * The data table that the tool panel controls. Set by `table`, or assign it directly.
   */
  @property({ attribute: false })
  public tableElement: DataTableElement<any> | null = null;

  @state()
  private _columnSearch = '';

  #observedTable: DataTableElement<any> | undefined;

  public override connectedCallback(): void {
    super.connectedCallback();
    this.#observe(this.tableElement);
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observe(null);
  }

  public override willUpdate(changedProperties: PropertyValues<this>): void {
    if (!this.isConnected) {
      return;
    }
    const elementAssigned = changedProperties.has('tableElement') && this.tableElement !== null;
    if (changedProperties.has('table') && !elementAssigned) {
      this.tableElement = this.#findTable();
    }
    if (this.tableElement !== this.#observedTable) {
      this.#observe(this.tableElement);
    }
  }

  public override render(): TemplateResult {
    return html`
      <forge-card>
        <div class="content">
          ${this.#renderColumnTree()}
          <forge-tab-bar class="tools" vertical active-tab-name=${TOOL_PANEL_DEFAULT_TOOL} aria-label="Table tools" inverted>
            ${map(
              TOOL_PANEL_TOOLS,
              tool => html`
                <forge-tab id=${`${tool}-tab`} name=${tool} aria-label=${TOOL_PANEL_TOOL_LABELS[tool]}>
                  <forge-icon slot="start" .name=${TOOL_PANEL_TOOL_ICONS[tool]}></forge-icon>
                </forge-tab>
              `
            )}
          </forge-tab-bar>
          ${map(
            TOOL_PANEL_TOOLS,
            tool => html`<forge-tooltip type="label" placement="left" anchor=${`${tool}-tab`}>${TOOL_PANEL_TOOL_LABELS[tool]}</forge-tooltip>`
          )}
        </div>
      </forge-card>
    `;
  }

  #renderColumnTree(): TemplateResult | typeof nothing {
    const table = this.tableElement;
    if (!table) {
      return nothing;
    }
    const fullTree = this.#getColumnTree();
    const tree = filterColumnTree(fullTree, this._columnSearch);
    const hasGroups = fullTree.some(node => node.children.length > 0);
    const hideableLeaves = fullTree.flatMap(getLeafNodes).filter(({ hideable }) => hideable);
    const visibleCount = hideableLeaves.filter(({ id }) => table.columnVisibility[id] !== false).length;
    return html`
      <forge-tab-panel class="column-panel" for="columns-tab">
        <div class=${hasGroups ? 'column-panel-content' : 'column-panel-content no-groups'}>
          <div class="column-toolbar">
            <forge-checkbox
              class="select-all"
              dense
              aria-label="Select all columns"
              .checked=${live(!!hideableLeaves.length && visibleCount === hideableLeaves.length)}
              .indeterminate=${live(visibleCount > 0 && visibleCount < hideableLeaves.length)}
              ?disabled=${!hideableLeaves.length}
              @change=${(evt: Event) => this.#onSelectAllColumns(hideableLeaves, (evt.target as HTMLInputElement).checked)}>
            </forge-checkbox>
            <forge-text-field class="column-search" dense show-clear label-position="none">
              <forge-icon slot="start" name="search"></forge-icon>
              <label for="column-search-input">Search columns</label>
              <input id="column-search-input" type="text" placeholder="Search columns" @input=${this.#onColumnSearch} />
            </forge-text-field>
          </div>
          <forge-tree
            class="column-tree"
            mode="multiple"
            dense
            ?reorderable=${!this._columnSearch.trim()}
            aria-label="Columns"
            @forge-tree-item-select=${this.#onColumnSelect}
            @forge-tree-item-reorder=${this.#onColumnReorder}>
            ${repeat(
              tree,
              node => node.id,
              node => this.#renderColumnNode(node, table)
            )}
          </forge-tree>
          ${this.#renderSorting(table, fullTree)}
        </div>
      </forge-tab-panel>
    `;
  }

  #renderSorting(table: DataTableElement<any>, tree: readonly ColumnTreeNode[]): TemplateResult | typeof nothing {
    const sortableNodes = tree.flatMap(getLeafNodes).filter(({ sortable }) => sortable);
    if (!table.sortable || !sortableNodes.length) {
      return nothing;
    }
    const nodesById = new Map(sortableNodes.map(node => [node.id, node]));
    const sorted = table.sorting.flatMap(({ id, desc }) => {
      const node = nodesById.get(id);
      return node ? [{ node, desc }] : [];
    });
    const sortedIds = new Set(sorted.map(({ node }) => node.id));
    const available = sortableNodes.filter(({ id }) => !sortedIds.has(id));
    const maxCount = table.multiSort ? (table.maxMultiSortColCount ?? Number.POSITIVE_INFINITY) : 1;
    return html`
      <div class="sorting" role="group" aria-labelledby="sorting-heading">
        <div class="sorting-heading" id="sorting-heading">Sorting</div>
        ${sorted.length
          ? html`
              <ol class="sort-list" aria-labelledby="sorting-heading">
                ${repeat(
                  sorted,
                  ({ node }) => node.id,
                  ({ node, desc }, index) => this.#renderSortItem(node, desc, index)
                )}
              </ol>
            `
          : nothing}
        <forge-button id="add-sort-button" class="add-sort" variant="text" dense ?disabled=${!available.length || sorted.length >= maxCount}>
          <forge-icon slot="start" name="add"></forge-icon>
          Add column
        </forge-button>
        <forge-dropdown-menu dense trigger="add-sort-button">
          ${repeat(
            available,
            ({ id }) => id,
            ({ id, label }) => html`
              <forge-dropdown-menu-item .value=${id} @forge-dropdown-menu-item-select=${this.#onAddSort}>${label}</forge-dropdown-menu-item>
            `
          )}
        </forge-dropdown-menu>
      </div>
    `;
  }

  #renderSortItem(node: ColumnTreeNode, desc: boolean, index: number): TemplateResult {
    const direction = desc ? 'descending' : 'ascending';
    const otherDirection = desc ? 'ascending' : 'descending';
    return html`
      <li class="sort-item">
        <span class="sort-label">${node.label}</span>
        <forge-icon-button
          id=${`sort-direction-${index}`}
          density="small"
          shape="squared"
          aria-label=${`${node.label}: sorted ${direction}. Sort ${otherDirection}`}
          @click=${() => this.#onToggleSortDirection(node.id)}>
          <forge-icon .name=${desc ? 'arrow_downward' : 'arrow_upward'}></forge-icon>
        </forge-icon-button>
        <forge-tooltip placement="top">${desc ? 'Descending' : 'Ascending'}</forge-tooltip>
        <forge-icon-button
          id=${`sort-clear-${index}`}
          density="small"
          shape="squared"
          aria-label=${`Clear ${node.label} sort`}
          @click=${() => this.#onClearSort(node.id)}>
          <forge-icon name="close"></forge-icon>
        </forge-icon-button>
        <forge-tooltip placement="top">Clear sort</forge-tooltip>
      </li>
    `;
  }

  #renderColumnNode(node: ColumnTreeNode, table: DataTableElement<any>): TemplateResult {
    if (!node.children.length) {
      return html`
        <forge-tree-item .value=${node.id} .selected=${live(table.columnVisibility[node.id] !== false)} ?disabled=${!node.hideable}>
          ${node.label}
        </forge-tree-item>
      `;
    }
    return html`
      <forge-tree-item .value=${node.id} ?disabled=${!node.hideable} open>
        ${node.label}
        ${repeat(
          node.children,
          child => child.id,
          child => this.#renderColumnNode(child, table)
        )}
      </forge-tree-item>
    `;
  }

  #getColumnTree(): ColumnTreeNode[] {
    const table = this.tableElement;
    return table ? buildColumnTree(table.columns, table.columnOrder) : [];
  }

  #onToggleSortDirection(id: string): void {
    const table = this.tableElement;
    table?.setSorting(table.sorting.map(sort => (sort.id === id ? { ...sort, desc: !sort.desc } : sort)));
  }

  #onClearSort(id: string): void {
    const table = this.tableElement;
    table?.setSorting(table.sorting.filter(sort => sort.id !== id));
  }

  #onAddSort = (evt: CustomEvent<IDropdownMenuItemSelectEventData>): void => {
    const table = this.tableElement;
    const id = String(evt.detail.value);
    if (table && !table.sorting.some(sort => sort.id === id)) {
      table.setSorting([...table.sorting, { id, desc: false }]);
    }
  };

  #onColumnSearch = (evt: Event): void => {
    this._columnSearch = (evt.target as HTMLInputElement).value;
  };

  #onSelectAllColumns(leaves: readonly ColumnTreeNode[], selected: boolean): void {
    const table = this.tableElement;
    if (!table) {
      return;
    }
    leaves.forEach(({ id }) => (selected ? table.showColumn(id) : table.hideColumn(id)));
    this.requestUpdate();
  }

  #onColumnSelect = (evt: CustomEvent<unknown>): void => {
    const table = this.tableElement;
    const item = evt.target as TreeItemComponent;
    const node = findColumnTreeNode(this.#getColumnTree(), String(evt.detail));
    if (!table || !node) {
      return;
    }
    getLeafNodes(node).forEach(({ id }) => (item.selected ? table.showColumn(id) : table.hideColumn(id)));
    this.requestUpdate();
  };

  #onColumnReorder = async (evt: CustomEvent<ITreeItemReorderEventData>): Promise<void> => {
    evt.preventDefault();
    const table = this.tableElement;
    const { item, parent, previousParent } = evt.detail;
    if (!table) {
      return;
    }
    const tree = this.#getColumnTree();
    const getParentId = (element: Element): string | undefined => (element === evt.currentTarget ? undefined : String((element as TreeItemComponent).value));
    const parentId = getParentId(parent);
    const previousParentId = getParentId(previousParent);
    const id = String(item.value);
    const siblings = (previousParentId === undefined ? tree : (findColumnTreeNode(tree, previousParentId)?.children ?? [])).map(node => node.id);

    let index = evt.detail.index;
    if (parent !== previousParent) {
      if (parentId === undefined || !siblings.includes(parentId)) {
        return;
      }
      index = siblings.indexOf(parentId);
    }

    const ids = getColumnTreeIds(moveColumnTreeNode(tree, previousParentId, id, index));
    const treeIds = new Set(ids);
    const hadFocus = item.matches(':focus-within');
    table.setColumnOrder([...table.columnOrder.filter(columnId => !treeIds.has(columnId)), ...ids]);
    if (hadFocus) {
      await this.updateComplete;
      item.focus();
    }
  };

  #observe(table: DataTableElement<any> | null): void {
    if (this.#observedTable) {
      releaseTableFeatures(this.#observedTable, this);
    }
    this.#observedTable?.removeEventListener(COLUMNS_CHANGE_EVENT, this.#onTableColumnsChange);
    this.#observedTable?.removeEventListener(COLUMN_VISIBILITY_EVENT, this.#onTableColumnsChange);
    this.#observedTable?.removeEventListener(COLUMN_ORDER_EVENT, this.#onTableColumnsChange);
    this.#observedTable?.removeEventListener(SORT_EVENT, this.#onTableColumnsChange);
    this.#observedTable?.removeEventListener(SORT_CONFIG_CHANGE_EVENT, this.#onTableColumnsChange);
    this.#observedTable = table ?? undefined;
    table?.addEventListener(COLUMNS_CHANGE_EVENT, this.#onTableColumnsChange);
    table?.addEventListener(COLUMN_VISIBILITY_EVENT, this.#onTableColumnsChange);
    table?.addEventListener(COLUMN_ORDER_EVENT, this.#onTableColumnsChange);
    table?.addEventListener(SORT_EVENT, this.#onTableColumnsChange);
    table?.addEventListener(SORT_CONFIG_CHANGE_EVENT, this.#onTableColumnsChange);
    if (table) {
      requestTableFeatures(table, this, ['visibility', 'ordering']);
    }
  }

  #onTableColumnsChange = (): void => this.requestUpdate();

  #findTable(): DataTableElement<any> | null {
    if (!this.table) {
      return null;
    }
    const root = this.getRootNode() as Document | ShadowRoot;
    return (root.getElementById?.(this.table) as DataTableElement<any> | null) ?? null;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    /** @internal */
    [TOOL_PANEL_TAG_NAME]: ToolPanelElement;
  }
}
