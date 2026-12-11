/* eslint-disable camelcase -- TanStack exports its built-in sort functions with underscores */
import { createSortedRowModel, rowSortingFeature, sortFn_alphanumeric, sortFn_datetime, sortFn_text } from '@tanstack/lit-table';
import { registerDataTableFeature } from '../../data-table/features/feature-registry.js';

registerDataTableFeature('sorting', () => ({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, datetime: sortFn_datetime, text: sortFn_text }
}));
