import { defineCustomElement } from '@tylertech/forge-core';
import { TextareaComponent } from './textarea.js';

export * from './textarea-constants.js';
export * from './textarea.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/input'`). */
export function defineTextareaComponent(): void {
  defineCustomElement(TextareaComponent);
}
