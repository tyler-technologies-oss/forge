import { createContext } from '@lit/context';
import type { InputEmphasis, InputLabelPosition, InputSize } from './base-input-constants.js';

export const RANGE_INPUT_MIN_SLOT = 'min';
export const RANGE_INPUT_MAX_SLOT = 'max';
export const RANGE_INPUT_TAG_SUFFIX = '-range-input';

export type RangeInputOrientation = 'horizontal' | 'vertical';

/**
 * The properties that a range input applies to the inputs in its `min` and `max` slots.
 *
 * Only the properties that differ from their defaults are included. An input applies each property that is present, and restores its own
 * value when the property is no longer present. Properties that an input does not have are ignored.
 */
export interface RangeInputState {
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  warning?: boolean;
  size?: InputSize;
  emphasis?: InputEmphasis;
  ai?: boolean;
  labelPosition?: InputLabelPosition;
  autocomplete?: string;
  min?: number | null;
  max?: number | null;
  step?: number | 'any' | null;
  noSpinner?: boolean;
  format?: string;
}

export const RANGE_INPUT_CONTEXT = createContext<RangeInputState>('forge-range-input');
