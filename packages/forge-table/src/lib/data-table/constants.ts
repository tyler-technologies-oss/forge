import type { CellSelectionDirection } from '@tanstack/lit-table';
import type { DataTableDef } from './types.js';

export const SELECT_COLUMN_ID = 'SELECT_COLUMN_ID';
export const EXPANDER_COLUMN_ID = 'EXPANDER_COLUMN_ID';
export const GROUPS_COLUMN_ID = 'GROUPS_COLUMN_ID';
export const GROUPS_COLUMN_HEADER = 'Groups';

export const DEFAULT_COLUMN_WIDTH = 172;
export const SELECT_COLUMN_WIDTH = 40;
export const EXPANDER_COLUMN_WIDTH = 48;
export const EXPANDED_SLOT_PREFIX = 'expanded:row-';
export const EXPANDER_COLUMN_LABEL = 'Toggle row expansion';
export const GROUPS_COLUMN_WIDTH = 240;
export const GROUP_INDENT_WIDTH = 24;
export const DENSE_ROW_HEIGHT = 32;
export const DEFAULT_ROW_HEIGHT = 48;
export const VIRTUALIZER_OVERSCAN = 5;
export const COLUMN_VIRTUALIZER_OVERSCAN = 2;
export const DEFAULT_PAGE_SIZE = 25;
export const BUSY_SKELETON_ROW_COUNT = 10;
export const BUSY_DONE_ANNOUNCEMENT = 'Table finished loading';
export const PAGINATOR_SLOT_NAME = 'paginator';
export const PAGINATOR_SELECTOR = `:scope > forge-paginator[slot="${PAGINATOR_SLOT_NAME}"]`;

export const CELL_SELECTION_KEY_DIRECTIONS: Readonly<Record<string, CellSelectionDirection>> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right'
};

export const FILTER_FN_CHANGE_EVENT = 'forge-data-table-filter-fn-change';
export const GLOBAL_FILTER_EVENT = 'forge-data-table-global-filter';
export const GLOBAL_FILTER_FN_CHANGE_EVENT = 'forge-data-table-global-filter-fn-change';
export const COLUMNS_CHANGE_EVENT = 'forge-data-table-columns-change';
export const COLUMN_VISIBILITY_EVENT = 'forge-data-table-column-visibility';
export const COLUMN_ORDER_EVENT = 'forge-data-table-column-order';
export const SORT_EVENT = 'forge-data-table-sort';
export const PAGINATION_EVENT = 'forge-data-table-pagination';
export const EXPAND_EVENT = 'forge-data-table-expand';
export const ROW_PINNING_EVENT = 'forge-data-table-row-pinning';
export const LOAD_ERROR_EVENT = 'forge-data-table-load-error';
export const SORT_CONFIG_CHANGE_EVENT = 'forge-data-table-sort-config-change';

export const AUTO_SCROLL_EDGE_SIZE = 32;
export const AUTO_SCROLL_MAX_SPEED = 24;

export const DATA_TABLE_DEF_KEYS = {
  data: true,
  loadData: true,
  columns: false,
  columnVisibility: false,
  columnOrder: false,
  resizable: false,
  hideable: false,
  pinnable: false,
  groupable: false,
  renamable: false,
  sortable: false,
  multiSort: false,
  maxMultiSortColCount: true,
  multiSortRemove: false,
  sortDescFirst: true,
  multiSortKey: false,
  filterable: false,
  filterFromLeafRows: false,
  maxLeafRowFilterDepth: true,
  filter: true,
  facetSource: true,
  manual: false,
  aggregates: true,
  rowCount: true,
  getRowId: true,
  striped: false,
  hover: false,
  dense: false,
  bordered: false,
  rowSelection: false,
  subRowSelection: false,
  cellSelection: false,
  enableCellSelection: false,
  enableCellSpanning: false,
  reorderable: false,
  allowRowClick: false,
  alwaysShowExpanderColumn: false,
  grouping: false,
  singleGroupColumn: false,
  virtualized: false,
  memoizeRows: false,
  variableRowHeight: false,
  virtualizedColumns: false,
  paginate: false,
  paginateExpandedRows: false,
  keepPinnedRows: false,
  busy: false,
  stickyHeader: false,
  stickyFooter: false,
  getRowName: false,
  getSubRows: true,
  getRowHasDetail: true,
  getRowCanExpand: true,
  getRowCanPin: true,
  getRowDetail: true,
  getSelectionClipboardValue: false,
  onCellRender: true
} as const satisfies Record<keyof DataTableDef, boolean>;

export const COLUMN_REORDER_ANIMATION_DURATION = 250;
export const COLUMN_REORDER_ANIMATION_EASING = 'cubic-bezier(0.2, 0, 0, 1)';
export const COLUMN_REORDER_CELL_SELECTOR = '[data-column-id], [data-column-key]';
