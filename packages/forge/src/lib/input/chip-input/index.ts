import { defineCustomElement } from '@tylertech/forge-core';
import { ChipInputComponent } from './chip-input.js';

export * from './chip-input-constants.js';
export * from './chip-input.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/input'`). */
export function defineChipInputComponent(): void {
  defineCustomElement(ChipInputComponent);
}
