import { defineCustomElement } from '@tylertech/forge-core';
import { DatetimeRangeInputComponent } from './datetime-range-input.js';

export * from './datetime-range-input-constants.js';
export * from './datetime-range-input.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/input'`). */
export function defineDatetimeRangeInputComponent(): void {
  defineCustomElement(DatetimeRangeInputComponent);
}
