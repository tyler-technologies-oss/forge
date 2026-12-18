import { defineCustomElement } from '@tylertech/forge-core';
import { DatetimeInputComponent } from './datetime-input.js';

export * from './datetime-input-constants.js';
export * from './datetime-input.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/input'`). */
export function defineDatetimeInputComponent(): void {
  defineCustomElement(DatetimeInputComponent);
}
