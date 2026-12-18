import { defineCustomElement } from '@tylertech/forge-core';
import { TextInputComponent } from './text-input.js';

export * from './text-input-constants.js';
export * from './text-input.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/input'`). */
export function defineTextInputComponent(): void {
  defineCustomElement(TextInputComponent);
}
