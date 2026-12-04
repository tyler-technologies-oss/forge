import { COMPONENT_NAME_PREFIX } from '../constants.js';

const elementName: keyof HTMLElementTagNameMap = `${COMPONENT_NAME_PREFIX}landing-page-layout`;

/** @deprecated - These are internal constants that will be removed/moved in the future. Please avoid using them. */
export const LANDING_PAGE_LAYOUT_CONSTANTS = {
  elementName
};

export type LandingPageLayoutMode = 'two-third' | 'equal' | 'three' | 'single';
export type LandingPageLayoutAlignment = 'left' | 'center';
export type LandingPageLayoutSize = 'normal' | 'wide';
