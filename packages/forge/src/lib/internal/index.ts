/**
 * Forge internals shared with first-party Forge packages such as `@tylertech/forge-labs`.
 *
 * Not public API: application code must not import from `@tylertech/forge/internal`. First-party packages
 * peer on `@tylertech/forge` with `^`, so these exports stay stable within a forge major: changing or
 * removing one is a breaking change that ships on `next`.
 *
 * @packageDocumentation
 */
// The `core` subpath's built entry lists no exports, so a first-party package cannot import these from it at
// runtime. Re-exporting them here gives a path that works and that a bundler can tree-shake, unlike the root barrel.
export { BaseLitElement } from '../core/base/base-lit-element.js';
export { FormFieldComponentDelegate } from '../core/delegates/form-field-component-delegate.js';
export { setDefaultAria } from '../core/utils/a11y-utils.js';
export { isSameDate, parseDateString } from '../core/utils/date-utils.js';
export { createFocusGroupRef, focusGroup } from '../core/utils/focus-group.js';
export { hideWhenEmpty } from '../core/utils/lit-utils.js';
export { tryCoerceTimeString } from '../core/utils/time-utils.js';
export { locateElementById, toggleState } from '../core/utils/utils.js';
export { createToggleElement } from '../date-picker/base/base-date-picker-utils.js';
