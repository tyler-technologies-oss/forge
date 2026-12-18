import { defineCustomElement } from '@tylertech/forge-core';
import { DateRangeInputComponent } from './date-range-input.js';

export * from './date-range-input-constants.js';
export * from './date-range-input.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/input'`). */
export function defineDateRangeInputComponent(): void {
  defineCustomElement(DateRangeInputComponent);
}
