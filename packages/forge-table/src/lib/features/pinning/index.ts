import { columnPinningFeature } from '@tanstack/lit-table';
import { registerDataTableFeature } from '../../data-table/features/feature-registry.js';
import '../sizing/index.js';

registerDataTableFeature('pinning', () => ({ columnPinningFeature }));
