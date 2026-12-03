import type { ColumnDef, RowSelectionType } from '../types.js';

export type FeatureName =
  | 'aggregation'
  | 'cellSelection'
  | 'cellSpanning'
  | 'expanding'
  | 'filtering'
  | 'grouping'
  | 'ordering'
  | 'pagination'
  | 'pinning'
  | 'resizing'
  | 'rowPinning'
  | 'rowSelection'
  | 'sizing'
  | 'sorting'
  | 'visibility';

/**
 * Every feature, in the order they are registered with TanStack: a feature comes after the ones it builds on.
 */
export const FEATURE_NAMES: ReadonlyArray<FeatureName> = [
  'cellSelection',
  'filtering',
  'grouping',
  'ordering',
  'pinning',
  'sizing',
  'resizing',
  'visibility',
  'aggregation',
  'expanding',
  'pagination',
  'rowPinning',
  'cellSpanning',
  'rowSelection',
  'sorting'
];

/**
 * The features every table registers, whatever it is configured to do.
 */
export const BASELINE_FEATURES: ReadonlyArray<FeatureName> = [];

/**
 * What the element is configured with, as far as it decides which features the table needs.
 */
export interface FeatureDemand {
  columns: ReadonlyArray<ColumnDef<any>>;
  sortable: boolean;
  filterable: boolean;
  resizable: boolean;
  hideable: boolean;
  pinnable: boolean;
  groupable: boolean;
  reorderable: boolean;
  cellSelection: boolean;
  paginate: boolean;
  singleGroupColumn: boolean;
  alwaysShowExpanderColumn: boolean;
  rowSelection: RowSelectionType;
  grouping: ReadonlyArray<string>;
  columnVisibility: Readonly<Record<string, boolean>>;
  columnOrder: ReadonlyArray<string>;
  columnFilters: ReadonlyArray<unknown>;
  hasGlobalFilter: boolean;
  hasGlobalFilterFns: boolean;
  hasFacetSource: boolean;
  hasAggregates: boolean;
  hasExpandableRowCallbacks: boolean;
  hasSlottedRowContent: boolean;
  rowPinning: Readonly<{ top: ReadonlyArray<string>; bottom: ReadonlyArray<string> }>;
  hasRowCanPin: boolean;
  virtualized?: boolean;
  virtualizedColumns?: boolean;
  requested?: ReadonlySet<FeatureName>;
}

function someColumn(columns: ReadonlyArray<ColumnDef<any>>, predicate: (column: ColumnDef<any>) => boolean): boolean {
  return columns.some(column => predicate(column) || (!!column.columns && someColumn(column.columns, predicate)));
}

function someLeafColumn(columns: ReadonlyArray<ColumnDef<any>>, predicate: (column: ColumnDef<any>) => boolean): boolean {
  return columns.some(column => (column.columns?.length ? someLeafColumn(column.columns, predicate) : predicate(column)));
}

/**
 * Whether any column can be resized: the table is `resizable`, or a column sets `resizable: true`.
 */
export const isResizingEnabled = (resizable: boolean, columns: ReadonlyArray<ColumnDef<any>>): boolean =>
  resizable || someColumn(columns, column => column.resizable === true);

/**
 * The features a table needs for the way it is configured, the baseline included.
 *
 * Prerequisites are added here, so the result can be handed to the registry as it is: resizing, pinning and column virtualization all need sizing, and grouped rows need expanding.
 */
export function getRequiredFeatures(demand: FeatureDemand): Set<FeatureName> {
  const features = new Set<FeatureName>(BASELINE_FEATURES);
  const add = (...names: FeatureName[]): void => names.forEach(name => features.add(name));
  const hasColumn = (predicate: (column: ColumnDef<any>) => boolean): boolean => someColumn(demand.columns, predicate);
  const hasLeaf = (predicate: (column: ColumnDef<any>) => boolean): boolean => someLeafColumn(demand.columns, predicate);

  demand.requested?.forEach(name => add(name));

  if (demand.sortable) {
    add('sorting');
  }

  if (
    demand.filterable ||
    demand.hasGlobalFilter ||
    demand.hasGlobalFilterFns ||
    demand.hasFacetSource ||
    demand.columnFilters.length > 0 ||
    hasColumn(column => column.filter !== undefined || !!column.facet || !!column.getUniqueValues)
  ) {
    add('filtering');
  }

  if (demand.grouping.length > 0 || demand.singleGroupColumn || hasLeaf(column => (column.groupable ?? demand.groupable) === true)) {
    add('grouping', 'expanding');
  }

  if (demand.hasAggregates || hasColumn(column => !!column.aggregate)) {
    add('aggregation');
  }

  if (demand.alwaysShowExpanderColumn || demand.hasExpandableRowCallbacks || demand.hasSlottedRowContent) {
    add('expanding');
  }

  if (demand.hasRowCanPin || demand.rowPinning.top.length > 0 || demand.rowPinning.bottom.length > 0) {
    add('rowPinning');
  }

  if (hasLeaf(column => !!column.spanRows || column.spanColumns !== undefined)) {
    add('cellSpanning');
  }

  if (demand.rowSelection !== 'off') {
    add('rowSelection');
  }

  if (demand.cellSelection) {
    add('cellSelection');
  }

  if (demand.paginate) {
    add('pagination');
  }

  if (isResizingEnabled(demand.resizable, demand.columns)) {
    add('resizing');
  }

  if (hasColumn(column => !!column.pin) || hasLeaf(column => (column.pinnable ?? demand.pinnable) === true)) {
    add('pinning');
  }

  if (
    demand.singleGroupColumn ||
    Object.values(demand.columnVisibility).some(visible => visible === false) ||
    hasLeaf(column => (column.hideable ?? demand.hideable) === true && column.hideable !== false)
  ) {
    add('visibility');
  }

  if (demand.reorderable || demand.columnOrder.length > 0 || demand.grouping.length > 0 || demand.singleGroupColumn) {
    add('ordering');
  }

  if (features.has('resizing') || features.has('pinning') || demand.virtualized || demand.virtualizedColumns) {
    add('sizing');
  }

  return features;
}

/**
 * The key a feature set is cached under in the registry.
 */
export const getFeatureSetKey = (features: ReadonlySet<FeatureName>): string => [...features].sort().join(',');

/**
 * Returns the union of two feature sets, or `current` itself when `next` adds nothing, so an unchanged set keeps its identity.
 */
export function mergeFeatureSets(current: ReadonlySet<FeatureName>, next: ReadonlySet<FeatureName>): ReadonlySet<FeatureName> {
  return [...next].every(name => current.has(name)) ? current : new Set([...current, ...next]);
}

/**
 * Whether two feature sets have the same members.
 */
export const isSameFeatureSet = (a: ReadonlySet<FeatureName>, b: ReadonlySet<FeatureName>): boolean => a.size === b.size && [...a].every(name => b.has(name));
