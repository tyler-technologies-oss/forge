import { describe, expect, it } from 'vitest';
import type { ColumnDef } from '../types.js';
import { BASELINE_FEATURES, getRequiredFeatures, mergeFeatureSets, type FeatureDemand, type FeatureName } from './feature-set.js';

const IDLE: FeatureDemand = {
  columns: [],
  sortable: false,
  filterable: false,
  resizable: false,
  hideable: false,
  pinnable: false,
  groupable: false,
  reorderable: false,
  cellSelection: false,
  paginate: false,
  singleGroupColumn: false,
  alwaysShowExpanderColumn: false,
  rowSelection: 'off',
  grouping: [],
  columnVisibility: {},
  columnOrder: [],
  columnFilters: [],
  hasGlobalFilter: false,
  hasGlobalFilterFns: false,
  hasFacetSource: false,
  hasAggregates: false,
  hasExpandableRowCallbacks: false,
  hasSlottedRowContent: false,
  rowPinning: { top: [], bottom: [] },
  hasRowCanPin: false
};

const required = (demand: Partial<FeatureDemand>): Set<FeatureName> => getRequiredFeatures({ ...IDLE, ...demand });
const optional = (demand: Partial<FeatureDemand>): FeatureName[] => [...required(demand)].filter(name => !BASELINE_FEATURES.includes(name)).sort();
const NAME_COLUMN: ColumnDef<any> = { header: 'Name', property: 'name' };

describe('getRequiredFeatures', () => {
  it('should require only the baseline when the table is not configured', () => {
    expect([...required({})].sort()).toEqual([...BASELINE_FEATURES].sort());
  });

  describe('filtering', () => {
    it.each<[string, Partial<FeatureDemand>]>([
      ['filterable is set', { filterable: true }],
      ['a global filter text is active', { hasGlobalFilter: true }],
      ['global filter functions are set', { hasGlobalFilterFns: true }],
      ['a facet source is set', { hasFacetSource: true }],
      ['a column filter is applied', { columnFilters: [{ id: 'name', value: 'a' }] }],
      ['a column sets filter', { columns: [{ header: 'Name', property: 'name', filter: 'includesString' }] }],
      ['a column sets facet', { columns: [{ header: 'Name', property: 'name', facet: true }] }],
      ['a column sets getUniqueValues', { columns: [{ header: 'Name', property: 'name', getUniqueValues: () => [] }] }],
      ['a column of a group sets filter', { columns: [{ header: 'Group', columns: [{ header: 'Name', property: 'name', filter: 'includesString' }] }] }]
    ])('should require filtering when %s', (_, demand) => {
      expect(required(demand).has('filtering')).toBe(true);
    });

    it('should not require filtering when nothing filters', () => {
      expect(required({ columns: [{ header: 'Name', property: 'name' }] }).has('filtering')).toBe(false);
    });
  });

  describe('grouping', () => {
    it.each<[string, Partial<FeatureDemand>]>([
      ['rows are grouped', { grouping: ['name'] }],
      ['singleGroupColumn is set', { singleGroupColumn: true }],
      ['a column is groupable', { columns: [{ header: 'Name', property: 'name', groupable: true }] }]
    ])('should require grouping and expanding when %s', (_, demand) => {
      const features = required(demand);
      expect(features.has('grouping')).toBe(true);
      expect(features.has('expanding')).toBe(true);
    });

    it('should require grouping when the table is groupable', () => {
      expect(required({ groupable: true, columns: [NAME_COLUMN] }).has('grouping')).toBe(true);
    });

    it('should not require grouping when every column opts out of a groupable table', () => {
      expect(required({ groupable: true, columns: [{ ...NAME_COLUMN, groupable: false }] }).has('grouping')).toBe(false);
    });

    it('should not require grouping when nothing groups', () => {
      expect(required({ columns: [{ header: 'Name', property: 'name' }] }).has('grouping')).toBe(false);
    });
  });

  it('should require aggregation for a column that aggregates or supplied aggregates', () => {
    expect(required({ columns: [{ header: 'Age', property: 'age', aggregate: 'sum' }] }).has('aggregation')).toBe(true);
    expect(required({ hasAggregates: true }).has('aggregation')).toBe(true);
    expect(required({}).has('aggregation')).toBe(false);
  });

  it.each<[string, Partial<FeatureDemand>]>([
    ['alwaysShowExpanderColumn is set', { alwaysShowExpanderColumn: true }],
    ['a row callback can expand rows', { hasExpandableRowCallbacks: true }],
    ['content is slotted into a row', { hasSlottedRowContent: true }]
  ])('should require expanding when %s', (_, demand) => {
    expect(required(demand).has('expanding')).toBe(true);
  });

  it.each<[string, Partial<FeatureDemand>]>([
    ['a row is pinned to the top', { rowPinning: { top: ['a'], bottom: [] } }],
    ['a row is pinned to the bottom', { rowPinning: { top: [], bottom: ['a'] } }],
    ['getRowCanPin is set', { hasRowCanPin: true }]
  ])('should require row pinning when %s', (_, demand) => {
    expect(required(demand).has('rowPinning')).toBe(true);
  });

  it.each<[string, ColumnDef<any>]>([
    ['a column merges rows', { id: 'a', header: 'A', property: 'a', spanRows: true }],
    ['a column spans columns', { id: 'a', header: 'A', property: 'a', spanColumns: 2 }],
    ['a column spans columns by function', { id: 'a', header: 'A', property: 'a', spanColumns: () => 2 }]
  ])('should require cell spanning when %s', (_, column) => {
    expect(required({ columns: [column] }).has('cellSpanning')).toBe(true);
  });

  it('should not require cell spanning when no column spans', () => {
    expect(required({ columns: [{ id: 'a', header: 'A', property: 'a', spanRows: false }] }).has('cellSpanning')).toBe(false);
  });

  it('should not require row pinning when no row is pinned', () => {
    expect(required({}).has('rowPinning')).toBe(false);
  });

  it('should require row selection, cell selection and pagination for the properties that turn them on', () => {
    expect(optional({})).toEqual([]);
    expect(required({ rowSelection: 'single' }).has('rowSelection')).toBe(true);
    expect(required({ rowSelection: 'multiple' }).has('rowSelection')).toBe(true);
    expect(required({ cellSelection: true }).has('cellSelection')).toBe(true);
    expect(required({ paginate: true }).has('pagination')).toBe(true);
  });

  it('should require resizing and sizing when the table is resizable', () => {
    const features = required({ resizable: true });
    expect(features.has('resizing')).toBe(true);
    expect(features.has('sizing')).toBe(true);
  });

  it('should require pinning and sizing when a column is pinned', () => {
    const columns: ColumnDef<any>[] = [{ header: 'Name', property: 'name', pin: 'start' }];
    const features = required({ columns });
    expect(features.has('pinning')).toBe(true);
    expect(features.has('sizing')).toBe(true);
  });

  it('should require sorting when the table is sortable', () => {
    expect(required({ sortable: true }).has('sorting')).toBe(true);
    expect(required({ columns: [NAME_COLUMN] }).has('sorting')).toBe(false);
  });

  describe('visibility', () => {
    it.each<[string, Partial<FeatureDemand>]>([
      ['the table is hideable', { hideable: true, columns: [NAME_COLUMN] }],
      ['a column is hideable', { columns: [{ ...NAME_COLUMN, hideable: true }] }],
      ['a column of a group is hideable', { columns: [{ header: 'Group', columns: [{ ...NAME_COLUMN, hideable: true }] }] }],
      ['a column is hidden', { columnVisibility: { name: false } }],
      ['singleGroupColumn is set', { singleGroupColumn: true }]
    ])('should require visibility when %s', (_, demand) => {
      expect(required(demand).has('visibility')).toBe(true);
    });

    it.each<[string, Partial<FeatureDemand>]>([
      ['nothing offers to hide a column', { columns: [NAME_COLUMN] }],
      ['every column opts out of a hideable table', { hideable: true, columns: [{ ...NAME_COLUMN, hideable: false }] }],
      ['only a column group is hideable', { columns: [{ header: 'Group', hideable: true, columns: [NAME_COLUMN] }] }],
      ['the visibility state only has visible columns', { columnVisibility: { name: true } }]
    ])('should not require visibility when %s', (_, demand) => {
      expect(required(demand).has('visibility')).toBe(false);
    });
  });

  describe('pinning', () => {
    it.each<[string, Partial<FeatureDemand>]>([
      ['the table is pinnable', { pinnable: true, columns: [NAME_COLUMN] }],
      ['a column is pinnable', { columns: [{ ...NAME_COLUMN, pinnable: true }] }],
      ['a column is pinned', { columns: [{ ...NAME_COLUMN, pin: 'start' }] }]
    ])('should require pinning and sizing when %s', (_, demand) => {
      const features = required(demand);
      expect(features.has('pinning')).toBe(true);
      expect(features.has('sizing')).toBe(true);
    });

    it('should not require pinning when every column opts out of a pinnable table', () => {
      expect(required({ pinnable: true, columns: [{ ...NAME_COLUMN, pinnable: false }] }).has('pinning')).toBe(false);
    });
  });

  describe('ordering', () => {
    it.each<[string, Partial<FeatureDemand>]>([
      ['the table is reorderable', { reorderable: true }],
      ['the column order is set', { columnOrder: ['name'] }],
      ['rows are grouped', { grouping: ['name'] }],
      ['singleGroupColumn is set', { singleGroupColumn: true }]
    ])('should require ordering when %s', (_, demand) => {
      expect(required(demand).has('ordering')).toBe(true);
    });

    it('should not require ordering when nothing orders columns', () => {
      expect(required({ columns: [NAME_COLUMN] }).has('ordering')).toBe(false);
    });
  });

  describe('resizing', () => {
    it('should require resizing for a column that is resizable in a table that is not', () => {
      const features = required({ columns: [{ ...NAME_COLUMN, resizable: true }] });
      expect(features.has('resizing')).toBe(true);
      expect(features.has('sizing')).toBe(true);
    });

    it('should not require resizing when no column can be resized', () => {
      expect(required({ columns: [{ ...NAME_COLUMN, resizable: false }] }).has('resizing')).toBe(false);
    });
  });

  it('should require what a companion requests', () => {
    expect(required({ requested: new Set<FeatureName>(['filtering']) }).has('filtering')).toBe(true);
  });
});

describe('mergeFeatureSets', () => {
  it('should return the current set when the next set adds nothing', () => {
    const current = new Set<FeatureName>(['sorting', 'filtering']);

    expect(mergeFeatureSets(current, new Set<FeatureName>(['sorting']))).toBe(current);
  });

  it('should return the union when the next set adds a feature', () => {
    const merged = mergeFeatureSets(new Set<FeatureName>(['sorting']), new Set<FeatureName>(['filtering']));

    expect([...merged].sort()).toEqual(['filtering', 'sorting']);
  });
});
