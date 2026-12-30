# @tylertech/forge-tokens

## 0.4.0

### Features

- 92e400f: **theme**: accept the Radix theme tokens in `theme.variable()` and `theme.provide()`, falling back to the closest legacy theme token when the Radix theme isn't loaded

### Other Changes

- 2b5a888: Add easing tokens named for what they're for, and retune the defaults so interface motion starts fast and settles gently.
  - New `easing-move` (`cubic-bezier(0.77, 0, 0.175, 1)`) for things that move, resize or rotate while on screen.
  - New `easing-drawer` (`cubic-bezier(0.32, 0.72, 0, 1)`) for drawers and sheets sliding in from an edge.
  - New `easing-gentle` (`cubic-bezier(0.25, 0.1, 0.25, 1)`) for color, hover and other soft changes.
  - `easing-standard` is now `cubic-bezier(0.23, 1, 0.32, 1)` (was `cubic-bezier(0.2, 0, 0, 1)`), the default for anything entering or leaving.
  - `easing-decelerate` now matches `easing-standard`. Its old curve (`cubic-bezier(0, 0, 0, 1)`) jumped most of the way in the first few frames and then stalled.
  - `easing-decelerate`, `easing-accelerate`, `easing-emphasized`, `easing-emphasized-accelerate` and `easing-emphasized-decelerate` are deprecated and will be removed in the next major version. Use `easing-standard` in place of the first four, and `easing-drawer` in place of `easing-emphasized-decelerate`. They still work until then.
  - Every easing token now has a description, which shows on the docs site.

  Components now use the token that fits each motion: `standard` for enter and exit (popover, dialog, tooltip, backdrop, toast, badge, radio and the checkbox mark); `move` for on-screen movement (open icon, switch handle, expansion panel, view switcher, mini drawer, meter, dialog dragging, avatar size, table sort icon, color picker handle and the CSS-only field label); `drawer` for drawers, sheet dialogs, the bottom sheet and split view panels; and `gentle` for color and hover changes (buttons, icon buttons, FAB, button toggle, chips, field surface, checkbox background, step icons, table rows, progress theme changes and the secret reveal).

## 0.3.0

### Other Changes

- 0f77043: Added an optional Radix-based theme. Load `forge-radix.css` after `forge.css` to opt in, and `forge-radix-dark.css` for dark mode. Both are available from `@tylertech/forge/dist` and the CDN. The default theme is unchanged. `@tylertech/forge-tokens` adds the `radix-color-palette`, `radix-color-palette-dark`, `radix-theme`, and `radix-typography` Sass modules. The Radix stylesheets also set the Radix typography values (weights, letter spacing, and label sizes) and add the code, numbers, helper, and badge typography styles as `--forge-typography-*` custom properties.

  `forge-radix-dark.css` replaces `forge-dark.css` and should not be loaded with it. Adds the `--forge-card-raised-background`, `--forge-toolbar-backdrop-filter`, `--forge-field-default-outline-color`, and `--forge-field-default-outline-color-hover` tokens, which default to the existing rendering. The new `tokens/theme/radix-light.json` and `radix-dark.json` files live alongside the default theme files, so tooling that globs `tokens/theme/*.json` will see them.

  Also adds the `--forge-table-theme-border-color`, `--forge-split-view-handle-color`, `--forge-dialog-scrollable-border-color`, `--forge-calendar-menu-border-color`, and `--forge-calendar-theme-today-color` custom properties, which default to the existing border and accent colors.

  Adds a `readonly` property and attribute to `forge-field` (followed by `forge-text-field` from its input and forwarded by `forge-select`) with the `--forge-field-readonly-background` and `--forge-field-readonly-outline-color` properties, which default to the current field colors. Also adds the `--forge-card-raised-outline-color`, `--forge-popover-ring-width`, `--forge-popover-ring-color`, `--forge-popover-arrow-ring-width`, `--forge-modal-drawer-elevation`, `--forge-step-selected-label-color`, `--forge-step-error-label-color`, and `--forge-toast-focus-indicator-color` custom properties, which default to the existing rendering.

  The Radix stylesheet renders the legacy badge, banner, and inline message themes (`primary`, `secondary`, `tertiary`, and `info-secondary`) with the Radix neutral colors, and the `info`, `success`, `warning`, `error`, and `danger` themes with the Radix role colors.

  Adds the `--forge-color-picker-slider-thumb-shadow`, `--forge-color-picker-preview-shadow`, `--forge-color-picker-preview-ring-shadow`, `--forge-color-picker-input-focus-color`, `--forge-color-picker-gradient-thumb-size`, `--forge-color-picker-gradient-thumb-border-width`, and `--forge-color-picker-gradient-thumb-shadow` custom properties, which default to the existing rendering. The CSS-only `.forge-field` now reads `--forge-field-default-outline-color` and `--forge-field-default-outline-color-hover` too.

  The color picker opacity track now fills with the selected color, the gradient and slider thumbs show a focus indicator when focused, and the value inputs now animate their border color on focus (the transition named a misspelled property).

  Adds the `--forge-chip-border-tint` and `--forge-chip-invalid-border-tint` custom properties. The chip border color is now drawn as an outline over the tinted border, which is transparent by default. Default chips render the same except for sub-pixel anti-aliasing along the rounded edge of selected chips.

  Adds the `--forge-calendar-menu-background` custom property, which defaults to the current surface colors. The calendar date view is now hidden, with a short fade, while the month or year menu is open, so the menu can be transparent.

  Adds a faint 1px ring around the default dialog, non-modal dialog, and modal drawer, drawn from `outline-low`. Override it with `--forge-dialog-elevation`, `--forge-dialog-nonmodal-elevation`, or `--forge-modal-drawer-elevation`. The popover is unchanged.

  Adds `critical` to the `theme` of `forge-badge`, `forge-banner`, and `forge-inline-message` (an alias of `error`) and marks the legacy `primary`, `secondary`, `tertiary`, `info-primary`, `info-secondary`, and `danger` values as deprecated without changing how they render. Adds the `variant` property (`tonal` or `outlined`) to the three components, the `color` property to `forge-badge`, and the CSS-only `forge-badge--strong`, `forge-badge--outlined`, `forge-banner--outlined`, and `forge-inline-message--outlined` classes. The new properties are `--forge-badge-outlined-*`, `--forge-badge-strong-background`, `--forge-badge-strong-color`, `--forge-banner-outlined-*`, `--forge-banner-shape`, `--forge-banner-min-height`, `--forge-banner-dismissible-padding-inline-end`, and `--forge-inline-message-outlined-*`, which default to the existing rendering. `@tylertech/forge-tokens` adds the `--forge-color-<hue>-*` accent custom properties to the Radix themes.

## 0.2.0

### Other Changes

- 971e128: Added the `@tylertech/forge-tokens` package, which hosts Forge's global design tokens (color palette, theme, typography, spacing, shape, border, elevation, z-index, and animation) as JSON in the design tokens format, along with the Sass utilities and a Sass build of the tokens generated with Style Dictionary.

## 0.1.0

### Other Changes

- 3a0eed4: Added the `@tylertech/forge-tokens` package, which hosts Forge's global design tokens (color palette, theme, typography, spacing, shape, border, elevation, z-index, and animation) as JSON in the design tokens format, along with the Sass utilities and a Sass build of the tokens generated with Style Dictionary.
