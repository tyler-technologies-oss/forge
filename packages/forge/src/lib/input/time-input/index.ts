import { defineCustomElement } from '@tylertech/forge-core';
import { TimeInputComponent } from './time-input.js';

export * from './time-input-constants.js';
export * from './time-input.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/input'`). */
export function defineTimeInputComponent(): void {
  defineCustomElement(TimeInputComponent);
}
