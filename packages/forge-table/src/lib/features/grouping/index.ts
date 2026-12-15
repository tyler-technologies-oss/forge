import { columnGroupingFeature, createGroupedRowModel } from '@tanstack/lit-table';
import { registerDataTableFeature } from '../../data-table/features/feature-registry.js';
import '../expanding/index.js';

registerDataTableFeature('grouping', () => ({ columnGroupingFeature, groupedRowModel: createGroupedRowModel() }));
