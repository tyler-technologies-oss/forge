import { defineCustomElement } from '@tylertech/forge-core';
import { OtpInputComponent } from './otp-input.js';

export * from './otp-input-constants.js';
export * from './otp-input.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/input'`). */
export function defineOtpInputComponent(): void {
  defineCustomElement(OtpInputComponent);
}
