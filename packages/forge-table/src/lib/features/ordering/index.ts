import { columnOrderingFeature } from '@tanstack/lit-table';
import { registerDataTableFeature } from '../../data-table/features/feature-registry.js';

registerDataTableFeature('ordering', () => ({ columnOrderingFeature }));
