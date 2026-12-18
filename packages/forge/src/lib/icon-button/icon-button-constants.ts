import { COMPONENT_NAME_PREFIX, Density, Theme } from '../constants.js';

const elementName: keyof HTMLElementTagNameMap = `${COMPONENT_NAME_PREFIX}icon-button`;

const observedAttributes = {
  TOGGLE: 'toggle',
  PRESSED: 'pressed',
  /** @deprecated use `PRESSED` instead. */
  ON: 'on',
  VARIANT: 'variant',
  THEME: 'theme',
  SHAPE: 'shape',
  DENSITY: 'density',
  SIZE: 'size'
};

const attributes = {
  ...observedAttributes,
  ARIA_PRESSED: 'aria-pressed'
};

const events = {
  TOGGLE: `${elementName}-toggle`
};

const defaults = {
  DEFAULT_VARIANT: 'icon' as IconButtonVariant,
  DEFAULT_THEME: 'default' as IconButtonTheme,
  DEFAULT_SHAPE: 'circular' as IconButtonShape,
  DEFAULT_DENSITY: 'large' as IconButtonDensity
};

/** @deprecated - These are internal constants that will be removed/moved in the future. Please avoid using them. */
export const ICON_BUTTON_CONSTANTS = {
  elementName,
  observedAttributes,
  attributes,
  events,
  defaults
};

/** @deprecated Use `filled` instead. The raised variant will be removed in the next major version. */
export type IconButtonRaisedVariant = 'raised';
export type IconButtonVariant = 'icon' | 'outlined' | 'tonal' | 'filled' | IconButtonRaisedVariant;
/**
 * @deprecated Use the `default` or `primary` theme and convey emphasis with the variant instead. Color themes other than
 * `error` will be removed in the next major version.
 */
export type IconButtonColorTheme = Exclude<Theme, 'primary' | 'error'>;
export type IconButtonTheme = 'default' | 'primary' | 'error' | IconButtonColorTheme | 'app-bar';
export type IconButtonShape = 'circular' | 'squared';
export type IconButtonDensity = Density;
/** The icon button sizes, matching the field heights: 24px, 32px, 40px, 48px and 56px. */
export type IconButtonSize = 'extra-small' | 'small' | 'medium' | 'large' | 'extra-large';
