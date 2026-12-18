import { defineCustomElement } from '@tylertech/forge-core';
import { SearchInputComponent } from './search-input.js';

export * from './search-input-constants.js';
export * from './search-input.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/input'`). */
export function defineSearchInputComponent(): void {
  defineCustomElement(SearchInputComponent);
}
