import { defineCustomElement } from '@tylertech/forge-core';
import { DatalistComponent } from './datalist.js';

export * from './datalist-constants.js';
export * from './datalist.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/input'`). */
export function defineDatalistComponent(): void {
  defineCustomElement(DatalistComponent);
}
