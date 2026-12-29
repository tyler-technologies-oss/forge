import { defineCustomElement } from '@tylertech/forge-core';
import { SelectInputComponent } from './select-input.js';

export * from './select-input-constants.js';
export * from './select-input.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/input'`). */
export function defineSelectInputComponent(): void {
  defineCustomElement(SelectInputComponent);
}
