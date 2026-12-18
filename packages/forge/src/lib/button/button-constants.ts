import { COMPONENT_NAME_PREFIX, Theme } from '../constants.js';

const elementName: keyof HTMLElementTagNameMap = `${COMPONENT_NAME_PREFIX}button`;

const observedAttributes = {
  VARIANT: 'variant',
  PILL: 'pill',
  THEME: 'theme',
  FULL_WIDTH: 'full-width',
  SIZE: 'size'
};

const attributes = {
  ...observedAttributes
};

/** @deprecated - These are internal constants that will be removed/moved in the future. Please avoid using them. */
export const BUTTON_CONSTANTS = {
  elementName,
  observedAttributes,
  attributes
};

/** @deprecated Use `filled` instead. The raised variant will be removed in the next major version. */
export type ButtonRaisedVariant = 'raised';
/** @deprecated Use a plain `<a>` element for navigation instead. The link variant will be removed in the next major version. */
export type ButtonLinkVariant = 'link';
export type ButtonVariant = 'text' | 'outlined' | 'tonal' | 'filled' | ButtonRaisedVariant | ButtonLinkVariant;

/**
 * @deprecated Use the `primary` theme and convey emphasis with the variant instead. Color themes other than `error` will be
 * removed in the next major version.
 */
export type ButtonColorTheme = Exclude<Theme, 'primary' | 'error'>;
export type ButtonTheme = 'primary' | 'error' | ButtonColorTheme | 'app-bar';

/** The button sizes, matching the field heights: 24px, 32px, 40px, 48px and 56px. */
export type ButtonSize = 'extra-small' | 'small' | 'medium' | 'large' | 'extra-large';
