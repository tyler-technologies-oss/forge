import { COMPONENT_NAME_PREFIX } from '../constants.js';

const elementName: keyof HTMLElementTagNameMap = `${COMPONENT_NAME_PREFIX}landing-page-layout`;

// Keep in sync with `$mobile-breakpoint` in landing-page-layout.scss.
const MOBILE_BREAKPOINT = 768;

const media = {
  SMALL: `(max-width: ${MOBILE_BREAKPOINT}px)`,
  LARGE: `(min-width: ${MOBILE_BREAKPOINT + 1}px)`
};

/** @deprecated - These are internal constants that will be removed/moved in the future. Please avoid using them. */
export const LANDING_PAGE_LAYOUT_CONSTANTS = {
  elementName,
  numbers: {
    MOBILE_BREAKPOINT
  },
  media
};

export type LandingPageLayoutMode = 'two-third' | 'equal' | 'three' | 'single';
export type LandingPageLayoutAlignment = 'left' | 'center';
export type LandingPageLayoutSize = 'normal' | 'wide';
