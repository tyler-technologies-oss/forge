import { cellSelectionFeature } from '@tanstack/lit-table';
import { registerDataTableFeature } from '../../data-table/features/feature-registry.js';

registerDataTableFeature('cellSelection', () => ({ cellSelectionFeature }));
