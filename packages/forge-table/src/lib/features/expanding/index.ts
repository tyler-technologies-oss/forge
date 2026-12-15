import { createExpandedRowModel, rowExpandingFeature } from '@tanstack/lit-table';
import { registerDataTableFeature } from '../../data-table/features/feature-registry.js';

registerDataTableFeature('expanding', () => ({ rowExpandingFeature, expandedRowModel: createExpandedRowModel() }));
