import type { ColumnVisibilityState } from '@tanstack/lit-table';
import { IconRegistry } from '@tylertech/forge';
import type { IDropdownMenuItemSelectEventData } from '@tylertech/forge/dropdown-menu';
import {
  tylIconCheckboxMultipleMarked,
  tylIconExport,
  tylIconFilterList,
  tylIconRefresh,
  tylIconSearch,
  tylIconViewColumn,
  tylIconPrint,
  tylIconTools
} from '@tylertech/tyler-icons';
import { html, LitElement, nothing, type PropertyValues, type TemplateResult, unsafeCSS } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { map } from 'lit/directives/map.js';
import { repeat } from 'lit/directives/repeat.js';
import { getAllLeafColumns, resolveColumnId } from '../data-table/columns/column-utils.js';
import type { DataTableElement } from '../data-table/data-table.js';
import { releaseTableFeatures, requestTableFeatures } from '../data-table/features/feature-requests.js';
import { TOOL_PANEL_TAG_NAME } from '../tool-panel/constants.js';
import type { ToolPanelElement } from '../tool-panel/tool-panel.js';
import type { ToolbarFeature } from './constants.js';
import { TOOLBAR_FEATURE_ICONS, TOOLBAR_FEATURE_LABELS, TOOLBAR_TAG_NAME } from './constants.js';

import '@tylertech/forge/divider';
import '@tylertech/forge/dropdown-menu';
import '@tylertech/forge/dropdown-menu/dropdown-menu-item';
import '@tylertech/forge/dropdown-menu/dropdown-menu-item-checkbox';
import '@tylertech/forge/icon';
import '@tylertech/forge/icon-button';

import styles from './toolbar.scss';

const TOGGLE_FEATURES: ReadonlySet<ToolbarFeature> = new Set(['select', 'filter', 'tools']);
const MENU_FEATURES: ReadonlySet<ToolbarFeature> = new Set(['columns']);
const COLUMN_VISIBILITY_EVENT = 'forge-data-table-column-visibility';

interface ColumnOption {
  id: string;
  label: string;
  visible: boolean;
}

/**
 * A toolbar for a `forge-data-table`.
 *
 * Shows how many rows are selected, offers a menu to show and hide the table's columns, a button that shows and hides the table's tool panel, and provides slots for a title and extra actions.
 * Connect a data table by setting `table` to its id, or by assigning the element to `tableElement`.
 *
 * @tag forge-data-table-toolbar
 *
 * @slot title - The table's title.
 */
@customElement(TOOLBAR_TAG_NAME)
export class ToolbarElement extends LitElement {
  static {
    IconRegistry.define([
      tylIconExport,
      tylIconFilterList,
      tylIconSearch,
      tylIconCheckboxMultipleMarked,
      tylIconPrint,
      tylIconRefresh,
      tylIconViewColumn,
      tylIconTools
    ]);
  }

  public static override styles = unsafeCSS(styles);

  /**
   * The id of the data table that the toolbar controls. The table is looked up in the same root as the toolbar and assigned to `tableElement`.
   */
  @property()
  public table: string | undefined;

  /**
   * The data table that the toolbar controls. Set by `table`, or assign it directly.
   */
  @property({ attribute: false })
  public tableElement: DataTableElement<any> | null = null;

  @property({ attribute: 'features', converter: value => (value ? value.split(',').map(v => v.trim()) : []) })
  public features: ToolbarFeature[] = [];

  #observedTable: DataTableElement<any> | undefined;
  #labelledTable: DataTableElement<any> | undefined;
  #titleElements: Element[] = [];

  #onTableChange = (): void => this.requestUpdate();

  public override connectedCallback(): void {
    super.connectedCallback();
    this.#observe(this.tableElement);
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observe(null);
  }

  public willUpdate(changedProperties: PropertyValues<this>): void {
    if (!this.isConnected) {
      return;
    }
    const elementAssigned = changedProperties.has('tableElement') && this.tableElement !== null;
    if (changedProperties.has('table') && !elementAssigned) {
      this.tableElement = this.#findTable();
    }
    if (changedProperties.has('tableElement') || this.tableElement !== this.#observedTable) {
      this.#observe(this.tableElement);
    } else if (changedProperties.has('features')) {
      this.#requestFeatures();
    }
  }

  public render(): TemplateResult {
    return html`
      <div class="forge-table-toolbar">
        <div class="title">
          <slot name="title" @slotchange=${this.#onTitleSlotChange}></slot>
        </div>
        <div class="end">
          ${map(
            this.features,
            feature => html`
              <forge-icon-button
                id=${this.#getButtonId(feature)}
                shape="squared"
                ?toggle=${TOGGLE_FEATURES.has(feature)}
                .on=${this.#isFeatureOn(feature)}
                @click=${() => this.#onFeatureClick(feature)}
                @forge-icon-button-toggle=${(evt: CustomEvent<boolean>) => this.#onFeatureToggle(feature, evt)}>
                <forge-icon .name="${TOOLBAR_FEATURE_ICONS[feature]}"></forge-icon>
                ${TOGGLE_FEATURES.has(feature) ? html`<forge-icon slot="on" .name="${TOOLBAR_FEATURE_ICONS[feature]}"></forge-icon>` : nothing}
              </forge-icon-button>
              <forge-tooltip type="label" placement="top"> ${TOOLBAR_FEATURE_LABELS[feature]} </forge-tooltip>
              ${this.#renderMenu(feature)}
            `
          )}
        </div>
      </div>
    `;
  }

  #getButtonId(feature: ToolbarFeature): string {
    return `${feature}-button`;
  }

  #renderMenu(feature: ToolbarFeature): TemplateResult | typeof nothing {
    if (!MENU_FEATURES.has(feature)) {
      return nothing;
    }
    return html`
      <forge-dropdown-menu dense trigger=${this.#getButtonId(feature)} @toggle=${this.#onMenuToggle}>${this.#renderMenuItems(feature)}</forge-dropdown-menu>
    `;
  }

  #renderMenuItems(feature: ToolbarFeature): TemplateResult | typeof nothing {
    if (feature === 'columns') {
      const options = this.#getColumnOptions();
      return html`
        <forge-dropdown-menu-item ?disabled=${options.every(({ visible }) => visible)} @forge-dropdown-menu-item-select=${this.#onShowAllSelect}>
          Show all
        </forge-dropdown-menu-item>
        <forge-divider></forge-divider>
        ${repeat(
          options,
          ({ id }) => id,
          ({ id, label, visible }) => html`
            <forge-dropdown-menu-item-checkbox .value=${id} .checked=${live(visible)} @forge-dropdown-menu-item-select=${this.#onColumnSelect}>
              ${label}
            </forge-dropdown-menu-item-checkbox>
          `
        )}
      `;
    }
    return nothing;
  }

  #onFeatureClick(feature: ToolbarFeature): void {
    if (feature === 'export') {
      this.tableElement?.exportToCsv();
    } else if (feature === 'print') {
      this.tableElement?.print();
    } else if (feature === 'reload') {
      this.tableElement?.reload();
    }
  }

  #isFeatureOn(feature: ToolbarFeature): boolean {
    if (!this.tableElement) {
      return false;
    }
    if (feature === 'select') {
      return this.tableElement.rowSelection !== 'off';
    }
    if (feature === 'tools') {
      const toolPanel = this.#findToolPanel();
      return !!toolPanel && !toolPanel.hidden;
    }
    return feature === 'filter' && this.tableElement.filterable;
  }

  #findToolPanel(): ToolPanelElement | undefined {
    const { tableElement } = this;
    if (!tableElement) {
      return undefined;
    }
    const root = this.getRootNode() as Document | ShadowRoot;
    const toolPanels = Array.from(root.querySelectorAll<ToolPanelElement>(TOOL_PANEL_TAG_NAME));
    return toolPanels.find(({ tableElement: panelTable, table }) => panelTable === tableElement || (!!table && table === tableElement.id));
  }

  #onFeatureToggle(feature: ToolbarFeature, evt: CustomEvent<boolean>): void {
    if (!this.tableElement) {
      return;
    }
    if (feature === 'select') {
      this.tableElement.rowSelection = evt.detail ? 'multiple' : 'off';
    } else if (feature === 'filter') {
      this.tableElement.filterable = evt.detail;
    } else if (feature === 'tools') {
      const toolPanel = this.#findToolPanel();
      if (toolPanel) {
        toolPanel.hidden = !evt.detail;
      }
    }
    this.requestUpdate();
  }

  #getColumnOptions(): ColumnOption[] {
    const { tableElement: table } = this;
    if (!table) {
      return [];
    }

    const visibility: ColumnVisibilityState = table.columnVisibility;
    return getAllLeafColumns(table.columns)
      .filter(({ column }) => column.hideable !== false)
      .map(({ column, indexPath }) => {
        const id = resolveColumnId(column, indexPath);
        return { id, label: column.header || id, visible: visibility[id] !== false };
      });
  }

  #findTable(): DataTableElement<any> | null {
    if (!this.table) {
      return null;
    }
    const root = this.getRootNode() as Document | ShadowRoot;
    return root.getElementById?.(this.table) as DataTableElement<any> | null;
  }

  #observe(table: DataTableElement<any> | null): void {
    this.#observedTable?.removeEventListener(COLUMN_VISIBILITY_EVENT, this.#onTableChange);
    if (this.#observedTable) {
      releaseTableFeatures(this.#observedTable, this);
    }
    this.#observedTable = table ?? undefined;
    table?.addEventListener(COLUMN_VISIBILITY_EVENT, this.#onTableChange);
    this.#requestFeatures();
    this.#labelTable(table);
  }

  /**
   * The columns menu shows and hides columns, so the table needs column visibility for it.
   */
  #requestFeatures(): void {
    if (this.#observedTable) {
      requestTableFeatures(this.#observedTable, this, this.features.includes('columns') ? ['visibility'] : []);
    }
  }

  #labelTable(table: DataTableElement<any> | null): void {
    const previousTitleElements = this.#titleElements;
    if (this.#labelledTable) {
      this.#setLabelledBy(this.#labelledTable, this.#withoutElements(this.#labelledTable, previousTitleElements));
    }
    this.#labelledTable = table ?? undefined;
    this.#titleElements = table ? Array.from(this.children).filter(({ slot }) => slot === 'title') : [];
    if (table) {
      this.#setLabelledBy(table, [...this.#withoutElements(table, previousTitleElements), ...this.#titleElements]);
    }
  }

  #withoutElements(table: DataTableElement<any>, elements: readonly Element[]): Element[] {
    return (table.ariaLabelledByElements ?? []).filter(element => !elements.includes(element));
  }

  #setLabelledBy(table: DataTableElement<any>, elements: Element[]): void {
    table.ariaLabelledByElements = elements.length ? elements : null;
  }

  #onTitleSlotChange = (): void => this.#labelTable(this.#labelledTable ?? null);

  #onMenuToggle = (evt: ToggleEvent): void => {
    if (evt.newState === 'open') {
      this.requestUpdate();
    }
  };

  #onShowAllSelect = (evt: CustomEvent<IDropdownMenuItemSelectEventData>): void => {
    evt.preventDefault();
    this.#getColumnOptions()
      .filter(({ visible }) => !visible)
      .forEach(({ id }) => this.tableElement?.showColumn(id));
  };

  #onColumnSelect = (evt: CustomEvent<IDropdownMenuItemSelectEventData>): void => {
    evt.preventDefault();
    const { value, checked } = evt.detail;
    if (checked) {
      this.tableElement?.showColumn(value as string);
    } else {
      this.tableElement?.hideColumn(value as string);
    }
  };
}

declare global {
  interface HTMLElementTagNameMap {
    [TOOLBAR_TAG_NAME]: ToolbarElement;
  }
}
