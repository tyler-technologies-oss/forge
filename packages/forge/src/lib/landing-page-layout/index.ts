import { defineCustomElement } from '@tylertech/forge-core';
import { LandingPageLayoutComponent } from './landing-page-layout.js';

export * from './landing-page-layout-constants.js';
export * from './landing-page-layout.js';

/** @deprecated Definition functions are deprecated and replaced with side effect imports (`import '@tylertech/forge/landing-page-layout'`). */
export function defineLandingPageLayoutComponent(): void {
  defineCustomElement(LandingPageLayoutComponent);
}
