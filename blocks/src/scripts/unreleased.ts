const UNRELEASED_DATA_TABLE_BLOCKS = [
  'aggregation',
  'cell-selection',
  'cell-spanning',
  'filtering-facets',
  'grouping',
  'grouping-single-column',
  'row-pinning',
  'row-expansion',
  'row-expansion-sub-rows',
  'virtualization-columns'
];

export const UNRELEASED_BLOCK_IGNORE = UNRELEASED_DATA_TABLE_BLOCKS.map(name => `**/data-table/${name}/**`);
