import { createPaginatedRowModel, rowPaginationFeature } from '@tanstack/lit-table';
import { registerDataTableFeature } from '../../data-table/features/feature-registry.js';

registerDataTableFeature('pagination', () => ({ rowPaginationFeature, paginatedRowModel: createPaginatedRowModel() }));
