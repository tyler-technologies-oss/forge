import { rowPinningFeature } from '@tanstack/lit-table';
import { registerDataTableFeature } from '../../data-table/features/feature-registry.js';

registerDataTableFeature('rowPinning', () => ({ rowPinningFeature }));
