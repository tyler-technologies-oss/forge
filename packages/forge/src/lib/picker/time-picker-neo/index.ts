import { defineCustomElement } from '@tylertech/forge-core';
import { TimePickerNeoComponent } from './time-picker-neo.js';

export * from './time-picker-neo-constants.js';
export * from './time-picker-neo.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/picker'`). */
export function defineTimePickerNeoComponent(): void {
  defineCustomElement(TimePickerNeoComponent);
}
