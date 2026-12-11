import { addClass, removeAllChildren, removeClass } from '@tylertech/forge-core';
import { BaseAdapter, IBaseAdapter } from '../core/base/base-adapter.js';
import { ITableComponent } from './table.js';
import { TABLE_CONSTANTS } from './table-constants.js';
import { TableUtils } from './table-utils.js';
import {
  CellAlign,
  ITableAriaRelationships,
  ITableConfiguration,
  SortDirection,
  TableHeaderSelectAllTemplate,
  TableViewTemplate,
  TableSelectTooltipCallback
} from './types.js';
import { TableRow } from './table-row.js';

export interface ITableAdapter extends IBaseAdapter {
  initialize: () => void;
  setAriaRelationships: (relationships: ITableAriaRelationships) => void;
  getTableElement: () => HTMLTableElement;
  createTable: (configuration: ITableConfiguration) => void;
  recreateTableBody: (configuration: ITableConfiguration) => void;
  recreateTableFoot: (configuration: ITableConfiguration) => void;
  setSelectedRows: (tableElement: HTMLTableElement, key: string[], data: any[], selectedRows: any[], preserveExisting?: boolean) => void;
  clearSelectedRows: (tableElement: HTMLTableElement) => void;
  updateSelectedState: (rowElement: HTMLTableRowElement, isSelected: boolean) => void;
  updateSelectAllState: (tableElement: HTMLTableElement, isAllSelected: boolean, isIndeterminate?: boolean) => void;
  setSortedColumn: (tableElement: HTMLTableElement, columnIndex: number, sortDirection: SortDirection) => void;
  removeColumnSort: (tableElement: HTMLTableElement, columnIndex: number) => void;
  setSortDirection: (tableElement: HTMLTableElement, columnIndex: number, sortDirection: SortDirection) => void;
  setSelectColumnVisibility: (
    tableElement: HTMLTableElement,
    dense: boolean,
    isVisible: boolean,
    selectListener: (evt: Event) => void,
    selectAllListener?: (evt: Event) => void,
    selectAllTemplate?: TableHeaderSelectAllTemplate | null,
    selectCheckboxAlignment?: CellAlign,
    data?: TableRow[],
    tooltipSelect?: string | TableSelectTooltipCallback,
    tooltipSelectAll?: string
  ) => void;
  setDense: (tableElement: HTMLTableElement, isDense: boolean) => void;
  setRoomy(tableElement: HTMLTableElement, isRoomy: boolean): void;
  setResizable: (configuration: ITableConfiguration) => void;
  setSelectAllVisibility: (
    tableElement: HTMLTableElement,
    dense: boolean,
    isVisible: boolean,
    listener: ((evt: Event) => void) | null,
    selectAllTemplate: TableHeaderSelectAllTemplate | null,
    selectCheckboxAlignment?: CellAlign,
    tooltipSelectAll?: string
  ) => void;
  setFilterRow: (configuration: ITableConfiguration) => void;
  expandRow(configuration: ITableConfiguration, rowIndex: number, template: TableViewTemplate): Promise<void>;
  collapseRow(configuration: ITableConfiguration, rowIndex: number): Promise<void>;
  isRowExpanded(configuration: ITableConfiguration, rowIndex: number): boolean;
  setFixedHeaders(configuration: ITableConfiguration): void;
  setTableLayoutType(configuration: ITableConfiguration): void;
  setWrapContentState(configuration: ITableConfiguration): void;
  addDocumentListener(type: string, listener: (evt: MouseEvent) => void): void;
  removeDocumentListener(type: string, listener: (evt: MouseEvent) => void): void;
  normalizeColumnWidths(configuration: ITableConfiguration): void;
  setResizeColumnVisibility(configuration: ITableConfiguration, columnIndex: number, isVisible: boolean): void;
  addTableClass(classes: string | string[]): void;
  removeTableClass(classes: string | string[]): void;
  setRowClickListeners(
    tableElement: HTMLTableElement,
    allowClick: boolean,
    clickListener: (evt: Event) => void,
    doubleClickListener: (evt: Event) => void
  ): void;
  setRowClickAttributes(tableElement: HTMLTableElement, allowClick: boolean): void;
}

/**
 * Provides facilities for interacting with the internal DOM of `TableComponent`.
 */
export class TableAdapter extends BaseAdapter<ITableComponent> implements ITableAdapter {
  private _tableElement: HTMLTableElement;
  private _filterListenerController = new AbortController();

  constructor(component: ITableComponent) {
    super(component);
  }

  public initialize(): void {
    if (!this._tableElement) {
      this._tableElement = document.createElement('table');
      this._tableElement.classList.add(TABLE_CONSTANTS.classes.TABLE);

      if (this._component.children.length) {
        removeAllChildren(this._component);
      }

      this._component.appendChild(this._tableElement);
    }
  }

  public getTableElement(): HTMLTableElement {
    if (!this._tableElement) {
      this.initialize();
    }
    return this._tableElement;
  }

  public createTable(configuration: ITableConfiguration): void {
    this._resetFilterListeners();
    return TableUtils.createTable(configuration, this._filterListenerController.signal);
  }

  public recreateTableBody(configuration: ITableConfiguration): void {
    TableUtils.recreateTableBody(configuration);
  }

  public recreateTableFoot(configuration: ITableConfiguration): void {
    TableUtils.recreateTableFoot(configuration);
  }

  public setSelectedRows(tableElement: HTMLTableElement, key: string[], data: any[], selectedRows: any[], preserveExisting: boolean = false): void {
    TableUtils.setSelectedRows(tableElement, key, data, selectedRows, preserveExisting);
  }

  public clearSelectedRows(tableElement: HTMLTableElement): void {
    TableUtils.clearSelectedRows(tableElement);
  }

  public updateSelectedState(rowElement: HTMLTableRowElement, isSelected: boolean): void {
    TableUtils.updateSelectedState(rowElement, isSelected);
  }

  public updateSelectAllState(tableElement: HTMLTableElement, isAllSelected: boolean, isIndeterminate?: boolean): void {
    TableUtils.updateSelectAllState(tableElement, isAllSelected, isIndeterminate);
  }

  public setSortedColumn(tableElement: HTMLTableElement, columnIndex: number, sortDirection: SortDirection): void {
    TableUtils.setSortedColumn(tableElement, columnIndex, sortDirection);
  }

  public removeColumnSort(tableElement: HTMLTableElement, columnIndex: number): void {
    TableUtils.removeColumnSort(tableElement, columnIndex);
  }

  public setSortDirection(tableElement: HTMLTableElement, columnIndex: number, sortDirection: SortDirection): void {
    TableUtils.setSortDirection(tableElement, columnIndex, sortDirection);
  }

  public setSelectColumnVisibility(
    tableElement: HTMLTableElement,
    dense: boolean,
    isVisible: boolean,
    selectListener: (evt: Event) => void,
    selectAllListener?: (evt: Event) => void,
    selectAllTemplate?: TableHeaderSelectAllTemplate | null,
    selectCheckboxAlignment?: CellAlign,
    data?: TableRow[],
    tooltipSelect?: string | TableSelectTooltipCallback,
    tooltipSelectAll?: string
  ): void {
    TableUtils.setSelectColumnVisibility(
      tableElement,
      dense,
      isVisible,
      selectListener,
      selectAllListener || null,
      selectAllTemplate || null,
      selectCheckboxAlignment || null,
      data || [],
      tooltipSelect || null,
      tooltipSelectAll || null
    );
  }

  public setDense(tableElement: HTMLTableElement, isDense: boolean): void {
    TableUtils.setDenseState(tableElement, isDense);
  }

  public setRoomy(tableElement: HTMLTableElement, isRoomy: boolean): void {
    TableUtils.setRoomyState(tableElement, isRoomy);
  }

  public setResizable(configuration: ITableConfiguration): void {
    TableUtils.setResizable(configuration);
  }

  public setSelectAllVisibility(
    tableElement: HTMLTableElement,
    dense: boolean,
    isVisible: boolean,
    listener: ((evt: Event) => void) | null,
    selectAllTemplate: TableHeaderSelectAllTemplate | null,
    selectCheckboxAlignment?: CellAlign,
    tooltipSelectAll: string | null = null
  ): void {
    TableUtils.setSelectAllVisibility(tableElement, dense, isVisible, listener, selectAllTemplate, selectCheckboxAlignment || null, tooltipSelectAll || null);
  }

  public setFilterRow(configuration: ITableConfiguration): void {
    this._resetFilterListeners();
    TableUtils.setFilterRow(configuration, this._filterListenerController.signal);
  }

  public expandRow(configuration: ITableConfiguration, rowIndex: number, template: TableViewTemplate): Promise<void> {
    return TableUtils.expandRow(configuration, rowIndex, template);
  }

  public collapseRow(configuration: ITableConfiguration, rowIndex: number): Promise<void> {
    return TableUtils.collapseRow(configuration, rowIndex);
  }

  public isRowExpanded(configuration: ITableConfiguration, rowIndex: number): boolean {
    return TableUtils.isRowExpanded(configuration, rowIndex);
  }

  public setFixedHeaders(configuration: ITableConfiguration): void {
    TableUtils.setFixedHeaders(configuration);
  }

  public setTableLayoutType(configuration: ITableConfiguration): void {
    TableUtils.setLayoutType(configuration);
  }

  public setWrapContentState(configuration: ITableConfiguration): void {
    TableUtils.setWrapContentState(configuration.tableElement, configuration.wrapContent);
  }

  public addDocumentListener(type: string, listener: (evt: MouseEvent) => void): void {
    TableUtils.getOwnerDocument(this._component).addEventListener(type, listener);
  }

  public removeDocumentListener(type: string, listener: (evt: MouseEvent) => void): void {
    TableUtils.getOwnerDocument(this._component).removeEventListener(type, listener);
  }

  public normalizeColumnWidths(configuration: ITableConfiguration): void {
    TableUtils.normalizeColumnWidths(configuration);
  }

  public setResizeColumnVisibility(configuration: ITableConfiguration, columnIndex: number, isVisible: boolean): void {
    TableUtils.setColumnResizeIndicatorVisibility(configuration, columnIndex, isVisible);
  }

  public addTableClass(classes: string | string[]): void {
    addClass(classes, this._tableElement);
  }

  public removeTableClass(classes: string | string[]): void {
    removeClass(classes, this._tableElement);
  }

  public setRowClickListeners(
    tableElement: HTMLTableElement,
    allowClick: boolean,
    clickListener: (evt: Event) => void,
    doubleClickListener: (evt: Event) => void
  ): void {
    TableUtils.setRowClickListeners(tableElement, allowClick, clickListener, doubleClickListener);
  }

  public setRowClickAttributes(tableElement: HTMLTableElement, allowClick: boolean): void {
    TableUtils.setRowClickAttributes(tableElement, allowClick);
  }

  public setAriaRelationships({ label, labelledBy, describedBy, labelledByElements, describedByElements }: ITableAriaRelationships): void {
    const tableElement = this._tableElement;
    if (!tableElement) {
      return;
    }

    tableElement.ariaLabelledByElements = null;
    tableElement.removeAttribute('aria-label');
    const labelledByIds = toIdList(labelledBy);
    if (labelledByElements?.length) {
      tableElement.ariaLabelledByElements = labelledByElements;
    } else if (labelledByIds) {
      tableElement.setAttribute('aria-labelledby', labelledByIds);
    } else if (label) {
      tableElement.setAttribute('aria-label', label);
    }

    tableElement.ariaDescribedByElements = null;
    const describedByIds = toIdList(describedBy);
    if (describedByElements?.length) {
      tableElement.ariaDescribedByElements = describedByElements;
    } else if (describedByIds) {
      tableElement.setAttribute('aria-describedby', describedByIds);
    }
  }

  private _resetFilterListeners(): void {
    this._filterListenerController.abort();
    this._filterListenerController = new AbortController();
  }
}

/** Joins one or more ids into a space-separated id reference list, or returns `null` when there are none. */
function toIdList(ids: string | string[] | null): string | null {
  const list = (Array.isArray(ids) ? ids : (ids ?? '').split(/\s+/)).filter(Boolean);
  return list.length ? list.join(' ') : null;
}
