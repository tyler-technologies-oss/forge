import { defineCustomElement } from '@tylertech/forge-core';
import { TimeRangeInputComponent } from './time-range-input.js';

export * from './time-range-input-constants.js';
export * from './time-range-input.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/input'`). */
export function defineTimeRangeInputComponent(): void {
  defineCustomElement(TimeRangeInputComponent);
}
