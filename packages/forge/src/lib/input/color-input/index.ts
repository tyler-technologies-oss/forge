import { defineCustomElement } from '@tylertech/forge-core';
import { ColorInputComponent } from './color-input.js';

export * from './color-input-constants.js';
export * from './color-input.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/input'`). */
export function defineColorInputComponent(): void {
  defineCustomElement(ColorInputComponent);
}
