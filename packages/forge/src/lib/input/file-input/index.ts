import { defineCustomElement } from '@tylertech/forge-core';
import { FileInputComponent } from './file-input.js';

export * from './file-input-constants.js';
export * from './file-input.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/input'`). */
export function defineFileInputComponent(): void {
  defineCustomElement(FileInputComponent);
}
