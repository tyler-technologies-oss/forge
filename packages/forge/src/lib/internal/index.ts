/**
 * Forge internals shared with first-party Forge packages such as `@tylertech/forge-labs`.
 *
 * Not public API and not covered by semver: anything here can change or be removed in any release.
 * Application code must not import from `@tylertech/forge/internal`.
 *
 * @packageDocumentation
 */
export { BaseLitElement } from '../core/base/base-lit-element.js';
export { setDefaultAria } from '../core/utils/a11y-utils.js';
export { hideWhenEmpty } from '../core/utils/lit-utils.js';
export { createToggleElement } from '../date-picker/base/base-date-picker-utils.js';
