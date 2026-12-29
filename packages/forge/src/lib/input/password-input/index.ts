import { defineCustomElement } from '@tylertech/forge-core';
import { PasswordInputComponent } from './password-input.js';

export * from './password-input-constants.js';
export * from './password-input.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/input'`). */
export function definePasswordInputComponent(): void {
  defineCustomElement(PasswordInputComponent);
}
