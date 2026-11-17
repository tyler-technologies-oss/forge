/**
 * Forge internals shared with first-party Forge packages such as `@tylertech/forge-labs`.
 *
 * Not public API: application code must not import from `@tylertech/forge/internal`. First-party packages
 * peer on `@tylertech/forge` with `^`, so these exports stay stable within a forge major: changing or
 * removing one is a breaking change that ships on `next`.
 *
 * @packageDocumentation
 */
export { BaseLitElement } from '../core/base/base-lit-element.js';
export { setDefaultAria } from '../core/utils/a11y-utils.js';
export { hideWhenEmpty } from '../core/utils/lit-utils.js';
export { createToggleElement } from '../date-picker/base/base-date-picker-utils.js';
