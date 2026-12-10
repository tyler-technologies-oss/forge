import { defineCustomElement } from '@tylertech/forge-core';
import { DateInputComponent } from './date-input.js';

export * from './date-input-constants.js';
export * from './date-input.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/input'`). */
export function defineDateInputComponent(): void {
  defineCustomElement(DateInputComponent);
}
