import { defineCustomElement } from '@tylertech/forge-core';
import { NumberInputComponent } from './number-input.js';

export * from './number-input-constants.js';
export * from './number-input.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/input'`). */
export function defineNumberInputComponent(): void {
  defineCustomElement(NumberInputComponent);
}
