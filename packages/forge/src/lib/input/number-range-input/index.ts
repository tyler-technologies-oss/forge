import { defineCustomElement } from '@tylertech/forge-core';
import { NumberRangeInputComponent } from './number-range-input.js';

export * from './number-range-input-constants.js';
export * from './number-range-input.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/input'`). */
export function defineNumberRangeInputComponent(): void {
  defineCustomElement(NumberRangeInputComponent);
}
