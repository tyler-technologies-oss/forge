# @tylertech/forge

## 4.0.0-next.1

### Breaking Changes

- ba4bc98: **chip**: migrate to Lit

  **BREAKING CHANGE:** `forge-chip` now extends `BaseLitElement` instead of `BaseComponent`. The public properties, attributes, methods, events, slots, parts, CSS properties, and CSS classes are unchanged.
  - Removed the exported `ChipCore` and `ChipAdapter` classes (and their interfaces).
  - `forge-chip-set` now shares its `type`, `dense`, `disabled`, `invalid`, and `theme` values with its chips using Lit context instead of reading from and writing to the chips directly.
  - A chip no longer overwrites its own `type`, `dense`, `disabled`, `invalid`, or `theme` with the default value of its parent chip set when it connects.
  - Changing chip properties now updates the rendered chip and reflected attributes as part of Lit's asynchronous update cycle. Await `updateComplete` before inspecting the shadow DOM or attributes after changing a property.
  - `type` and `theme` are no longer reflected as attributes when they are set to their default values.
  - The optional `href`, `target`, `download`, `rel`, and `removeButtonLabel` properties on `IChipComponent` are now typed as optional.
- a5bb89b: **chip-set**: migrate to Lit

  **BREAKING CHANGE:** `forge-chip-set` now extends `BaseLitElement` instead of `BaseComponent`. The public properties, attributes, slots, parts, CSS properties, and CSS classes are unchanged.
  - Changing `type`, `dense`, `disabled`, `invalid`, or `theme` now updates the child chips and reflects the attribute as part of Lit's asynchronous update cycle. Await `updateComplete` before inspecting the chips or attributes after changing a property.
  - `type` and `theme` are no longer reflected as attributes when they are set to their default values.
  - The shadow DOM is now rendered as part of Lit's asynchronous update cycle. Await `updateComplete` after creating a chip set before focusing its chips.
- 83b9bd2: **inline-message**: migrate to Lit

  **BREAKING CHANGE:** `forge-inline-message` now extends `BaseLitElement` instead of `BaseComponent`. The `theme` property and attribute, slots, parts, CSS properties, and CSS classes are unchanged.
  - The `theme` attribute is now reflected as part of Lit's asynchronous update cycle. Await `updateComplete` before inspecting the attribute after setting the property.
- ba4bc98: **label-value**: migrate to Lit

  **BREAKING CHANGE:** `forge-label-value` now extends `BaseLitElement` instead of `BaseComponent`. The `empty`, `ellipsis`, `inline`, and deprecated `dense` properties and attributes, slots, parts, CSS properties, and CSS classes are unchanged.
  - The `empty`, `ellipsis`, and `inline` attributes are now reflected as part of Lit's asynchronous update cycle. Await `updateComplete` before inspecting the attributes after setting a property.
- b3d0011: **page-state**: migrate to Lit

  **BREAKING CHANGE:** `forge-page-state` now extends `BaseLitElement` instead of `BaseComponent`. The slots, parts, CSS properties, and CSS classes are unchanged.
- d670e95: **scaffold**: migrate to Lit

  **BREAKING CHANGE:** `forge-scaffold` now extends `BaseLitElement` instead of `BaseComponent`. The `viewport` property and attribute, slots, parts, CSS properties, and CSS classes are unchanged.
  - The `viewport` attribute is now reflected as part of Lit's asynchronous update cycle. Await `updateComplete` before inspecting the attribute after setting the property.

### Features

- ba4bc98: **app-bar**: deprecate `forge-app-bar-menu-button` and `forge-app-bar-help-button`

  `forge-app-bar-menu-button` and `forge-app-bar-help-button` are deprecated and will be removed in a future version. Use a `forge-icon-button` in the app bar's `start` slot in place of the menu button, and a `forge-icon-button` wrapped in a `forge-menu` in the `end` slot in place of the help button.

## 4.0.0-next.0

### Breaking Changes

- da34707: start the 4.x prerelease line
- b9084b7: **view-switcher**: migrate to Lit

  **BREAKING CHANGE:** `forge-view-switcher` and `forge-view` now extend `BaseLitElement` instead of `BaseComponent`. The public properties, attributes, and methods are unchanged.
  - Removed the exported `ViewSwitcherCore` and `ViewSwitcherAdapter` classes (and their interfaces).
  - The `slide` and `fade` classes are no longer added to the host element. Use the `:state(slide)` and `:state(fade)` custom states instead.
  - Changing `index` or `animationType` now updates the views as part of Lit's asynchronous update cycle. Await `updateComplete` before inspecting the views after changing a property.
  - `index` and `animation-type` are no longer reflected as attributes when they are set to their default values.

## 3.30.0

### Features

- f04b63a: **app-layout**: add `close-aria-label` and `menu-tooltip-text` so the built-in navigation button labels can be translated, and add `tooltip-text` to the app bar menu, help and notification buttons

### Bug Fixes

- 0d6fc72: **app-bar-profile-button**: stop moving focus to the profile button on Escape after the profile card closes. The button's document `keydown` listener is now removed when the card closes, instead of staying attached until the element is destroyed.
- b2f82cc: correct JSDoc types that don't match the component APIs

  The custom elements manifest now lists the real types for attributes and properties that were documented with the wrong type, such as `forge-overlay`'s `open` (`boolean`, not `string`), `forge-popover`'s `preset` (`PopoverPreset`) and `forge-linear-progress`'s `theme` (`LinearProgressTheme`). `forge-file-picker`'s attribute is now listed as `max-size` instead of `maxSize`.

- 32318e8: **list**: document `focusPropagation` on `forge-list-item` as `'allow' | 'off'` instead of boolean
- 459de33: **multi-select-header**: hide the header when the `hidden` attribute is set

### Documentation

- 84dbf20: **list**: explain that multi-line list items need `two-line`, `three-line` or `wrap`, link those attributes to the `secondary-text` and `tertiary-text` slots, and add multi-line and status list blocks

### Dependencies

- Updated dependencies [2b5a888, 2b5a888, 92e400f]
  - @tylertech/forge-tokens@0.4.0
  - @tylertech/forge-core@3.7.0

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

- 2b5a888: Stop animating things that happen on every key press.
  - The focus indicator now appears at its final width instead of playing a 600ms grow-and-shrink each time something gets keyboard focus. `--forge-focus-indicator-duration` now defaults to `0s`; set it, for example to `600ms`, to bring the animation back.
  - Selecting a tab with the keyboard (Enter, Space, or arrow keys with `auto-activate`) moves the indicator and scrolls the tab into view at once. Clicking a tab still slides the indicator and scrolls smoothly.
  - Tab bar scrolling now actually skips smooth scrolling when the user prefers reduced motion. Before, the scroll container's `scroll-behavior: smooth` still applied.
- 2b5a888: State layers no longer show a ripple by default. Pressing an element now shows a flat pressed overlay across the element, which fades in over `--forge-state-layer-pressed-duration` and stays for at least 225ms. To keep the ripple, set the new `ripple` attribute on a `forge-state-layer`, or turn it on for every state layer with `window.TylerForgeGlobalConfiguration = { 'forge-state-layer': { ripple: true } }`. The ripple is not shown when the user prefers reduced motion.
- 2b5a888: Toasts now slide and fade in and out over 400ms with `easing-gentle`, using CSS transitions instead of keyframe animations. Showing a toast again while it's closing turns it around from where it is, instead of restarting the animation. Under reduced motion, toasts fade without sliding. The default `--forge-toast-enter-duration` and `--forge-toast-exit-duration` are now 400ms, and `--forge-toast-enter-timing` and `--forge-toast-exit-timing` default to `easing-gentle`.
- 2b5a888: Tree items now grow open and shrink closed over 200ms with `easing-move` when opened or closed by pointer or from code, and the default expand icon turns in step. Opening and closing with the keyboard stays instant, and so does everything under reduced motion. Collapsed children are still removed from layout once closed, so large trees stay fast. The `children` part now wraps a new inner element that holds the header, children and footer.
- 2b5a888: Dragging a bottom sheet does less work per move. It updates the sheet's height at most once per frame, and sets it on the dialog surface directly instead of through an inherited `--forge-dialog-max-height` custom property, which made the browser recalculate styles for everything inside the sheet on every move.
- 2b5a888: The `design-tokens.json` manifest (schema 1.3.0) now marks deprecated tokens with a `deprecated` message taken from `@tylertech/forge-tokens`, such as `"Use standard instead"` for `--forge-animation-easing-accelerate`. The easing token descriptions now match how each curve is meant to be used, and the new `move`, `drawer` and `gentle` easing tokens have descriptions, which the manifest build requires.
- 2b5a888: Drawers, modal drawers and sheet dialogs (the `left-sheet`, `right-sheet`, `top-sheet` and `bottom-sheet` presets) now open in 500ms and close in 400ms, instead of 250ms and 200ms (300ms and 200ms for sheets), so large surfaces sliding in from an edge feel calm rather than abrupt. Centered and full-screen dialogs open in 250ms and close in 200ms, instead of 200ms and 150ms.
- 2b5a888: Replace slow-starting (ease-in) curves and shorten animations that ran longer than 300ms.
  - Toast and backdrop exits, the checkbox check mark, and the CSS-only field label now use `easing-decelerate` instead of an accelerating curve.
  - The table sort icon and column resize indicator use `easing-standard` instead of `easing-accelerate`, and the resize indicator takes 150ms instead of 250ms.
  - The skeleton shimmer moves at a constant speed (`linear`) instead of `ease-in`.
  - The open icon (for example the select and autocomplete chevron) and expansion panel open and close in 250ms instead of 400ms, so they stay in step with each other.
  - Step icons change color in 200ms instead of 400ms.
  - The color picker slider handle moves in 200ms with `easing-standard` instead of a hand-written 400ms curve.
- 2b5a888: Fix icons that stayed blank when moved while waiting for their icon to be registered. For example, the text field's clear button icon could be invisible when the field started with a value. An icon now picks up its icon again when it's reconnected.
- 2b5a888: Fix components that ended in the wrong state when reopened or closed during an animation.
  - Popover, dialog and toast now stay open when reopened while animating closed. Before, they finished closing anyway, and the dialog was left with `open` set while hidden.
  - Popover and toast `open` now report `false` as soon as they start closing, the same as dialog.
  - Dialog no longer fires `forge-dialog-open` or `forge-dialog-close` for a close that was undone by reopening, and popover no longer fires `forge-popover-toggle` for one.
  - Calendar month and year menus stay open, without leftover content, when reopened while closing.
  - Split view panels end in the state that was asked for last when toggled during an animation.
  - Expansion panels hide closed content (`hidden="until-found"`) when the user prefers reduced motion. Before, it stayed in the tab order and the accessibility tree.
  - Banner fires `forge-banner-dismissed` when its transition is turned off, and no longer fires it early when content inside the banner finishes a transition.
  - View switcher no longer adds a new `transitionend` listener on every height change, and no longer keeps a fixed height when the height doesn't transition.
- 2b5a888: Use animation tokens for motion that had hand-written timing, and give panels consistent timing.
  - The tab indicator slides with `easing-move`, read from the token so apps can change it. Tab text color changes use `easing-gentle` over 150ms.
  - The calendar month and year menus, the calendar menu button's arrow and the range date highlight use duration and easing tokens.
  - The circular progress value change uses `duration-long2` (500ms) and `easing-standard`.
  - The autocomplete's legacy dropdown icon rotates with `easing-move`.
  - Panels that resize in place (banner, view switcher and mini drawer, including its hover expansion) now take 250ms like the expansion panel. Split view panels now open in 500ms and close in 400ms like drawers and sheets.
- 2b5a888: Elements no longer grow from or shrink to nothing. The slider value label and hidden badges now fade while scaling between 90% and 100%, instead of scaling from 0, and fade without scaling when the user prefers reduced motion. The calendar month and year menus zoom from 96% instead of 40%.
- 2b5a888: Popovers and dialogs now open and close with subtler, faster motion. Zoom animations start from 96% scale instead of 80%, and exits use the `easing-decelerate` curve instead of an accelerating curve. Dialogs enter in 200ms (was 250ms) and exit in 150ms (was 100ms). Fullscreen dialogs fade in with a short rise instead of zooming, and fade out. The `slide` animation type now moves dialogs 16px instead of 30% of their height, and popovers 8px instead of 24px. The popover `fade` type now enters in 150ms (was 300ms), matching the other types. Sheet presets slide without fading, over 300ms in and 200ms out with `easing-emphasized-decelerate`. With reduced motion, popovers fade instead of not animating. Adds the `--forge-dialog-fullscreen-translate`, `--forge-dialog-preset-sheet-enter-animation-easing`, and `--forge-dialog-preset-sheet-exit-animation-easing` tokens.
- 2b5a888: Popovers now fade out when the user prefers reduced motion, matching how they fade in, instead of disappearing at once. The popover docs now list the animation tokens that exist (`--forge-popover-animation-enter-duration`, `--forge-popover-zoom-exit-timing` and so on). The old names in the docs, such as `--forge-popover-zoom-duration`, never had any effect.
- 2b5a888: Respect reduced motion in more components, fading instead of moving where possible.
  - Tooltips fade in without sliding.
  - Drawers and modal drawers fade in place instead of sliding in and out.
  - Split view panels fade instead of sliding when they open and close.
  - View switchers with the slide animation switch views at once, without animating height. The fade animation still fades.
  - Tab bars scroll to the selected tab, and with the scroll buttons, without smooth scrolling.
  - Skeletons no longer show the loading shimmer.
  - Checkboxes and switches keep their color fade, but the checkmark appears at once and the switch handle moves without sliding or scaling. Before, reduced motion turned off every transition.
  - Expansion panel content fades in instead of opening and closing with no transition.
  - View switchers no longer wait forever for a transition that doesn't run, such as when the duration is set to 0.
- 2b5a888: Respect reduced motion in the focus indicator, open icon and slider. The focus indicator no longer animates its ring, the open icon no longer animates its rotation, and the slider value label appears without scaling when the user prefers reduced motion. Previously these rules were ignored.
- 2b5a888: Fix two animations that misbehaved when interrupted.
  - The tab bar indicator no longer jumps when the active tab changes while it's still sliding. It now continues from where it is on screen.
  - Fields no longer keep their floating label animation state when the label floats back before the animation finishes, or when the label can't animate (it isn't inset, or the density is extra small). That leftover state could keep the wrong input styles applied.

## 3.29.0

### Features

- 4078203: **internal**: add a `@tylertech/forge/internal` entry that shares a few internals with first-party Forge packages such as `@tylertech/forge-labs`. It is not public API, so application code should not import from it. Its exports stay stable within a forge major so first-party packages can peer on `^`. `hideWhenEmpty` now also works when applied directly to a `<slot>` element, which it previously always hid.
- e928a5e: **landing-page-layout**: migrate landing page layout component from forge-extended

  Import it from its own subpath: `import '@tylertech/forge/landing-page-layout';`

- ad86a6f: **table**: add `label`, `labelledby`, `describedby`, `labelledByElements`, and `describedByElements` to `forge-table`, applied to its rendered `<table>`, so apps can name and describe a table without reaching into its markup

### Bug Fixes

- 19fb6a8: **expansion-panel**: let Enter and Space activate interactive elements nested in the trigger instead of toggling the panel, and stop a `forge-button` trigger from toggling twice on Space
- 5c27bac: **listbox**: set `tabindex` when connected instead of during construction
- 72d5cfe: **icon**: apply icons during the Lit update instead of queuing a `setTimeout` per icon, so rendering many icons no longer floods the task queue with zero-delay timers

## 3.28.0

### Features

- 024be8b: **app-launcher**: add `loaded` to show an empty state when there are no apps

  Empty `relatedApps` and `allApps` still show the loading skeleton by default. Set `loaded` once your request finishes, and if both lists are empty the launcher shows "No applications found" (the `empty-state-text` slot) instead of loading forever.

- db8aac5: list the allowed values of attributes and properties in the custom elements manifest

  Attributes and properties typed with a type alias, such as `forge-stepper`'s `layout-mode` (`StepperLayoutMode`), now include a `parsedType` with the values it allows (`'fixed' | 'clustered'`). `vscode.html-custom-data.json` uses these to suggest attribute values in VS Code instead of the type name. The existing `type` field is unchanged.

- 8dcca2e: **tree**: add `dense` to render tree items with a reduced height and smaller text
- 8dcca2e: **tree**: add `reorderable` to let users move items within the tree, including into other parents, by dragging or with Alt + Arrow keys

### Bug Fixes

- 3a076bd: **autocomplete**: keep option groups intact when `forceFilter` preserves the selected value
- a3cb7a7: **chip-field**: cancel the Enter keydown when it adds a member so it no longer submits the parent form
- a3cb7a7: **chip-field**: handle Enter, add-on-blur and label connection for an input slotted after the element connects
- 434279e: **select**: cycle through matching options when the same character is typed repeatedly
- 8dcca2e: **tree-item**: remove the extra gap around slots with no content

### Performance

- 8dcca2e: reduce re-renders and DOM work in components that hide empty slots

  Updates to slotted content in `forge-app-bar`, `forge-content-scaffold`, `forge-count-card`, `forge-process-step`, `forge-structured-card`, `forge-timeline-item`, and `forge-tree-item` now trigger fewer component re-renders and style updates, and each instance uses fewer event listeners. This is most noticeable on pages with many of these components. There are no API or visual changes.

## 3.27.0

### Bug Fixes

- 88f580d: **button**: preserve a consumer-provided `aria-disabled` and restore it when `disabled` is toggled off, keeping any value the consumer set while the button was disabled
- 891be09: **calendar**: empty leading and trailing cells in the date grid are now hidden `gridcell` elements, satisfying the ARIA grid pattern
- e8f8719: **focus-indicator**: keep the focus indicator on its anchor when the layout shifts, such as when a page scrollbar disappears. The position is now checked every frame while the indicator is active.
- e8f8719: **focus-indicator**: hide the focus indicator when its target is scrolled out of view inside a scroll container, and trim it at the container edge when the target is partially scrolled out
- 57092e5: **tooltip**: keep the anchor's hover state while the tooltip animates in
- 57092e5: **tooltip**: open a hovered anchor's tooltip immediately, without the delay or slide-in animation, while another tooltip is open
- 57092e5: **tooltip**: skip the slide animation and keep the fade when the user prefers reduced motion

### Dependencies

- Updated dependencies [0f77043]
  - @tylertech/forge-tokens@0.3.0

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

## 3.26.0

### Bug Fixes

- 7065830: **structured-card**: stop reserving space for an empty header or footer

### Dependencies

- Updated dependencies [971e128]
  - @tylertech/forge-tokens@0.2.0

### Other Changes

- 971e128: Added an optional `forge-ai.css` stylesheet that themes components with an AI gradient when the `forge-ai` class is applied. It styles field components (`forge-text-field`, `forge-select`, `forge-chip-field`, and the date, time, and autocomplete components) with a gradient outline and background. It is available from the package at `@tylertech/forge/dist/forge-ai.css` and from the CDN.
- 971e128: The global design tokens and their Sass utilities now come from the new `@tylertech/forge-tokens` package, which is a new dependency. The `@tylertech/forge/sass/core/styles/*` modules (including `core/styles/tokens/*`) are deprecated. They continue to work and forward to the new package, but now warn at compile time and will be removed in the next major version. Import the equivalent modules from `@tylertech/forge-tokens/sass/*` instead, for example `@tylertech/forge-tokens/sass/theme`. The generated CSS is unchanged.

## 3.25.1

### Bug Fixes

- f0e56e1: restore deprecated Sass token paths removed in 3.25

## 3.25.0

### Bug Fixes

- 262f71c: **chip-field**: prevent popover from closing immediately when the label is clicked
- f65f9d6: **focus-indicator**: show the focus indicator when the anchor ignores pointer events and the target is visible, including inputs in text fields

### Dependencies

- Updated dependencies [3a0eed4]
  - @tylertech/forge-tokens@0.1.0

### Other Changes

- 3a0eed4: The global design tokens and their Sass utilities now come from the new `@tylertech/forge-tokens` package, which is a new dependency. The `@tylertech/forge/sass/core/styles/*` modules (including `core/styles/tokens/*`) are deprecated. They continue to work and forward to the new package, but now warn at compile time and will be removed in the next major version. Import the equivalent modules from `@tylertech/forge-tokens/sass/*` instead, for example `@tylertech/forge-tokens/sass/theme`. The generated CSS is unchanged.

## 3.24.1

### Documentation

- a4d4c99: **confirmation-dialog**: describe the `forge-confirmation-dialog-action` event's `{ value, reason }` payload and that it's cancelable

## 3.24.0

### Features

- fc72092: **dialog**: add `labelledBy`, `describedBy`, `labelledByElements`, and `describedByElements` properties to associate labelling and describing elements across the shadow boundary

### Bug Fixes

- 50e6abf: **app-layout**: place content without a `slot` attribute in the body grid area so it positions correctly at all breakpoints

## 3.23.0

### Features

- d1c657b: **breadcrumb**: add `forge-breadcrumb`, `forge-breadcrumb-item`, and `forge-breadcrumb-overflow-menu` components
- d24ac99: **app-launcher**: dispatch a standard `toggle` event (`ToggleEvent`) when the app launcher opens or closes
- 2340db2: Add `description` to each category and token in `design-tokens.json`.

### Bug Fixes

- 41ab86d: **button**: sync the `disabled` attribute with the `disabled` property synchronously
- ca4f1c7: **focus-indicator**: hide focus indicator when anchor element is completely obscured
- 61832ae: **table**: reposition the sort button as a sibling of header template content to prevent interactive content being included among presentational children
- cdc8be2: **user-profile**: propagate `--forge-avatar-background` and `--forge-avatar-color` to the popover avatar

## 3.22.0

### Minor Changes

- d894f4e: Added a `design-tokens.json` file to the package containing the global spacing, animation, border, elevation, shape, layering, and color emphasis tokens with their resolved values.
- 8cbb441: **design-tokens**: added the `--forge-theme-*` theme tokens to `design-tokens.json`, grouped by role (`brand`, `primary`, `secondary`, `tertiary`, `surface`, `text`, `success`, `error`, `warning`, `info`, `outline`). Theme tokens include a `values` object with resolved `light` and `dark` values. Schema version is now `1.1.0`.

## 3.21.0

### Minor Changes

- da6d0c4: deprecate: `<forge-stepper>` and `<forge-step>` are deprecated and will be removed in a future release. Use `<forge-process-stepper>` and `<forge-process-step>` instead.
- ea6ee64: feat(typography): add kbd style and css class
- e922a5c: feat(option): enable declarative usage in listbox

  Breaking changes:
  - `HTMLElementTagNameMap['forge-option']` now types to `OptionComponent` instead of the deprecated `IOptionComponent`.

- 7f3f8e9: feat(keyboard-shortcut): add scoped keyboard shortcut handling
- 7f3f8e9: feat(keyboard-shortcut): add the `action` property with a `click` value to activate a button without custom scripting
- 7f3f8e9: feat(keyboard-shortcut): enable multi-step key sequences with steps in a sequence separated by a space

  Breaking changes:
  - alternative key combinations are now separated by commas

- 7f3f8e9: feat(keyboard-shortcut): add `mod` key alias that maps to `meta` on Apple platforms and `control` elsewhere
- 7f3f8e9: feat(keyboard-shortcut): add `registerKeyboardShortcut()` to register a shortcut imperatively, without rendering an element
- 7f3f8e9: feat(keyboard-shortcut): add `formatKeyboardShortcutBinding()` to format a key binding for display, using platform-appropriate modifier labels (`Ctrl+K Ctrl+C` on PC, `Cmd+K Cmd+C` on Apple platforms)
- 7f3f8e9: feat(keyboard-shortcut): automatically set `aria-keyshortcuts` on the anchor element when `anchorAccessibility` is `'auto'` (the default) and the shortcut is a single step
- ea6ee64: feat(kbd): add kbd component for showing keyboard input
- cb6e6e1: feat(process-stepper): add process stepper component
- cb6e6e1: feat(process-step): add process step component
- b44865d: feat(stack): migrate to lit
- b44865d: feat(stack): allow `gap` to be set to a spacing token size (`xxxs` through `xxxl`)
- e922a5c: feat(listbox): add listbox component
- e922a5c: feat(option-group): enable declarative usage in listbox

### Patch Changes

- db3de60: fix(date-picker): Emit `forge-date-picker-change` when the input value is coerced to a different date on blur.
  fix(date-picker): When `showMaskFormat` is enabled, single digit months and days are now padded when the
  cursor moved to the next segment (typing `42125` produces `04/21/25`), and typing `/` after a single digit pads that
  segment.
- ba12107: fix(icon-button): only expose `aria-pressed` in toggle mode
- 38457e6: fix(button): set tabindex and other disabled-related attributes synchronously
- 465d3c4: fix(process-stepper): hide the step number on the half-filled marker of a numbered current or in-progress step
- fa01a32: fix(button): button interfaces extend HTMLElement
- b012fbc: fix(tab-bar): fix `scroll-buttons` causing the tab bar to steal focus from elements outside of it
- Updated dependencies [ea6ee64]
  - @tylertech/forge-core@3.6.0

## 3.20.0

### Minor Changes

- 696fc4d: Export `VirtualElement` from the public API. It was previously only reachable through the
  `@tylertech/forge/esm/core/utils/position-utils` deep path, which does not resolve under
  `NodeNext` module resolution.

## 3.19.0

### Minor Changes

- 86c89ee: feat(icon-button): implement invoker commands api
- 86c89ee: feat(button): implement invoker commands api
- 86c89ee: feat(icon-button): migrate to lit
- 86c89ee: feat(button): migrate to lit
- 86c89ee: feat(floating-action-button): migrate to lit
- 86c89ee: feat(floating-action-button): implement invoker commands api
- 0d3ae25: feat(focus-indicator): render in top layer

### Patch Changes

- 8bbd3de: fix(dialog): prevent dialog from losing initial focus due to Chrome focus-within propagation bug

## 3.18.0

### Minor Changes

- 95d74ca: feat(app-bar-menu-button): add `expanded`, `controls`, and `hasPopup` properties for ARIA state on the internal button
- 49aa4bc: feat(menu): add an `onSelect` callback to menu options so each option can carry its own handler instead of branching on the `forge-menu-select` event value

### Patch Changes

- f658799: fix: guard against attempts to redefine Forge components (this is a temporary workaround that will be reverted in v4)

## 3.17.0

### Minor Changes

- 2f37973: feat(app-launcher): migrate app launcher and app launcher link components from forge-extended
- 2f37973: feat(app-layout): migrate app layout component from forge-extended
- 2f37973: feat(busy-indicator): migrate busy indicator component from forge-extended
- 2f37973: feat(confirmation-dialog): migrate confirmation dialog component from forge-extended
- 2f37973: feat(content-scaffold): migrate content scaffold component from forge-extended
- 2f37973: feat(count-card): migrate count card component from forge-extended
- 2f37973: feat(footer): migrate footer and footer-item components from forge-extended
- 2f37973: feat(multi-select-header): migrate multi select header component from forge-extended
- 2f37973: feat(quantity-field): migrate quantity field component from forge-extended
- 2f37973: feat(responsive-toolbar): migrate responsive toolbar component from forge-extended
- 2f37973: feat(structured-card): migrate structured card component from forge-extended
- 0ec03e3: Added i18n slots/labels to `forge-theme-toggle` and synced its state with OS `prefers-color-scheme` changes. Added a `groupAriaLabel` property on `forge-theme-toggle` and a `themeToggleAriaLabel` pass-through on `forge-user-profile`, along with `theme-toggle-title`/`theme-toggle-light-label`/`theme-toggle-dark-label`/`theme-toggle-system-label` slots for translating the embedded theme toggle. Regenerated the Angular wrappers to expose the new inputs.
- 2f37973: feat(theme-toggle): migrate theme toggle component from forge-extended
- 2f37973: feat(user-profile): migrate user profile and profile link components from forge-extended

### Patch Changes

- bbcc817: fix: add `./sass/*` subpath to package `exports` so Sass imports resolve
- 6f06747: chore(deps): upgrade sass to 1.101.6
- 5492215: fix: migrate usages of deprecated sass functions

## 3.16.2

### Patch Changes

- 2388ce8: fix(autocomplete): document the second `value` parameter of the `filter`/`forceFilter` callback used for value-to-label resolution
- 2388ce8: fix(page-state): correct `@slot` documentation from `actions` to `action` to match the actual template slot name
- 2388ce8: fix(select): implement the `readonly` property so setting it no longer throws at runtime; the dropdown can still be opened to browse options, but the value can no longer be changed

## 3.16.1

### Patch Changes

- dba81e7: fix(paginator): allow default page size that is not in page size options
- dba81e7: fix(paginator): hide page size options select when page size options is a null value or empty array
- 236a995: docs(paginator): fix storybook build error
- Updated dependencies [dba81e7]
  - @tylertech/forge-core@3.5.1

## 3.16.0

### Minor Changes

- b555bdd: fix(secret): reduce default icon button size
- 4362fba: feat(dialog): migrate to Lit
- 79c3d06: feat(paginator): migrate to Lit
- b555bdd: feat(secret): add button size token

### Patch Changes

- 79c3d06: fix(paginator): ensure button labels are announced by accessibility tools
- 691a79d: fix(dialog): set focus on first focusable descendent element when opened as modal
- Updated dependencies [691a79d]
  - @tylertech/forge-core@3.5.0

## 3.15.2

### Patch Changes

- 7260080: fix(tabs): detect all descendent tabs of tab bar

## 3.15.1

### Patch Changes

- 3be1f74: fix(tabs): fix error when upgrading tab element

## 3.15.0

### Minor Changes

- d28a72e: feat(skip-link): migrate to lit
- ea1082a: feat(timeline): add timeline component
- a600f23: feat(tabs): support named tabs
- 35922fc: feat(tabs): enable tab removal via keyboard
- 27787b4: feat(avatar): show default image when an image url or text is absent
- a600f23: feat(tabs): add tab panel component
- 35922fc: feat(tabs): migrate to lit
- ea1082a: feat(timestamp): add timestamp component

### Patch Changes

- c25ede1: fix(icon): synchronously render icons which don't require loading
- 60ac10b: fix(button-toggle): select with enter key
- 19d2237: feature(toolbar): convert to Lit
- a600f23: fix(tabs): stabilize active tab state in fewer update cycles
- f6806ee: fix(calendar-dropdown): remove disallowed aria-selected attribute
- efc46d0: fix(autocomplete): prevent stale dropdown popovers by destroying previous instances
- 8e6efa6: fix(time-picker): preserve typed leading zeros in hours, minutes, and seconds
- 6788bf9: fix(chip-field): initialize has-members class for pre-slotted chips
- df76d15: fix(button-area): prevent slotted content disappearing when button receives focus
- a600f23: fix(tabs): stabilize active tab state synchronously
- 323ca11: feat(skeleton): migrated to lit
- 6788bf9: fix(stepper, button-toggle): properly remove slot-change event listeners
- 53d8510: fix(select): keyboard navigation from selected option after mouse click open
- 83a9932: fix(time-picker): display midnight (00:00) value when set before connected to the DOM
- Updated dependencies [ea1082a]
- Updated dependencies [35922fc]
  - @tylertech/forge-core@3.4.0

## 3.14.4

### Patch Changes

- 122e8b4: fix(globalconfig): add duck-type fallback for instanceof check
- Updated dependencies [122e8b4]
  - @tylertech/forge-core@3.3.1

## 3.14.3

### Patch Changes

- aef050e: fix(autocomplete): always send value when executing filter callback during initialization

## 3.14.2

### Patch Changes

- cea015c: fix(button-area): fix internal button being directly clickable
- e13e6b3: feat: create global configuration decorator
- e13e6b3: fix(field): fix global configuration overriding externally set property values

## 3.14.1

### Patch Changes

- 04335f5: fix(secret): prevent unexpected icon button size when line-height is set to normal
- 1285d1a: fix(calendar): fixed menu animation state sync issue causing blank month & year menus
- 8dc52f3: fix(expansion-panel): fix open-icon sync with expansion-panel

## 3.14.0

### Minor Changes

- 956c3cd: feat(open-icon): migrate to lit
- ade1338: feat(icon): migrate to lit
- e0f93f5: feat(divider): migrate to lit
- 1631521: Add disabled custom state to the button area component
- b0bf93a: Added ability to render a tfoot element on the forge table component
- c6eb4fb: feat(expansion-panel): migrate to lit
- 956c3cd: feat(open-icon): add open state
- aff31a2: feat(autocomplete): add empty state support
- 1631521: Add support for buttons areas to connect to buttons placed outside the button slot
- 72a079f: fix(table): prevent old filter listeners from accumulating
- 1631521: Convert the button area component to Lit
- 73ea617: feat(secret): create secret component
- 21af3d5: feat: Conversion to monorepo and package build updates
- c6eb4fb: feat(expansion-panel): add open and horizontal css states
- d304fe1: feat(keyboard-shortcut): migrate to lit
- 1631521: Allow anchor links to be used with button areas
- f48e001: feat(accordion): migrate to lit
- c6eb4fb: feat(expansion-panel): closed panel content is findable
- ec66fe7: fix(select): activate selected option when opened via keyboard
- 1631521: Fix cursor misalignment when using a button area with a screen reader
- c6eb4fb: feat(expansion-panel): add name property for linked accordion groups
- 1631521: Add pressed and current state reflection to the button area component
- 8cbba43: feat(app-bar): migrate to lit

### Patch Changes

- f8eae5e: feat(time-picker): sanitize invalid step values to fix infinite loop
- 8894379: fix(menu): prevent synthetic click from closing keyboard-opened menu
- 49f2f79: fix(date-picker): clear input when value set to null with allowInvalidDate
- b7ca449: fix(chip): Ensure remove chip button has the expected default name
- cbeb54f: feat(date-picker-component-delegate): fix onChange to use correct element event to trigger table filter
- 14a1b91: fix(table): preserve select-all indeterminate state across data changes
- 10168d9: chore(deps): upgrade sass to 1.98.0
- 57c52d1: fix(menu): expand cascade menu hover area to full list-item
- 8de3e5f: Fix clickable area on menus around list items
- 085b33b: fix(checkbox): set `aria-checked` to `"mixed"` when indeterminate
- f95fdef: fix(toast): announce content to screen readers when opened
- 5c1f532: fix(autocomplete): prevent dropdown interaction when input disabled
- 6cc615f: fix(radio): escape special characters in radio name for grouping
- 4b822e8: fix(date-picker): open calendar on current month when max is current date
- 8fac7d4: fix(button-area): prevent duplicate click events emitted from host element
- be982ba: fix(paginator): ensure `total`, `pageSize`, and `pageIndex` are finite numbers to avoid invalid values
- 9e53426: fix(checkbox,radio,switch): improve unchecked state contrast ratio
- d9ddfbc: fix(text-field): fix missing for-id pair in async edge case
- 4e03f35: fix(calendar): clamps month on year selection at range boundary
- 1c0b73e: fix(calendar): prevents calendar infinite loop on navigation
- Updated dependencies [9015abf]
- Updated dependencies [f95fdef]
  - @tylertech/forge-core@3.3.0

## 3.13.1

### 🐛 Bug Fix

- fix(tree): export from index [#1042](https://github.com/tyler-technologies-oss/forge/pull/1042) ([@MikeMatusz](https://github.com/MikeMatusz))

### Authors: 1

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v3.13.0 (Wed Dec 17 2025)

:tada: This release contains work from new contributors! :tada:

Thanks for all your work!

:heart: Jackson Casey ([@jaxcksn](https://github.com/jaxcksn))

:heart: Angela Lim ([@angelalim-tyler](https://github.com/angelalim-tyler))

#### 🚀 Enhancement

- feat(tree): create tree component [#1035](https://github.com/tyler-technologies-oss/forge/pull/1035) ([@samrichardsontylertech](https://github.com/samrichardsontylertech) [@MikeMatusz](https://github.com/MikeMatusz) [@DRiFTy17](https://github.com/DRiFTy17))
- Feat/exp trigger open icon [#1041](https://github.com/tyler-technologies-oss/forge/pull/1041) ([@eliganemtyler](https://github.com/eliganemtyler))
- feat(autocomplete): add select first option on blur [#1040](https://github.com/tyler-technologies-oss/forge/pull/1040) ([@jaxcksn](https://github.com/jaxcksn) [@DRiFTy17](https://github.com/DRiFTy17))

#### 🐛 Bug Fix

- fix(paginator): remove double focus/highlight on buttons [#1033](https://github.com/tyler-technologies-oss/forge/pull/1033) ([@angelalim-tyler](https://github.com/angelalim-tyler) [@DRiFTy17](https://github.com/DRiFTy17))
- fix(calendar): only emit month change event once when year also changes on next/previous [#1036](https://github.com/tyler-technologies-oss/forge/pull/1036) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 6

- Angela Lim ([@angelalim-tyler](https://github.com/angelalim-tyler))
- Eli Ganem ([@eliganemtyler](https://github.com/eliganemtyler))
- Jackson Casey ([@jaxcksn](https://github.com/jaxcksn))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v3.12.1 (Fri Nov 14 2025)

:tada: This release contains work from a new contributor! :tada:

Thank you, Bobby Choi ([@BobbyTylerChoi](https://github.com/BobbyTylerChoi)), for all your work!

#### 🐛 Bug Fix

- fix(list-dropdown): fix overflow-only tooltips so that they appear whenever text is cut [#1027](https://github.com/tyler-technologies-oss/forge/pull/1027) ([@BobbyTylerChoi](https://github.com/BobbyTylerChoi))

#### 🧪 Tests

- chore: migrate remaining legacy karma-based tests to WTR [#1023](https://github.com/tyler-technologies-oss/forge/pull/1023) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Bobby Choi ([@BobbyTylerChoi](https://github.com/BobbyTylerChoi))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.12.0 (Wed Nov 05 2025)

:tada: This release contains work from new contributors! :tada:

Thanks for all your work!

:heart: Brian Jackson ([@alienriver49](https://github.com/alienriver49))

:heart: Bobby Choi ([@BobbyTylerChoi](https://github.com/BobbyTylerChoi))

:heart: Connor Desmond ([@cdesmondee](https://github.com/cdesmondee))

#### 🚀 Enhancement

- feat(menu): allow for forge-menu to attach to forge-list-item [#1019](https://github.com/tyler-technologies-oss/forge/pull/1019) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(paginator): add interaction methods for convenience [#1012](https://github.com/tyler-technologies-oss/forge/pull/1012) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(list-dropdown): add option to have list item tooltip only appear if list item text has overflowed [#1007](https://github.com/tyler-technologies-oss/forge/pull/1007) ([@BobbyTylerChoi](https://github.com/BobbyTylerChoi))

#### 🐛 Bug Fix

- docs: improve docs for LLM integration [#1020](https://github.com/tyler-technologies-oss/forge/pull/1020) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(toast): pause dismiss timer when focused or hovered for improved a11y compliance [#1021](https://github.com/tyler-technologies-oss/forge/pull/1021) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(state-layer): fix animation flash [#1017](https://github.com/tyler-technologies-oss/forge/pull/1017) ([@DRiFTy17](https://github.com/DRiFTy17))
- Fix/time picker toggle tab index enabled show seconds options [#1018](https://github.com/tyler-technologies-oss/forge/pull/1018) ([@alienriver49](https://github.com/alienriver49))
- fix(drawer): set drawer content inert when closed [#1016](https://github.com/tyler-technologies-oss/forge/pull/1016) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(autocomplete): fix text highlighting for selected options [#1015](https://github.com/tyler-technologies-oss/forge/pull/1015) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(text-field): prevent focus change on clear button mousedown to fix autocomplete clear issue [#1014](https://github.com/tyler-technologies-oss/forge/pull/1014) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(focus-indicator): resolve event listener binding issue preventing focus detection [#1013](https://github.com/tyler-technologies-oss/forge/pull/1013) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(text-field): ensure `aria-invalid` is set on `<input>` element when `invalid` state changes [#1010](https://github.com/tyler-technologies-oss/forge/pull/1010) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(chip): allow remove button to be part of tab order and expose property to control label [#1001](https://github.com/tyler-technologies-oss/forge/pull/1001) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(table): synchronize dense state with select column checkboxes to fix dense row height [#1008](https://github.com/tyler-technologies-oss/forge/pull/1008) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs: fix incorrect JSDoc default value for table select property [#999](https://github.com/tyler-technologies-oss/forge/pull/999) ([@cdesmondee](https://github.com/cdesmondee))

#### 📝 Documentation

- docs(mcp-server): add docs for Forge MCP server [#994](https://github.com/tyler-technologies-oss/forge/pull/994) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 4

- Bobby Choi ([@BobbyTylerChoi](https://github.com/BobbyTylerChoi))
- Brian Jackson ([@alienriver49](https://github.com/alienriver49))
- Connor Desmond ([@cdesmondee](https://github.com/cdesmondee))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.11.0 (Thu Sep 25 2025)

#### 🚀 Enhancement

- feat(select): add "Select all" functionality [#989](https://github.com/tyler-technologies-oss/forge/pull/989) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(list): add support for additional content slot in list items for better accessibility [#981](https://github.com/tyler-technologies-oss/forge/pull/981) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(focus-indicator): refactor to use Lit [#960](https://github.com/tyler-technologies-oss/forge/pull/960) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: update sass, typescript, storybook, and bump other dependencies [#988](https://github.com/tyler-technologies-oss/forge/pull/988) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 🐛 Bug Fix

- chore: improve and standardize component summary comments [#991](https://github.com/tyler-technologies-oss/forge/pull/991) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(tooltip): allow hovering tooltip for accessibility compliance [#985](https://github.com/tyler-technologies-oss/forge/pull/985) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(list-item): update keyboard interactions to trigger on keyup [#984](https://github.com/tyler-technologies-oss/forge/pull/984) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(table): replace outline style with focus indicator for improved accessibility and consistency [#987](https://github.com/tyler-technologies-oss/forge/pull/987) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(tooltip): open when focused via keyboard [#983](https://github.com/tyler-technologies-oss/forge/pull/983) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(profile-button): update tooltip text and add deprecation notice in docs [#982](https://github.com/tyler-technologies-oss/forge/pull/982) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: update to node 22 and adjust when workflows are triggered [#980](https://github.com/tyler-technologies-oss/forge/pull/980) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.10.5 (Thu Sep 11 2025)

#### 🐛 Bug Fix

- fix(menu): update offset and fallback placements for improved child menu positioning [#977](https://github.com/tyler-technologies-oss/forge/pull/977) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(dialog): allow for moving dialog outside of viewport but move back into view when released [#976](https://github.com/tyler-technologies-oss/forge/pull/976) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(expansion-panel): update connected check [#971](https://github.com/tyler-technologies-oss/forge/pull/971) ([@eliganemtyler](https://github.com/eliganemtyler))
- Fix/toast default duration [#970](https://github.com/tyler-technologies-oss/forge/pull/970) ([@eliganemtyler](https://github.com/eliganemtyler))

#### Authors: 2

- Eli Ganem ([@eliganemtyler](https://github.com/eliganemtyler))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.10.4 (Fri Aug 01 2025)

#### 🐛 Bug Fix

- fix(tab-bar): fixed a bug where child tabs were not synchronizing with the active tab state [#967](https://github.com/tyler-technologies-oss/forge/pull/967) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.10.3 (Wed Jul 30 2025)

#### 🐛 Bug Fix

- feat(date-range-picker): fixed a bug where the input mask was not being destroyed on end date input if turning off the mask [#966](https://github.com/tyler-technologies-oss/forge/pull/966) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.10.2 (Wed Jul 30 2025)

#### 🐛 Bug Fix

- fix(field): add overflow and isolation token to the inner container element [#965](https://github.com/tyler-technologies-oss/forge/pull/965) ([@nickonometry](https://github.com/nickonometry))
- fix(menu): allow cascading menus to use bottom and top placements if left or right isn't available [#964](https://github.com/tyler-technologies-oss/forge/pull/964) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Nick Andrews ([@nickonometry](https://github.com/nickonometry))

---

# v3.10.1 (Thu Jul 24 2025)

#### 🐛 Bug Fix

- fix(time-picker): allow min and max to wrap around midnight [#963](https://github.com/tyler-technologies-oss/forge/pull/963) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(app-bar-profile-button): fixed a bug where the popover could get destroyed before the animation completes [#961](https://github.com/tyler-technologies-oss/forge/pull/961) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.10.0 (Tue Jul 15 2025)

#### 🚀 Enhancement

- feat(date-picker): add new `dateFormat` and `shortcuts` APIs to allow for alternative built-in date formats [#959](https://github.com/tyler-technologies-oss/forge/pull/959) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 🐛 Bug Fix

- fix(FAB): remove size detection logic in favor of label slotted content only [#958](https://github.com/tyler-technologies-oss/forge/pull/958) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(list): move margins from host to internal container element [#957](https://github.com/tyler-technologies-oss/forge/pull/957) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.9.2 (Wed Jul 02 2025)

:tada: This release contains work from a new contributor! :tada:

Thank you, Rob Jacobs ([@RobJacobs](https://github.com/RobJacobs)), for all your work!

#### 🐛 Bug Fix

- fix(expansion-panel): trigger toggle from keyup event [#955](https://github.com/tyler-technologies-oss/forge/pull/955) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix: use modern styles for visually hidden content [#956](https://github.com/tyler-technologies-oss/forge/pull/956) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(overlay): do not hide overlay by default when clipped by ancestors [#952](https://github.com/tyler-technologies-oss/forge/pull/952) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(date-picker): remove timestamp when setting "today" date [#954](https://github.com/tyler-technologies-oss/forge/pull/954) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(date-picker): toggle button will inherit density of text field if necessary [#953](https://github.com/tyler-technologies-oss/forge/pull/953) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(badge): update gap spacing [#938](https://github.com/tyler-technologies-oss/forge/pull/938) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(table): remove head cell filter vertical align style (#915) [#948](https://github.com/tyler-technologies-oss/forge/pull/948) ([@RobJacobs](https://github.com/RobJacobs))
- chore: eslint v9 upgrade [#950](https://github.com/tyler-technologies-oss/forge/pull/950) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 📝 Documentation

- docs(typography): add link docs [#945](https://github.com/tyler-technologies-oss/forge/pull/945) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: update storybook [#944](https://github.com/tyler-technologies-oss/forge/pull/944) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Rob Jacobs ([@RobJacobs](https://github.com/RobJacobs))

---

# v3.9.1 (Thu Jun 12 2025)

#### 🐛 Bug Fix

- fix(tooltip): do not render empty tooltips [#942](https://github.com/tyler-technologies-oss/forge/pull/942) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(color-picker): fixed a bug related to the hex format and gradient cursor position [#941](https://github.com/tyler-technologies-oss/forge/pull/941) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(menu): use `arrow_right_alt` icon for cascading menus with v2 icons [#940](https://github.com/tyler-technologies-oss/forge/pull/940) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.9.0 (Mon Jun 09 2025)

:tada: This release contains work from new contributors! :tada:

Thanks for all your work!

:heart: Joe Nunnelley ([@JoeNunnelley](https://github.com/JoeNunnelley))

:heart: Beau Christian ([@bctt](https://github.com/bctt))

#### 🚀 Enhancement

- chore(deps-dev): bump eazy-logger from 4.0.1 to 4.1.0 [#927](https://github.com/tyler-technologies-oss/forge/pull/927) ([@dependabot[bot]](https://github.com/dependabot[bot]))
- chore(deps): bump koa from 2.15.3 to 2.16.1 [#925](https://github.com/tyler-technologies-oss/forge/pull/925) ([@dependabot[bot]](https://github.com/dependabot[bot]))
- feat: update dependencies [#933](https://github.com/tyler-technologies-oss/forge/pull/933) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(popover): added new `distinct` API to support popover groups [#929](https://github.com/tyler-technologies-oss/forge/pull/929) ([@DRiFTy17](https://github.com/DRiFTy17))
- Feat/table before render event [#930](https://github.com/tyler-technologies-oss/forge/pull/930) ([@eliganemtyler](https://github.com/eliganemtyler))
- feat: upgrade tyler-icons to consolidated v2.x version [#911](https://github.com/tyler-technologies-oss/forge/pull/911) ([@DRiFTy17](https://github.com/DRiFTy17))
- Feat/table render event [#919](https://github.com/tyler-technologies-oss/forge/pull/919) ([@eliganemtyler](https://github.com/eliganemtyler))

#### 🐛 Bug Fix

- fix(dialog): fixed a bug where the backdrop could still be clicked if persistent is set after open [#937](https://github.com/tyler-technologies-oss/forge/pull/937) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: silence mixed-decls warning in vite [#934](https://github.com/tyler-technologies-oss/forge/pull/934) ([@DRiFTy17](https://github.com/DRiFTy17))
- Security Code Scanning - configuration files [#923](https://github.com/tyler-technologies-oss/forge/pull/923) ([@JoeNunnelley](https://github.com/JoeNunnelley))
- Dependency reviewer [#920](https://github.com/tyler-technologies-oss/forge/pull/920) ([@JoeNunnelley](https://github.com/JoeNunnelley))
- fix(popover): fixed a bug where popovers open after current were closing when hovered [#931](https://github.com/tyler-technologies-oss/forge/pull/931) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: consolidating various defineXComponent calls to use the standard forge-core defineCustomElement call [#912](https://github.com/tyler-technologies-oss/forge/pull/912) ([@bctt](https://github.com/bctt))
- fix(view-switcher): output height and width tokens on host element [#917](https://github.com/tyler-technologies-oss/forge/pull/917) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- fix(toolbar): Apply min-width to grid center slots to allow overflows [#909](https://github.com/tyler-technologies-oss/forge/pull/909) ([@Alanoll](https://github.com/Alanoll))

#### 📝 Documentation

- Storybook v9 upgrade [#939](https://github.com/tyler-technologies-oss/forge/pull/939) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs: add required field markup section for accessibility in TextFiel… [#936](https://github.com/tyler-technologies-oss/forge/pull/936) ([@Ross-Blakeney](https://github.com/Ross-Blakeney))
- docs(menu): add code snippet for setting up cascading menus [#932](https://github.com/tyler-technologies-oss/forge/pull/932) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 8

- [@dependabot[bot]](https://github.com/dependabot[bot])
- [@Ross-Blakeney](https://github.com/Ross-Blakeney)
- Alan Collins ([@Alanoll](https://github.com/Alanoll))
- Beau Christian ([@bctt](https://github.com/bctt))
- Eli Ganem ([@eliganemtyler](https://github.com/eliganemtyler))
- Joe Nunnelley ([@JoeNunnelley](https://github.com/JoeNunnelley))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v3.8.1 (Wed Apr 09 2025)

#### 🐛 Bug Fix

- fix(expansion-panel): fix connected check [#904](https://github.com/tyler-technologies-oss/forge/pull/904) ([@eliganemtyler](https://github.com/eliganemtyler) [@DRiFTy17](https://github.com/DRiFTy17))
- fix(list-item): fixed a bug where multiple clicks on the interactive element could occur [#905](https://github.com/tyler-technologies-oss/forge/pull/905) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore(dialog): remove unused slide direction values from `DialogAnimationType` [#906](https://github.com/tyler-technologies-oss/forge/pull/906) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 📝 Documentation

- docs(paginator): add missing slot docs [#907](https://github.com/tyler-technologies-oss/forge/pull/907) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Eli Ganem ([@eliganemtyler](https://github.com/eliganemtyler))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.8.0 (Thu Apr 03 2025)

:tada: This release contains work from a new contributor! :tada:

Thank you, Eli Ganem ([@eliganemtyler](https://github.com/eliganemtyler)), for all your work!

#### 🚀 Enhancement

- feat: expose popover APIs in select, autocomplete, and menu [#899](https://github.com/tyler-technologies-oss/forge/pull/899) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(app-bar): remove default auto-theming in favor of scoped CSS variables and theme attribute [#894](https://github.com/tyler-technologies-oss/forge/pull/894) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(scrollbar): add `variable` mixin for consistent usage with other modules [#897](https://github.com/tyler-technologies-oss/forge/pull/897) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(dialog): add "reason" for why dialog is about to close to event `detail` [#875](https://github.com/tyler-technologies-oss/forge/pull/875) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(badge): refactor to use Lit [#879](https://github.com/tyler-technologies-oss/forge/pull/879) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(card): refactor to use Lit [#874](https://github.com/tyler-technologies-oss/forge/pull/874) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(dialog): automatically apply `height: auto` to slotted `<forge-scaffold>` [#866](https://github.com/tyler-technologies-oss/forge/pull/866) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: update imask dependency from 6.6.1 to 7.1.3 [#870](https://github.com/tyler-technologies-oss/forge/pull/870) ([@DRiFTy17](https://github.com/DRiFTy17))
- Feat/expansion panel target button [#775](https://github.com/tyler-technologies-oss/forge/pull/775) ([@eliganemtyler](https://github.com/eliganemtyler) [@DRiFTy17](https://github.com/DRiFTy17))
- chore: upgrade typescript to 5.8.2 [#871](https://github.com/tyler-technologies-oss/forge/pull/871) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 🐛 Bug Fix

- fix: readopt styles in Lit-based components when adopted [#900](https://github.com/tyler-technologies-oss/forge/pull/900) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(app-bar): remove default width to allow for wider logos without overriding styles [#896](https://github.com/tyler-technologies-oss/forge/pull/896) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(table): fixed a bug where the table head cell border could be hidden [#895](https://github.com/tyler-technologies-oss/forge/pull/895) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix: updated how overlay positioning is handled when overflowing the viewport bounds [#883](https://github.com/tyler-technologies-oss/forge/pull/883) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(dialog): update accessible label and description handling for improved ARIA support [#888](https://github.com/tyler-technologies-oss/forge/pull/888) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix: enable Lit-based component compatibility with Forge `@customElement` decorator [#889](https://github.com/tyler-technologies-oss/forge/pull/889) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(select): fix duplicate `label` CSS part [#892](https://github.com/tyler-technologies-oss/forge/pull/892) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore(stepper-constants): fix to set explicit index type for compatibility [#887](https://github.com/tyler-technologies-oss/forge/pull/887) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(autocomplete): fixed an issue where aria-controls attr was being removed when the popover closed [#882](https://github.com/tyler-technologies-oss/forge/pull/882) ([@nickonometry](https://github.com/nickonometry))
- fix(table): fixed a bug where pressing space key would not trigger row selection handling [#877](https://github.com/tyler-technologies-oss/forge/pull/877) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(switch): improve contrast when disabled [#885](https://github.com/tyler-technologies-oss/forge/pull/885) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(list-item): fix regression related to slotted `<button>` width applying to other child elements [#884](https://github.com/tyler-technologies-oss/forge/pull/884) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(profile-card): focus profile button before sign out button if available [#881](https://github.com/tyler-technologies-oss/forge/pull/881) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(app-bar-profile-button): adjust default tooltip placement [#880](https://github.com/tyler-technologies-oss/forge/pull/880) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(dialog): use capturing keydown listener [#869](https://github.com/tyler-technologies-oss/forge/pull/869) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(button): use grid layout instead of flex to avoid text nodes collapsing [#867](https://github.com/tyler-technologies-oss/forge/pull/867) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: revert `eslint-config-prettier` version upgrade [#876](https://github.com/tyler-technologies-oss/forge/pull/876) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(avatar): hide text when image is rendered [#863](https://github.com/tyler-technologies-oss/forge/pull/863) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: move `toggleState()` helper to general utils and export from lib [#864](https://github.com/tyler-technologies-oss/forge/pull/864) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: bump dependency versions [#873](https://github.com/tyler-technologies-oss/forge/pull/873) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 📝 Documentation

- docs(paginator): add docs about the alternative variant [#878](https://github.com/tyler-technologies-oss/forge/pull/878) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: demo cleanup [#886](https://github.com/tyler-technologies-oss/forge/pull/886) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs: improve documentation across various pages [#865](https://github.com/tyler-technologies-oss/forge/pull/865) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs: fix demo style code formatting [#872](https://github.com/tyler-technologies-oss/forge/pull/872) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 🔩 Dependency Updates

- chore: fix lint warning due to typescript compatibility with legacy shared lint rules package [#890](https://github.com/tyler-technologies-oss/forge/pull/890) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 3

- Eli Ganem ([@eliganemtyler](https://github.com/eliganemtyler))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Nick Andrews ([@nickonometry](https://github.com/nickonometry))

---

# v3.7.0 (Fri Mar 07 2025)

:tada: This release contains work from new contributors! :tada:

Thanks for all your work!

:heart: John Bowen ([@jm-boop](https://github.com/jm-boop))

:heart: Scott Shirley ([@ScottTylerTech](https://github.com/ScottTylerTech))

#### 🚀 Enhancement

- feat(field): expose `class="outline"` element as a CSS part [#846](https://github.com/tyler-technologies-oss/forge/pull/846) ([@jm-boop](https://github.com/jm-boop))
- feat(menu): added support for option tooltips [#851](https://github.com/tyler-technologies-oss/forge/pull/851) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs: add support for grouped menu options in documentation and stories [#858](https://github.com/tyler-technologies-oss/forge/pull/858) ([@ScottTylerTech](https://github.com/ScottTylerTech))

#### 🐛 Bug Fix

- fix(tabs): fixed a bug where the scroll buttons were not being shown/hidden when tabs are dynamically added/removed [#859](https://github.com/tyler-technologies-oss/forge/pull/859) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(list-item): improve overflow handling on slotted `<button>` elements [#860](https://github.com/tyler-technologies-oss/forge/pull/860) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(field): do not show required asterisk if no label is present [#861](https://github.com/tyler-technologies-oss/forge/pull/861) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(field): ensure that enabled field inputs use the text cursor [#856](https://github.com/tyler-technologies-oss/forge/pull/856) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- fix(popover): enable compatibility with older browsers if `checkVisibility()` API is not available [#857](https://github.com/tyler-technologies-oss/forge/pull/857) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(select): fixed a bug where the inset label would not float if the value was set while the dropdown is open [#849](https://github.com/tyler-technologies-oss/forge/pull/849) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(time-picker): remove extra icon margin [#853](https://github.com/tyler-technologies-oss/forge/pull/853) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- chore: make storybook deployment dependent on release succeeding [#843](https://github.com/tyler-technologies-oss/forge/pull/843) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 📝 Documentation

- docs(design-tokens): rename "Theme" tokens page to "Color" [#854](https://github.com/tyler-technologies-oss/forge/pull/854) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs(tooltip): improve anchoring docs [#850](https://github.com/tyler-technologies-oss/forge/pull/850) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs: upgrade storybook to v8.6.0 [#848](https://github.com/tyler-technologies-oss/forge/pull/848) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 4

- John Bowen ([@jm-boop](https://github.com/jm-boop))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- Scott Shirley ([@ScottTylerTech](https://github.com/ScottTylerTech))

---

# v3.6.4 (Mon Feb 24 2025)

#### 🐛 Bug Fix

- fix(expansion-panel): fixed a rendering artifact caused by CSS animation [#844](https://github.com/tyler-technologies-oss/forge/pull/844) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.6.3 (Thu Feb 20 2025)

#### 🐛 Bug Fix

- fix(dialog): only force-capture focus when modal [#825](https://github.com/tyler-technologies-oss/forge/pull/825) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(field): only apply hover state when cursor is over container [#842](https://github.com/tyler-technologies-oss/forge/pull/842) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- fix(field): apply default min height to slotted support text elements [#840](https://github.com/tyler-technologies-oss/forge/pull/840) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore(select): fix test syntax [#826](https://github.com/tyler-technologies-oss/forge/pull/826) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 📝 Documentation

- docs(badge): remove unnecessary style in demo code snippet [#841](https://github.com/tyler-technologies-oss/forge/pull/841) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v3.6.2 (Fri Feb 14 2025)

#### 🐛 Bug Fix

- fix(text-field): fixed a bug where the internal value change listener was not safely guarding types [#824](https://github.com/tyler-technologies-oss/forge/pull/824) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(dialog): fixed escape key bug when persistent and improved destroy logic [#823](https://github.com/tyler-technologies-oss/forge/pull/823) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.6.1 (Wed Feb 12 2025)

#### 🐛 Bug Fix

- fix(autocomplete): traverse composed slots when locating input element [#819](https://github.com/tyler-technologies-oss/forge/pull/819) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(dialog): reuse internal accessible elements if `label` or `description` change dynamically [#820](https://github.com/tyler-technologies-oss/forge/pull/820) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.6.0 (Tue Feb 11 2025)

#### 🚀 Enhancement

- feat(icon-button): add new `pressed` property/attribute and deprecate `on` property [#817](https://github.com/tyler-technologies-oss/forge/pull/817) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(switch): add new `checked` property/attribute and deprecate `on` property [#815](https://github.com/tyler-technologies-oss/forge/pull/815) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(dialog): add `mode` to global configuration [#816](https://github.com/tyler-technologies-oss/forge/pull/816) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(dialog): adjust default a11y semantics and add new `label` and `description` APIs for providing ARIA info [#810](https://github.com/tyler-technologies-oss/forge/pull/810) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(avatar): convert to Lit [#812](https://github.com/tyler-technologies-oss/forge/pull/812) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 🐛 Bug Fix

- fix(tab-bar): setting `activeTab` property will no longer focus the tab [#814](https://github.com/tyler-technologies-oss/forge/pull/814) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(button-area): force root element to match size of host [#809](https://github.com/tyler-technologies-oss/forge/pull/809) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- fix(split-view): skip attempting to refit closed panels [#807](https://github.com/tyler-technologies-oss/forge/pull/807) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- fix: exposed `align` token and fixed layout bug with long labels for checkbox, radio, and switch [#803](https://github.com/tyler-technologies-oss/forge/pull/803) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(toolbar): move internal `tablist` role to host element [#811](https://github.com/tyler-technologies-oss/forge/pull/811) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(table): only apply `aria-hidden` on `<th>` elements if `headerTemplate` is not used [#801](https://github.com/tyler-technologies-oss/forge/pull/801) ([@nickonometry](https://github.com/nickonometry))
- docs: fix google analytics tracking for preview pages [#806](https://github.com/tyler-technologies-oss/forge/pull/806) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 📝 Documentation

- docs(vue): add compiler config [#813](https://github.com/tyler-technologies-oss/forge/pull/813) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs(view-all): fix exception in view-all hidden docs page [#804](https://github.com/tyler-technologies-oss/forge/pull/804) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 🧪 Tests

- chore: remove unintentional `fit` usage [#818](https://github.com/tyler-technologies-oss/forge/pull/818) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore(test): filter Lit dev mode warning from test output [#802](https://github.com/tyler-technologies-oss/forge/pull/802) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 3

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Nick Andrews ([@nickonometry](https://github.com/nickonometry))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v3.5.1 (Fri Jan 31 2025)

#### 🐛 Bug Fix

- fix(defineComponents): fixed an exception caused by lit-based components being incompatible with internal Forge API during element definition [#800](https://github.com/tyler-technologies-oss/forge/pull/800) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(list-item): fixed a bug where the selected state overlay could render on top of slotted elements [#799](https://github.com/tyler-technologies-oss/forge/pull/799) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.5.0 (Thu Jan 30 2025)

#### 🚀 Enhancement

- feat(meter): add meter component [#795](https://github.com/tyler-technologies-oss/forge/pull/795) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

#### 🐛 Bug Fix

- fix(button-toggle): no longer reflects the `value` attribute to allow for non-string values to be set via JS property [#788](https://github.com/tyler-technologies-oss/forge/pull/788) ([@DRiFTy17](https://github.com/DRiFTy17))
- Fix/icon button badge dense [#791](https://github.com/tyler-technologies-oss/forge/pull/791) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(label-value): allow for content to wrap long words without overflowing [#790](https://github.com/tyler-technologies-oss/forge/pull/790) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(file-picker): cleanup callback to avoid reference being held which can leak [#792](https://github.com/tyler-technologies-oss/forge/pull/792) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(autocomplete): fixed a bug where the `wrapOptionText` property was not being set on the list dropdown [#794](https://github.com/tyler-technologies-oss/forge/pull/794) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(app-bar-search): fixed a color contrast issue by increasing the color emphasis on the placeholder text due to the transparent background [#798](https://github.com/tyler-technologies-oss/forge/pull/798) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 📝 Documentation

- docs(design-tokens): add elevation tokens page [#789](https://github.com/tyler-technologies-oss/forge/pull/789) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs(table): add action logging for `forge-table-select-all` event [#793](https://github.com/tyler-technologies-oss/forge/pull/793) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs(button-area): add required slotted button to demo [#797](https://github.com/tyler-technologies-oss/forge/pull/797) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v3.4.2 (Fri Jan 17 2025)

#### 🐛 Bug Fix

- fix(split-view-panel): fixed a bug relating to the open animation direction [#787](https://github.com/tyler-technologies-oss/forge/pull/787) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix: reduce usage of `contain` style to only required instances [#785](https://github.com/tyler-technologies-oss/forge/pull/785) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(drawer): fixed a bug where the drawer would not repaint after transitioning in Safari [#784](https://github.com/tyler-technologies-oss/forge/pull/784) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore(eslint): remove duplicate eslint rules [#782](https://github.com/tyler-technologies-oss/forge/pull/782) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 📝 Documentation

- docs(toolbar): fix token names [#781](https://github.com/tyler-technologies-oss/forge/pull/781) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.4.1 (Wed Jan 08 2025)

#### 🐛 Bug Fix

- fix(tooltip): fixed a bug where visually hidden content could cause inadvertent page scrolling [#780](https://github.com/tyler-technologies-oss/forge/pull/780) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(radio): simplify check animation to reduce jitter [#773](https://github.com/tyler-technologies-oss/forge/pull/773) ([@samrichardsontylertech](https://github.com/samrichardsontylertech) [@DRiFTy17](https://github.com/DRiFTy17))
- fix(text-field): label will now float when invalid chars are entered in number inputs [#778](https://github.com/tyler-technologies-oss/forge/pull/778) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(field): adjust input transition to avoid jittery movement when decelerating [#777](https://github.com/tyler-technologies-oss/forge/pull/777) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(text-field): ensure cleanup logic runs when element is disconnected [#776](https://github.com/tyler-technologies-oss/forge/pull/776) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 📝 Documentation

- Docs fixes [#779](https://github.com/tyler-technologies-oss/forge/pull/779) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v3.4.0 (Tue Dec 10 2024)

#### 🚀 Enhancement

- feat(tabs): deprecate `secondary` prop/attr and update default design to use full width tab indicator [#766](https://github.com/tyler-technologies-oss/forge/pull/766) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(typography): add new `label3` style [#770](https://github.com/tyler-technologies-oss/forge/pull/770) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(app-bar): make columns customizable [#768](https://github.com/tyler-technologies-oss/forge/pull/768) ([@samrichardsontylertech](https://github.com/samrichardsontylertech) [@DRiFTy17](https://github.com/DRiFTy17))
- feat(toolbar): make columns customizable [#771](https://github.com/tyler-technologies-oss/forge/pull/771) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- [icon-button] improve docs for toggle mode + background color for "icon" variant when toggled on [#767](https://github.com/tyler-technologies-oss/forge/pull/767) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 🐛 Bug Fix

- fix: update checkbox, radio, switch label typography to use `label2` (13px) typography by default [#769](https://github.com/tyler-technologies-oss/forge/pull/769) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(popover): delay visibility check when hiding by a frame to ensure style calculation has enough time to execute [#765](https://github.com/tyler-technologies-oss/forge/pull/765) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v3.3.6 (Fri Nov 22 2024)

:tada: This release contains work from a new contributor! :tada:

Thank you, Anthony Hancock ([@geraltofrivendell](https://github.com/geraltofrivendell)), for all your work!

#### 🐛 Bug Fix

- perf: update forge-core to optimize attachShadowTemplate [#757](https://github.com/tyler-technologies-oss/forge/pull/757) ([@MikeMatusz](https://github.com/MikeMatusz) [@DRiFTy17](https://github.com/DRiFTy17))
- fix(field): fix input size/animation when floating label with inset variant [#763](https://github.com/tyler-technologies-oss/forge/pull/763) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(popover): fixed a bug where the popover would stay connected if hidden at time of exit animation [#760](https://github.com/tyler-technologies-oss/forge/pull/760) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(time-picker): gracefully handle input element reference being undefined [#748](https://github.com/tyler-technologies-oss/forge/pull/748) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(field): constrain input to grid area to prevent icons from being pushed out of view [#754](https://github.com/tyler-technologies-oss/forge/pull/754) ([@MikeMatusz](https://github.com/MikeMatusz))
- fix(dialog): fixed a bug where the dialog surface would render incorrectly if set to fullscreen after moving [#761](https://github.com/tyler-technologies-oss/forge/pull/761) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(select): elementAttributes are now applied to select options [#759](https://github.com/tyler-technologies-oss/forge/pull/759) ([@geraltofrivendell](https://github.com/geraltofrivendell))
- fix(autocomplete): preventDefault on popover-icon mousedown instead of click [#746](https://github.com/tyler-technologies-oss/forge/pull/746) ([@MikeMatusz](https://github.com/MikeMatusz))
- fix(field): set `aria-hidden="true"` on popover icon `<svg>` [#747](https://github.com/tyler-technologies-oss/forge/pull/747) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 📝 Documentation

- docs: upgrade Storybook and other dependencies [#764](https://github.com/tyler-technologies-oss/forge/pull/764) ([@DRiFTy17](https://github.com/DRiFTy17))
- Origin/fix docs component attrs [#753](https://github.com/tyler-technologies-oss/forge/pull/753) ([@nickonometry](https://github.com/nickonometry))

#### Authors: 4

- Anthony Hancock ([@geraltofrivendell](https://github.com/geraltofrivendell))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))
- Nick Andrews ([@nickonometry](https://github.com/nickonometry))

---

# v3.3.5 (Thu Nov 14 2024)

#### 🐛 Bug Fix

- fix(text-field): fixed a bug where the input container would lock its width if there is no floating label to animate [#744](https://github.com/tyler-technologies-oss/forge/pull/744) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.3.4 (Thu Nov 14 2024)

#### 🐛 Bug Fix

- fix(text-field): clear button not emitting input event [#742](https://github.com/tyler-technologies-oss/forge/pull/742) ([@conner-fallone](https://github.com/conner-fallone))

#### Authors: 1

- Conner Fallone ([@conner-fallone](https://github.com/conner-fallone))

---

# v3.3.3 (Tue Nov 12 2024)

#### 🐛 Bug Fix

- fix(text-field): fixed a regression where the input container `width` could be set to `0px` if hidden while attempting to float the label or set a value [#741](https://github.com/tyler-technologies-oss/forge/pull/741) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(popover): gracefully handle how popovers are positioned when their dimensions are clipped by the viewport to ensure access to the content [#740](https://github.com/tyler-technologies-oss/forge/pull/740) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.3.2 (Thu Nov 07 2024)

#### 🐛 Bug Fix

- fix(accordion): always dispatch `forge-expansion-panel-toggle` event on panels that are closing in response to a user toggling another panel [#733](https://github.com/tyler-technologies-oss/forge/pull/733) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix: allow overflowing content in card, scaffold, and expansion panel [#736](https://github.com/tyler-technologies-oss/forge/pull/736) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(field): fixed a bug where the width could collapse while the inset label animation is executing [#730](https://github.com/tyler-technologies-oss/forge/pull/730) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(field): hide required asterisk at extra-small density [#731](https://github.com/tyler-technologies-oss/forge/pull/731) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(TextFieldComponentDelegate): fix duplicate `id` being set when provided via options [#732](https://github.com/tyler-technologies-oss/forge/pull/732) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(chip-field): fixed a bug where the dropdown would close immediately if clicking directly on the `<input>` element [#738](https://github.com/tyler-technologies-oss/forge/pull/738) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(toolbar): fixed "after-section-end" part name [#739](https://github.com/tyler-technologies-oss/forge/pull/739) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 📝 Documentation

- docs(FAQ): added a new FAQ page describing how to handle focus indicator clipping [#737](https://github.com/tyler-technologies-oss/forge/pull/737) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.3.1 (Wed Oct 30 2024)

#### 🐛 Bug Fix

- fix(field): use error color for support text when field is invalid [#720](https://github.com/tyler-technologies-oss/forge/pull/720) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- fix: fixed a composition/initialization bug for `<forge-autocomplete>` and `<forge-app-bar-search>` [#725](https://github.com/tyler-technologies-oss/forge/pull/725) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(dialog): expose CSS-only stylesheet [#721](https://github.com/tyler-technologies-oss/forge/pull/721) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(button): fixed inline padding on all non-text variants [#727](https://github.com/tyler-technologies-oss/forge/pull/727) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 📝 Documentation

- docs(expansion-panel): added the "With Card" story to the "Docs" page to allow for viewing the HTML used [#726](https://github.com/tyler-technologies-oss/forge/pull/726) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v3.3.0 (Tue Oct 22 2024)

#### 🚀 Enhancement

- fix(skip-link): allow focusing without url navigation [#704](https://github.com/tyler-technologies-oss/forge/pull/704) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

#### 🐛 Bug Fix

- fix(tab-bar): allow individually disabled tabs with enabled tab-bar [#717](https://github.com/tyler-technologies-oss/forge/pull/717) ([@MikeMatusz](https://github.com/MikeMatusz))
- fix(field): fixed a rare bug where the inset label state was not initializing properly based on the existence of slotted content [#710](https://github.com/tyler-technologies-oss/forge/pull/710) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(field): extend box to include outline [#703](https://github.com/tyler-technologies-oss/forge/pull/703) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- fix(autocomplete): properly reflect dropdown open state if dismissed by anchor click [#706](https://github.com/tyler-technologies-oss/forge/pull/706) ([@MikeMatusz](https://github.com/MikeMatusz))
- fix(base-button): fixed a bug where calling `.click()` on a button before it's connected would result in an exception [#713](https://github.com/tyler-technologies-oss/forge/pull/713) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(paginator): append select popover to shadow root to attach IDREFs [#718](https://github.com/tyler-technologies-oss/forge/pull/718) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(circular-progress): updated the host element to set `block-size` and `inline-size` explicitly [#711](https://github.com/tyler-technologies-oss/forge/pull/711) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(inline-message): fix content alignment [#708](https://github.com/tyler-technologies-oss/forge/pull/708) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(chip-field): add `focus-indicator-color` token to chips to fix themed "field" chips [#705](https://github.com/tyler-technologies-oss/forge/pull/705) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 📝 Documentation

- docs(app-bar): add missing description for `target` property & attribute [#714](https://github.com/tyler-technologies-oss/forge/pull/714) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs(page-state): apply CSS var controls to default demo story [#719](https://github.com/tyler-technologies-oss/forge/pull/719) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 3

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v3.2.0 (Wed Oct 02 2024)

#### 🚀 Enhancement

- feat(calendar): enable UI text customization [#701](https://github.com/tyler-technologies-oss/forge/pull/701) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

#### 🐛 Bug Fix

- fix(chip): remove attribute syncing to prevent value being forced to string [#700](https://github.com/tyler-technologies-oss/forge/pull/700) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 2

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v3.1.3 (Thu Sep 26 2024)

#### 🐛 Bug Fix

- fix(list-item): fixed a bug where focus was being forced to propagate to the interactive element when used within a list dropdown [#698](https://github.com/tyler-technologies-oss/forge/pull/698) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(date-range-picker): fixed a bug where multiple input separators could be added [#697](https://github.com/tyler-technologies-oss/forge/pull/697) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.1.2 (Fri Sep 20 2024)

:tada: This release contains work from a new contributor! :tada:

Thank you, Sriram Danturthi ([@sriramasdanturthi](https://github.com/sriramasdanturthi)), for all your work!

#### 🐛 Bug Fix

- fix(date-picker): ensure that time portion of `Date` value is preserved during initial render and dropdown calendar selection [#688](https://github.com/tyler-technologies-oss/forge/pull/688) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(list-item): use `layout` containment on the text-container part to ensure that slotted elements (specifically tooltips) do no affect the layout [#692](https://github.com/tyler-technologies-oss/forge/pull/692) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(stepper): remove the internal `z-index` style and fix overflowing content [#691](https://github.com/tyler-technologies-oss/forge/pull/691) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(list-dropdown): restore display of secondaryLabel [#690](https://github.com/tyler-technologies-oss/forge/pull/690) ([@MikeMatusz](https://github.com/MikeMatusz))

#### 📝 Documentation

- docs: removed DialogConfig [#693](https://github.com/tyler-technologies-oss/forge/pull/693) ([@sriramasdanturthi](https://github.com/sriramasdanturthi))

#### Authors: 3

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))
- Sriram Danturthi ([@sriramasdanturthi](https://github.com/sriramasdanturthi))

---

# v3.1.1 (Wed Sep 18 2024)

#### 🐛 Bug Fix

- feat: handle non-string values in checkbox, switch, and radio [#687](https://github.com/tyler-technologies-oss/forge/pull/687) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- fix(date-picker): prevent toggle from being added to tab order after enabling the date picker [#686](https://github.com/tyler-technologies-oss/forge/pull/686) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- Origin/feat/create view all stories page [#684](https://github.com/tyler-technologies-oss/forge/pull/684) ([@nickonometry](https://github.com/nickonometry))

#### Authors: 2

- Nick Andrews ([@nickonometry](https://github.com/nickonometry))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v3.1.0 (Mon Sep 09 2024)

:tada: This release contains work from new contributors! :tada:

Thanks for all your work!

:heart: null[@Ross-Blakeney](https://github.com/Ross-Blakeney)

:heart: Scott Shirley ([@ScottTylerTech](https://github.com/ScottTylerTech))

#### 🚀 Enhancement

- feat: bump to latest Forge CLI [#681](https://github.com/tyler-technologies-oss/forge/pull/681) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(shape): enable use of `--forge-shape-factor` to uniformly control shape tokens via multiplier [#675](https://github.com/tyler-technologies-oss/forge/pull/675) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat: opt-in global stylesheets to allow for CSS-only component styling [#633](https://github.com/tyler-technologies-oss/forge/pull/633) ([@DRiFTy17](https://github.com/DRiFTy17) [@samrichardsontylertech](https://github.com/samrichardsontylertech))
- feat: allow for `variant` property on field, text-field, and select to be globally configurable [#674](https://github.com/tyler-technologies-oss/forge/pull/674) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(skip-link): add inline variant and style tweaks [#665](https://github.com/tyler-technologies-oss/forge/pull/665) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- feat(skip-link): create skip link component [#661](https://github.com/tyler-technologies-oss/forge/pull/661) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- feat(dialog): automatically switch to fullscreen at the new `fullscreenThreshold` property value [#658](https://github.com/tyler-technologies-oss/forge/pull/658) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(tokens): include color-emphasis tokens as part of the `forge-tokens.css` stylesheet [#657](https://github.com/tyler-technologies-oss/forge/pull/657) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(select): native form association and label awareness [#636](https://github.com/tyler-technologies-oss/forge/pull/636) ([@samrichardsontylertech](https://github.com/samrichardsontylertech) [@DRiFTy17](https://github.com/DRiFTy17))

#### 🐛 Bug Fix

- fix(autocomplete): focus `<input>` popover icon is clicked if composed with a `<forge-text-field popover-icon>` [#680](https://github.com/tyler-technologies-oss/forge/pull/680) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(list): fix spacing token [#672](https://github.com/tyler-technologies-oss/forge/pull/672) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(app-bar): add "custom" to `AppBarTheme` type to fix typings compatibility with docs [#676](https://github.com/tyler-technologies-oss/forge/pull/676) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(checkbox, radio, switch, field): remove opacity on field labels when disabled [#678](https://github.com/tyler-technologies-oss/forge/pull/678) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: updated `@tylertech-eslint/eslint-plugin` to latest [#673](https://github.com/tyler-technologies-oss/forge/pull/673) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(button-toggle): relax the generic type on the event data interfaces to `any` [#667](https://github.com/tyler-technologies-oss/forge/pull/667) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(field): reduce font size when dense/extra-small [#666](https://github.com/tyler-technologies-oss/forge/pull/666) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: add `generate:component` npm script for scaffolding a new component [#663](https://github.com/tyler-technologies-oss/forge/pull/663) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(tab): add missing inline padding [#660](https://github.com/tyler-technologies-oss/forge/pull/660) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs(select): update incorrect slot docs [#654](https://github.com/tyler-technologies-oss/forge/pull/654) ([@Ross-Blakeney](https://github.com/Ross-Blakeney))
- fix(theme): use correct error theme color in dark theme [#656](https://github.com/tyler-technologies-oss/forge/pull/656) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: fix compatibility with windows systems to use normalized file paths in CLI and build-tools deps as well as line endings in eslint [#655](https://github.com/tyler-technologies-oss/forge/pull/655) ([@DRiFTy17](https://github.com/DRiFTy17))
- refactor: add unique identifier to table data items [#652](https://github.com/tyler-technologies-oss/forge/pull/652) ([@ScottTylerTech](https://github.com/ScottTylerTech))
- fix(select): temp fix to remove disabled property from form associated mixin for TS2611 until TypeScript fixes accessor union bug [#649](https://github.com/tyler-technologies-oss/forge/pull/649) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat: readopt constructed stylesheets [#641](https://github.com/tyler-technologies-oss/forge/pull/641) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: migrate legacy tests and clean up [#642](https://github.com/tyler-technologies-oss/forge/pull/642) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(list-item): separate the foreground and background selected state tokens [#638](https://github.com/tyler-technologies-oss/forge/pull/638) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(app-bar-notification-button): fixed a bug where the count could incorrectly display when in dot mode if not changed from default [#639](https://github.com/tyler-technologies-oss/forge/pull/639) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(icon-button): fix to properly default `theme` to "default" to allow for "primary" to be used like other themes [#644](https://github.com/tyler-technologies-oss/forge/pull/644) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(button): fix to properly wire up raised variant-specific tokens [#645](https://github.com/tyler-technologies-oss/forge/pull/645) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: remove legacy `@tylertech/forge-testing` dependency [#629](https://github.com/tyler-technologies-oss/forge/pull/629) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(tab-bar): move ARIA attributes to internal scroll container for tab bar [#626](https://github.com/tyler-technologies-oss/forge/pull/626) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(field): slotted elements can fill entire block size of field [#625](https://github.com/tyler-technologies-oss/forge/pull/625) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

#### 📝 Documentation

- docs(menu): add note/code snippet about using JS to set options [#677](https://github.com/tyler-technologies-oss/forge/pull/677) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs: fix event types [#650](https://github.com/tyler-technologies-oss/forge/pull/650) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs: add temporary banner with link to v2.x docs [#646](https://github.com/tyler-technologies-oss/forge/pull/646) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs(app-bar): add content and demo regarding custom theming support [#647](https://github.com/tyler-technologies-oss/forge/pull/647) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs: improve API docs, content, and demos [#634](https://github.com/tyler-technologies-oss/forge/pull/634) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs: fix image paths and CSS formatting in doc block code snippets [#628](https://github.com/tyler-technologies-oss/forge/pull/628) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs: add chips docs [#627](https://github.com/tyler-technologies-oss/forge/pull/627) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 4

- [@Ross-Blakeney](https://github.com/Ross-Blakeney)
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- Scott Shirley ([@ScottTylerTech](https://github.com/ScottTylerTech))

---

# v3.0.0 (Tue Jun 11 2024)

:tada: This release contains work from new contributors! :tada:

Thanks for all your work!

:heart: Jonathan Earl ([@whattheearl](https://github.com/whattheearl))

:heart: Paul Lapczynski ([@tyl-paul-lapczynski](https://github.com/tyl-paul-lapczynski))

#### 💥 Breaking Change

- feat: prepare GA 3.0 release [#624](https://github.com/tyler-technologies-oss/forge/pull/624) ([@DRiFTy17](https://github.com/DRiFTy17) [@samrichardsontylertech](https://github.com/samrichardsontylertech) [@MikeMatusz](https://github.com/MikeMatusz) [@whattheearl](https://github.com/whattheearl) [@nickonometry](https://github.com/nickonometry) [@tyl-paul-lapczynski](https://github.com/tyl-paul-lapczynski) [@derekmoss](https://github.com/derekmoss))

#### Authors: 7

- Derek Moss ([@derekmoss](https://github.com/derekmoss))
- Jonathan Earl ([@whattheearl](https://github.com/whattheearl))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))
- Nick Andrews ([@nickonometry](https://github.com/nickonometry))
- Paul Lapczynski ([@tyl-paul-lapczynski](https://github.com/tyl-paul-lapczynski))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v2.24.2 (Tue Jun 11 2024)

#### 🐛 Bug Fix

- Origin/fix tab accessibility issues [#621](https://github.com/tyler-technologies-oss/forge/pull/621) ([@nickonometry](https://github.com/nickonometry))
- fix: fixed accessibility issues with popups [#616](https://github.com/tyler-technologies-oss/forge/pull/616) ([@nickonometry](https://github.com/nickonometry))

#### Authors: 1

- Nick Andrews ([@nickonometry](https://github.com/nickonometry))

---

# v2.24.1 (Tue May 21 2024)

#### 🐛 Bug Fix

- fix(menu): fixed a bug where pressing the tab key would select the active option [#573](https://github.com/tyler-technologies-oss/forge/pull/573) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(app-bar-notification-button): fixed a bug where the badge count could not be unset and updated the logic to not render the count [#567](https://github.com/tyler-technologies-oss/forge/pull/567) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.24.0 (Mon May 13 2024)

#### 🚀 Enhancement

- feat(list-item): add `deactivateRipple()` method to allow for manually removing the "pressed" ripple state if needed [#559](https://github.com/tyler-technologies-oss/forge/pull/559) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 🐛 Bug Fix

- fix(table): fixed a bug where the table sort icon rotation could get out sync [#558](https://github.com/tyler-technologies-oss/forge/pull/558) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.23.1 (Thu May 02 2024)

#### 🐛 Bug Fix

- fix(list-item): removed legacy internal mousedown handler that was preventing pointer events if already focused [#551](https://github.com/tyler-technologies-oss/forge/pull/551) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(badge): fixed a bug where badge text would not ellipse when overflowing [#552](https://github.com/tyler-technologies-oss/forge/pull/552) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.23.0 (Thu Apr 25 2024)

:tada: This release contains work from a new contributor! :tada:

Thank you, Van Do ([@vando94](https://github.com/vando94)), for all your work!

#### 🚀 Enhancement

- feat: added month change event for date-picker and date-range-picker [#543](https://github.com/tyler-technologies-oss/forge/pull/543) ([@vando94](https://github.com/vando94))

#### 🐛 Bug Fix

- fix(text-field): remove legacy `<label>` & `<input>` DOM order manipulation [#544](https://github.com/tyler-technologies-oss/forge/pull/544) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Van Do ([@vando94](https://github.com/vando94))

---

# v2.22.1 (Mon Apr 01 2024)

#### 🐛 Bug Fix

- fix(list-item): fixed a bug where clicking list items would uncheck slotted radio buttons [#516](https://github.com/tyler-technologies-oss/forge/pull/516) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.22.0 (Fri Mar 22 2024)

:tada: This release contains work from a new contributor! :tada:

Thank you, null[@kevaltyler](https://github.com/kevaltyler), for all your work!

#### 🚀 Enhancement

- feat: update `forge-hyperlink` CSS class to use `text-decoration: underline` [#499](https://github.com/tyler-technologies-oss/forge/pull/499) ([@kevaltyler](https://github.com/kevaltyler))

#### Authors: 1

- [@kevaltyler](https://github.com/kevaltyler)

---

# v2.21.3 (Thu Feb 22 2024)

#### 🐛 Bug Fix

- chore: upgrade auto to fix release [#479](https://github.com/tyler-technologies-oss/forge/pull/479) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat: bump `@tylertech/forge-core` to `2.3.1` to use constructable stylesheets by default [#475](https://github.com/tyler-technologies-oss/forge/pull/475) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.21.2 (Thu Feb 15 2024)

:tada: This release contains work from a new contributor! :tada:

Thank you, Eli Ganem ([@eliganemtyler](https://github.com/eliganemtyler)), for all your work!

#### 🐛 Bug Fix

- fix(date-picker): open calendar on min enabled month when current month is after max date [#472](https://github.com/tyler-technologies-oss/forge/pull/472) ([@samrichardsontylertech](https://github.com/samrichardsontylertech) [@DRiFTy17](https://github.com/DRiFTy17))
- fix(menu): map deprecated `icon` property to `leadingIcon` when options are loaded from factory [#461](https://github.com/tyler-technologies-oss/forge/pull/461) ([@eliganemtyler](https://github.com/eliganemtyler))
- fix(paginator): revert naive focus management changes in favor of default browser implementation when focused elements are disabled [#468](https://github.com/tyler-technologies-oss/forge/pull/468) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(list): fixed a bug where keyboard navigation was not scoped within sub-lists [#458](https://github.com/tyler-technologies-oss/forge/pull/458) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(dialog): fixed a bug where opening dialogs with focused Forge elements that use the ripple could be misaligned [#457](https://github.com/tyler-technologies-oss/forge/pull/457) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(open-icon): auto-register correct "horizontal" icon [#449](https://github.com/tyler-technologies-oss/forge/pull/449) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix: identify readonly properties in custom elements manifest [#465](https://github.com/tyler-technologies-oss/forge/pull/465) ([@MikeMatusz](https://github.com/MikeMatusz))
- fix(calendar): fixed a bug where the calendar would not reflect the correct month if the max date is before the current the month [#448](https://github.com/tyler-technologies-oss/forge/pull/448) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 4

- Eli Ganem ([@eliganemtyler](https://github.com/eliganemtyler))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v2.21.1 (Thu Dec 14 2023)

#### 🐛 Bug Fix

- fix(date-range-picker): fixed a bug where the "to" value was not being rendered in `<input>` when initialized with a default value [#446](https://github.com/tyler-technologies-oss/forge/pull/446) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(expansion-panel): remove invalid `aria-expanded` attribute set on header [#443](https://github.com/tyler-technologies-oss/forge/pull/443) ([@samrichardsontylertech](https://github.com/samrichardsontylertech) [@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v2.21.0 (Mon Nov 27 2023)

#### 🚀 Enhancement

- feat(paginator): added new `rangeLabelCallback` property to allow for controlling range label text externally [#436](https://github.com/tyler-technologies-oss/forge/pull/436) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 🐛 Bug Fix

- fix(menu): fixed `MenuOptionFactory` typings to support `IMenuOptionGroup` [#428](https://github.com/tyler-technologies-oss/forge/pull/428) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 📝 Documentation

- docs(button-area): add header slot to expansion panel example [#429](https://github.com/tyler-technologies-oss/forge/pull/429) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v2.20.1 (Thu Nov 09 2023)

#### 🐛 Bug Fix

- fix: updated immutability patterns [#425](https://github.com/tyler-technologies-oss/forge/pull/425) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.20.0 (Fri Oct 27 2023)

#### 🚀 Enhancement

- feat(chip field): add member on blur [#408](https://github.com/tyler-technologies-oss/forge/pull/408) ([@nickonometry](https://github.com/nickonometry) [@DRiFTy17](https://github.com/DRiFTy17))

#### 🐛 Bug Fix

- fix(paginator): fix focus management to properly account for state updates while the element is already focused [#415](https://github.com/tyler-technologies-oss/forge/pull/415) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(table): sortable column headers will now use `<button>` element for a11y purposes [#416](https://github.com/tyler-technologies-oss/forge/pull/416) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(select): fixed a bug where options that contain leading whitespace could not be selected via keyboard filtering [#414](https://github.com/tyler-technologies-oss/forge/pull/414) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Nick Andrews ([@nickonometry](https://github.com/nickonometry))

---

# v2.19.1 (Thu Oct 19 2023)

#### 🐛 Bug Fix

- chore(button-area): add build file and jsdoc [#412](https://github.com/tyler-technologies-oss/forge/pull/412) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

#### Authors: 1

- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v2.19.0 (Thu Oct 12 2023)

#### 🚀 Enhancement

- feat(button-area): create button area component [#326](https://github.com/tyler-technologies-oss/forge/pull/326) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

#### 🐛 Bug Fix

- fix(expansion-panel): fixed a bug where calling `setOpenImmediate()` while an expand/collapse animation is already running would not cancel the active animation [#406](https://github.com/tyler-technologies-oss/forge/pull/406) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(text-field): fixed a bug where the label was not being initialized properly when toggling density dynamically [#404](https://github.com/tyler-technologies-oss/forge/pull/404) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(paginator): fixed how `offset` updates `pageIndex` along with updates to focus management [#402](https://github.com/tyler-technologies-oss/forge/pull/402) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v2.18.1 (Wed Oct 04 2023)

#### 🐛 Bug Fix

- fix(paginator): fixed a bug where focus was lost when disabling the page buttons dynamically [#398](https://github.com/tyler-technologies-oss/forge/pull/398) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(icon): move aria-hidden from host element to svg [#396](https://github.com/tyler-technologies-oss/forge/pull/396) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v2.18.0 (Wed Sep 27 2023)

#### 🚀 Enhancement

- feat(autocomplete): added new `forceFilter()` method to allow for dynamically updating the options of an autocomplete [#391](https://github.com/tyler-technologies-oss/forge/pull/391) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(list-dropdown): added configuration for setting secondary labels and for providing additional configuration to leading/trailing icon component elements [#393](https://github.com/tyler-technologies-oss/forge/pull/393) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(keyboard-shortcut): add activate callback [#367](https://github.com/tyler-technologies-oss/forge/pull/367) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

#### 🐛 Bug Fix

- fix(autocomplete): fixed a bug where the filter text was not getting removed when the clear button is clicked [#390](https://github.com/tyler-technologies-oss/forge/pull/390) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(calendar): fixed a bug where an exception was being thrown if min/max was set and caused the current month to have no selectable dates. The calendar will now automatically move to the closest month with a selectable date [#392](https://github.com/tyler-technologies-oss/forge/pull/392) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(chip-field): don't wrap leading/trailing icons [#386](https://github.com/tyler-technologies-oss/forge/pull/386) ([@MikeMatusz](https://github.com/MikeMatusz))
- fix(date-picker, time-picker, date-range-picker): select mask on focus if shown [#385](https://github.com/tyler-technologies-oss/forge/pull/385) ([@MikeMatusz](https://github.com/MikeMatusz))
- fix(chip-field): don't propagate click if disabled [#384](https://github.com/tyler-technologies-oss/forge/pull/384) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 3

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v2.17.0 (Tue Aug 29 2023)

#### 🚀 Enhancement

- feat(popup): add popup ref to close event, emit from host [#365](https://github.com/tyler-technologies-oss/forge/pull/365) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 1

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v2.16.6 (Mon Aug 21 2023)

#### 🐛 Bug Fix

- fix(list-item): fixed a bug where setting `dense` wasn't applying the correct height [#358](https://github.com/tyler-technologies-oss/forge/pull/358) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix: fixed a bug where detecting the active element after being adopted into a new document could incorrectly reflect the wrong element [#355](https://github.com/tyler-technologies-oss/forge/pull/355) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.16.5 (Wed Jul 26 2023)

#### 🐛 Bug Fix

- fix(chip-field): fix floating label state [#350](https://github.com/tyler-technologies-oss/forge/pull/350) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.16.4 (Mon Jul 24 2023)

#### 🐛 Bug Fix

- fix(date-picker): fixed a bug where the `locale` of the calendar could not be set through the date picker element [#344](https://github.com/tyler-technologies-oss/forge/pull/344) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(color-picker): fixed a bug where manually entering a hex value would not accept characters until a valid hex string value and length was reached [#346](https://github.com/tyler-technologies-oss/forge/pull/346) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(stepper): fixed a bug where the vertical state was not being applied if the `steps` property was changed dynamically [#345](https://github.com/tyler-technologies-oss/forge/pull/345) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(chips): fixed a bug where the text was not centered if the width was less than than the min-width of the chip [#347](https://github.com/tyler-technologies-oss/forge/pull/347) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.16.3 (Fri Jun 23 2023)

#### 🐛 Bug Fix

- fix(paginator): fixed a bug where the paginator was not reflecting the current page size after selection in the page size select [#333](https://github.com/tyler-technologies-oss/forge/pull/333) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(text-to-color): convert text input to uppercase [#334](https://github.com/tyler-technologies-oss/forge/pull/334) ([@zacharysilverman](https://github.com/zacharysilverman))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Zachary Silverman ([@zacharysilverman](https://github.com/zacharysilverman))

---

# v2.16.2 (Thu Jun 22 2023)

#### 🐛 Bug Fix

- fix(autocomplete): fixed a bug where selecting appended options in multiple mode would incorrectly select the wrong options in the UI dropdown [#330](https://github.com/tyler-technologies-oss/forge/pull/330) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.16.1 (Wed Jun 14 2023)

#### 🐛 Bug Fix

- fix(split-view): query only immediate child panels [#328](https://github.com/tyler-technologies-oss/forge/pull/328) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- fix(date-picker): always dispatch the change event when a valid date is entered if `allowInvalidDate` is `true` [#325](https://github.com/tyler-technologies-oss/forge/pull/325) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v2.16.0 (Thu Jun 08 2023)

#### 🚀 Enhancement

- fix(expansion-panel): remove internal a11y attributes [#322](https://github.com/tyler-technologies-oss/forge/pull/322) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- feat(autocomplete): add `filterFocusFirst` property [#313](https://github.com/tyler-technologies-oss/forge/pull/313) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 🐛 Bug Fix

- fix(masks): time-picker, date-picker, date-range-picker > updates to mask behavior [#318](https://github.com/tyler-technologies-oss/forge/pull/318) ([@jake-crawford-tyler](https://github.com/jake-crawford-tyler) [@DRiFTy17](https://github.com/DRiFTy17))
- fix(select, autocomplete): show option label when one option is selected in multiple mode [#320](https://github.com/tyler-technologies-oss/forge/pull/320) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(select): fixed a bug where filtering options with uppercase letters was not working [#319](https://github.com/tyler-technologies-oss/forge/pull/319) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(stack): fix stretch styles [#321](https://github.com/tyler-technologies-oss/forge/pull/321) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(stack): fix to allow string values to be provided to the `alignment` property/attribute (instead of just an `enum` value) when strict typing is used [#317](https://github.com/tyler-technologies-oss/forge/pull/317) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 3

- Jake Crawford ([@jake-crawford-tyler](https://github.com/jake-crawford-tyler))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v2.15.0 (Tue May 23 2023)

#### 🚀 Enhancement

- feat(app-bar-profile-button): added new `avatarIcon` property to allow for rendering an icon from the `IconRegistry` instead of text [#312](https://github.com/tyler-technologies-oss/forge/pull/312) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 🐛 Bug Fix

- Feat/stack component documentation [#311](https://github.com/tyler-technologies-oss/forge/pull/311) ([@nickonometry](https://github.com/nickonometry))

#### ⚠️ Pushed to `main`

- chore: fixup changelog ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Nick Andrews ([@nickonometry](https://github.com/nickonometry))

---

# v2.14.0 (Tue May 16 2023)

#### 🚀 Enhancement

- feat: created new `<forge-stack>` component [#280](https://github.com/tyler-technologies-oss/forge/pull/280) ([@nickonometry](https://github.com/nickonometry))
- feat(view-switcher): added new `--forge-view-switcher-width` CSS custom property [#295](https://github.com/tyler-technologies-oss/forge/pull/295) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(autocomplete): added new `filterText` property/attribute to allow for setting the filter text state manually (only applies when `allowUnmatched` is enabled) [#294](https://github.com/tyler-technologies-oss/forge/pull/294) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat: added CSS custom property for controlling the internal `border-style` on select, text-field, and chip-field [#286](https://github.com/tyler-technologies-oss/forge/pull/286) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(toolbar): various toolbar improvements [#283](https://github.com/tyler-technologies-oss/forge/pull/283) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(table): added new method `isColumnHidden()` [#279](https://github.com/tyler-technologies-oss/forge/pull/279) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(table): provided the column index to the `TableTemplateBuilder` [#278](https://github.com/tyler-technologies-oss/forge/pull/278) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat: allow for using `<a>` element in place of `<button>` in `<forge-button>`, `<forge-icon-button>` and `<forge-fab>` components [#276](https://github.com/tyler-technologies-oss/forge/pull/276) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(select): added the ability to specify if option text should wrap in the dropdown, and updated the default popup behavior to set a `max-width: 100vw` style to ensure that the popup cannot be larger than the width of screen (which allows for options to wrap if necessary) [#266](https://github.com/tyler-technologies-oss/forge/pull/266) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat(app-bar-notification-button): allow icon to be set to a user specified icon [#259](https://github.com/tyler-technologies-oss/forge/pull/259) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 🐛 Bug Fix

- fix: reference `@material/*` packages instead of `material-components-web` meta package to avoid dependency conflicts [#307](https://github.com/tyler-technologies-oss/forge/pull/307) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(time-picker): improve input mask usability [#306](https://github.com/tyler-technologies-oss/forge/pull/306) ([@DRiFTy17](https://github.com/DRiFTy17))
- perf: checkbox, radio, and switch will now instantiate ripple upon first user interaction [#285](https://github.com/tyler-technologies-oss/forge/pull/285) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(date-range-picker): allow for setting `value` to `null` to clear the component value [#265](https://github.com/tyler-technologies-oss/forge/pull/265) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(autocomplete): always define the `arrow_drop_down` icon [#262](https://github.com/tyler-technologies-oss/forge/pull/262) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: separate temp storybook deployment from build-pr workflow [#237](https://github.com/tyler-technologies-oss/forge/pull/237) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(date-picker): fixed a bug where a 4-digit year was not correctly being masked with a leading 0 [#236](https://github.com/tyler-technologies-oss/forge/pull/236) ([@Lillious](https://github.com/Lillious) [@DRiFTy17](https://github.com/DRiFTy17))
- fix(busy-indicator): fixed various accessibility issues [#298](https://github.com/tyler-technologies-oss/forge/pull/298) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(chip): fixed accessibility issues [#201](https://github.com/tyler-technologies-oss/forge/pull/301) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(dialog): fixed a bug where moving the dialog within a scroll container would calculate an incorrect position [#308](https://github.com/tyler-technologies-oss/forge/pull/308) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix: stop propagation on `Escape` key events [#302](https://github.com/tyler-technologies-oss/forge/pull/302) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(quantity-field): remove increment and decrement buttons from the tab order by default [#297](https://github.com/tyler-technologies-oss/forge/pull/297) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(chip-field): fixed a bug where addon-end slot was not expanding full height as the field grew [#290](https://github.com/tyler-technologies-oss/forge/pull/290) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(menu): fixed toggle element initialization [#293](https://github.com/tyler-technologies-oss/forge/pull/293) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(menu): fixed a bug where cascading child menus would overlap when clipped [#261](https://github.com/tyler-technologies-oss/forge/pull/261) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(chip-field): fixed a bug where clicking on the field would not propagate the click event [#289](https://github.com/tyler-technologies-oss/forge/pull/289) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(list-item): remove unused `::before` pseudo element from slotted elements [#284](https://github.com/tyler-technologies-oss/forge/pull/284) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(file-picker): allow for setting disabled state before child `<button>` is in DOM [#281](https://github.com/tyler-technologies-oss/forge/pull/281) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(select): fixed a bug where the option group `builder` property was not being called [#274](https://github.com/tyler-technologies-oss/forge/pull/274) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(autocomplete): keep dropdown open when selecting items in stateless + multiple mode [#269](https://github.com/tyler-technologies-oss/forge/pull/269) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(select): fixed a bug where the dropdown was not opening when pressing up/down arrow keys, and fixed a11y announcements when the value text changes [#264](https://github.com/tyler-technologies-oss/forge/pull/264) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(table): fixed a bug where the `pointer` cursor could be lost when `allowRowClick` is enabled [#288](https://github.com/tyler-technologies-oss/forge/pull/288) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(linear-progress): updated the default `buffer` state to be `1` instead of `0` [#282](https://github.com/tyler-technologies-oss/forge/pull/282) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(list-item): fixed a bug where the `wrap` property in list-item component was not allowing for text to wrap on slotted elements [#266](https://github.com/tyler-technologies-oss/forge/pull/266) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(autocomplete): fixed typings and leading icon render order [#273](https://github.com/tyler-technologies-oss/forge/pull/273) ([@Alex-Oxthorn](https://github.com/Alex-Oxthorn))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Nick Andrews ([@nickonometry](https://github.com/nickonometry))
- Alex Oxthorn ([@Alex-Oxthorn](https://github.com/Alex-Oxthorn))
- Logan Brown ([@Lillious](https://github.com/Lillious))

---

# v2.13.2 (Tue Feb 14 2023)

#### 🐛 Bug Fix

- bug: number pad enter for time-picker [#233](https://github.com/tyler-technologies-oss/forge/pull/233) ([@jake-crawford-tyler](https://github.com/jake-crawford-tyler))
- use Vite for local dev [#234](https://github.com/tyler-technologies-oss/forge/pull/234) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Jake Crawford ([@jake-crawford-tyler](https://github.com/jake-crawford-tyler))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.13.1 (Fri Feb 10 2023)

#### 🐛 Bug Fix

- perf(list-item): delay ripple creation [#231](https://github.com/tyler-technologies-oss/forge/pull/231) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 1

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v2.13.0 (Wed Feb 08 2023)

:tada: This release contains work from a new contributor! :tada:

Thank you, Alan Collins ([@Alanoll](https://github.com/Alanoll)), for all your work!

#### 🚀 Enhancement

- feat(list): added a badge demo to the list [#224](https://github.com/tyler-technologies-oss/forge/pull/224) ([@nickonometry](https://github.com/nickonometry))

#### 🐛 Bug Fix

- fix(list-item): fixed a bug where the UI could incorrectly reflect the component state [#225](https://github.com/tyler-technologies-oss/forge/pull/225) ([@Alanoll](https://github.com/Alanoll) [@DRiFTy17](https://github.com/DRiFTy17))
- fix(date-range-picker): fixed a bug that allowed invalid date ranges [#226](https://github.com/tyler-technologies-oss/forge/pull/226) ([@Lillious](https://github.com/Lillious))

#### Authors: 4

- Alan Collins ([@Alanoll](https://github.com/Alanoll))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Logan Brown ([@Lillious](https://github.com/Lillious))
- Nick Andrews ([@nickonometry](https://github.com/nickonometry))

---

# v2.12.4 (Sat Feb 04 2023)

:tada: This release contains work from a new contributor! :tada:

Thank you, Logan Brown ([@Lillious](https://github.com/Lillious)), for all your work!

#### 🐛 Bug Fix

- fix(date-range-picker): fixed a bug that caused the end date to reset upon pressing t with the calendar open and end date selected ([@Lillious](https://github.com/Lillious))
- fix(field): fixed a bug where height of helper-text element was incorrect [#222](https://github.com/tyler-technologies-oss/forge/pull/222) ([@Lillious](https://github.com/Lillious) [@DRiFTy17](https://github.com/DRiFTy17))

#### ⚠️ Pushed to `main`

- Merge branch 'main' of https://github.com/tyler-technologies-oss/forge ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Logan Brown ([@Lillious](https://github.com/Lillious))

---

# v2.12.3 (Fri Feb 03 2023)

#### 🐛 Bug Fix

- fix(split-view): added an overlay while dragging to maintain listeners and cursor styles [#220](https://github.com/tyler-technologies-oss/forge/pull/220) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- fix(switch): fixed a bug where the UI could incorrectly reflect the component state [#215](https://github.com/tyler-technologies-oss/forge/pull/215) ([@DRiFTy17](https://github.com/DRiFTy17))

#### ⚠️ Pushed to `main`

- chore(auto-pr-check): use `pull_request_target` ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v2.12.2 (Wed Jan 11 2023)

#### 🐛 Bug Fix

- fix(select): fixed a bug where the UI was not reflecting the selected value if the option values are changed after the component value is set [#212](https://github.com/tyler-technologies-oss/forge/pull/212) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.12.1 (Wed Jan 04 2023)

#### 🐛 Bug Fix

- Fix/popup position [#208](https://github.com/tyler-technologies-oss/forge/pull/208) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.12.0 (Tue Jan 03 2023)

#### 🐛 Bug Fix

- fix(split-view): avoid updating size and accessibility of closed panels [#202](https://github.com/tyler-technologies-oss/forge/pull/202) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- docs(split-view): add JSDoc for manifest [#205](https://github.com/tyler-technologies-oss/forge/pull/205) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 2

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v2.11.0 (Tue Dec 06 2022)

:tada: This release contains work from a new contributor! :tada:

Thank you, Josh Pierro ([@joshpierro](https://github.com/joshpierro)), for all your work!

#### 🚀 Enhancement

- feat(badge): added leading and trailing slots with support for icons [#185](https://github.com/tyler-technologies-oss/forge/pull/185) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

#### 🐛 Bug Fix

- fix(field): fixed incorrect checking for presence of input/textarea [#195](https://github.com/tyler-technologies-oss/forge/pull/195) ([@fallXone](https://github.com/fallXone))
- fix(button-toggle-group): fixed `forge-button-toggle-group-change` typings [#190](https://github.com/tyler-technologies-oss/forge/pull/190) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: update templates and fix license text in sb [#193](https://github.com/tyler-technologies-oss/forge/pull/193) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs(legal): use forge logo and add license info [#192](https://github.com/tyler-technologies-oss/forge/pull/192) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs(button-toggle): corrects spelling error [#189](https://github.com/tyler-technologies-oss/forge/pull/189) ([@joshpierro](https://github.com/joshpierro))
- chore: update Angular framework usage [#182](https://github.com/tyler-technologies-oss/forge/pull/182) ([@MikeMatusz](https://github.com/MikeMatusz))

#### 📝 Documentation

- docs(app-bar): fixed app-bar-profile-button references to use correct element name [#187](https://github.com/tyler-technologies-oss/forge/pull/187) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 5

- Conner Fallone ([@fallXone](https://github.com/fallXone))
- Josh Pierro ([@joshpierro](https://github.com/joshpierro))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v2.10.1 (Thu Nov 03 2022)

#### 🐛 Bug Fix

- fix(slider): fixed propagation to underlying implementation state for `min`, `max`, and `step` properties [#180](https://github.com/tyler-technologies-oss/forge/pull/180) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.10.0 (Fri Oct 28 2022)

#### 🚀 Enhancement

- feat: expand nullable types to allow undefined [#160](https://github.com/tyler-technologies-oss/forge/pull/160) ([@MikeMatusz](https://github.com/MikeMatusz))

#### 🐛 Bug Fix

- fix(table): fixed default select height in column filter [#176](https://github.com/tyler-technologies-oss/forge/pull/176) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(paginator): fixed change event state reconciliation [#172](https://github.com/tyler-technologies-oss/forge/pull/172) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore(build): update Forge CLI to enable ESM minification [#173](https://github.com/tyler-technologies-oss/forge/pull/173) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs(keyboard-shortcut): add storybook docs for keyboard shortcuts [#174](https://github.com/tyler-technologies-oss/forge/pull/174) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- chore: optimize pr-check workflow to limit dependency installation to [#171](https://github.com/tyler-technologies-oss/forge/pull/171) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: fix actions workflow deprecations [#170](https://github.com/tyler-technologies-oss/forge/pull/170) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 3

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v2.9.0 (Wed Oct 19 2022)

#### 🚀 Enhancement

- create new split view component [#2](https://github.com/tyler-technologies-oss/forge/pull/2) ([@samrichardsontylertech](https://github.com/samrichardsontylertech) [@DRiFTy17](https://github.com/DRiFTy17))
- feat(app-bar-profile-button): allow for customizing the text on the sign out and profile buttons [#167](https://github.com/tyler-technologies-oss/forge/pull/167) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 🐛 Bug Fix

- fix(table): ignore filter row checkboxes when toggling select column state [#169](https://github.com/tyler-technologies-oss/forge/pull/169) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(chip): change default `height` style to use `auto` to accommodate content height [#166](https://github.com/tyler-technologies-oss/forge/pull/166) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix: fixed duplicate asterisk characters on required form field labels in Safari [#168](https://github.com/tyler-technologies-oss/forge/pull/168) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(autocomplete): fixed a bug where opening the dropdown via down arrow key would not activate the selected option [#163](https://github.com/tyler-technologies-oss/forge/pull/163) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(select): fix to ensure `--forge-select-font-size` CSS custom prop… [#164](https://github.com/tyler-technologies-oss/forge/pull/164) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(date-picker): \_onToday zeros out time values [#162](https://github.com/tyler-technologies-oss/forge/pull/162) ([@jake-crawford-tyler](https://github.com/jake-crawford-tyler))
- chore: support node 16 [#157](https://github.com/tyler-technologies-oss/forge/pull/157) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: post release notes to slack [#156](https://github.com/tyler-technologies-oss/forge/pull/156) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 3

- Jake Crawford ([@jake-crawford-tyler](https://github.com/jake-crawford-tyler))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v2.8.0 (Tue Oct 11 2022)

#### 🚀 Enhancement

- feat: showHourOptions for time-picker [#149](https://github.com/tyler-technologies-oss/forge/pull/149) ([@jake-crawford-tyler](https://github.com/jake-crawford-tyler))

#### 🐛 Bug Fix

- fix(drawer): fixes drawer initialization state when defaulting to closed [#150](https://github.com/tyler-technologies-oss/forge/pull/150) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(file-picker): fix helper text slotted styles and dimensions [#155](https://github.com/tyler-technologies-oss/forge/pull/155) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(table): add checkbox to component dependencies [#152](https://github.com/tyler-technologies-oss/forge/pull/152) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(inline-message): set host to be a block level element [#151](https://github.com/tyler-technologies-oss/forge/pull/151) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Jake Crawford ([@jake-crawford-tyler](https://github.com/jake-crawford-tyler))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.7.0 (Fri Sep 30 2022)

:tada: This release contains work from a new contributor! :tada:

Thank you, Zachary Silverman ([@zacharysilverman](https://github.com/zacharysilverman)), for all your work!

#### 🚀 Enhancement

- feat: allow cancellation of pagination [#145](https://github.com/tyler-technologies-oss/forge/pull/145) ([@zacharysilverman](https://github.com/zacharysilverman) [@DRiFTy17](https://github.com/DRiFTy17))

#### 🐛 Bug Fix

- fix(button-toggle-group): allow falsy values in change event [#143](https://github.com/tyler-technologies-oss/forge/pull/143) ([@DRiFTy17](https://github.com/DRiFTy17))
- docs(chip-field): add missing slot docs [#142](https://github.com/tyler-technologies-oss/forge/pull/142) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Zachary Silverman ([@zacharysilverman](https://github.com/zacharysilverman))

---

# v2.6.0 (Tue Sep 06 2022)

#### 🚀 Enhancement

- feat(metadata): Update Forge CLI and add JSDoc for Custom Elements Manifest [#138](https://github.com/tyler-technologies-oss/forge/pull/138) ([@MikeMatusz](https://github.com/MikeMatusz))

#### 📝 Documentation

- chore(docs): fix css custom prop docs for floating action button [#137](https://github.com/tyler-technologies-oss/forge/pull/137) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v2.5.0 (Tue Aug 23 2022)

#### 🚀 Enhancement

- fix(select): fix a11y when navigating options via keyboard and screen reader [#135](https://github.com/tyler-technologies-oss/forge/pull/135) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 🐛 Bug Fix

- fix(drawer): fixed popup positioning within scrollable drawer content [#134](https://github.com/tyler-technologies-oss/forge/pull/134) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: fix broken links [#131](https://github.com/tyler-technologies-oss/forge/pull/131) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(theme): use hex value without opacity for `border-color` theme style [#126](https://github.com/tyler-technologies-oss/forge/pull/126) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(label-value): remove explicit `line-height` to support wrapping value text [#127](https://github.com/tyler-technologies-oss/forge/pull/127) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(select): fixed placeholder text alignment when no label is set [#129](https://github.com/tyler-technologies-oss/forge/pull/129) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.4.0 (Tue Aug 09 2022)

#### 🚀 Enhancement

- feat(storybook): add GA code snippet [#120](https://github.com/tyler-technologies-oss/forge/pull/120) ([@nickonometry](https://github.com/nickonometry))

#### 🐛 Bug Fix

- fix(theme): Fix elevation references in shadow mixin [#125](https://github.com/tyler-technologies-oss/forge/pull/125) ([@MikeMatusz](https://github.com/MikeMatusz))

#### ⚠️ Pushed to `main`

- chore: added note to roadmap about current state of library ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: add note about dense attribute in icon button docs ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 3

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))
- Nick Andrews ([@nickonometry](https://github.com/nickonometry))

---

# v2.3.0 (Mon Jul 18 2022)

#### 🚀 Enhancement

- revert(circular-progress): reverted changes to radius customization t… [#119](https://github.com/tyler-technologies-oss/forge/pull/119) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.2.1 (Mon Jul 18 2022)

#### 🐛 Bug Fix

- fix(circular-progress): fixed visibility of component on Firefox and Safari [#118](https://github.com/tyler-technologies-oss/forge/pull/118) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.2.0 (Fri Jul 15 2022)

:tada: This release contains work from a new contributor! :tada:

Thank you, Nick Andrews ([@nickonometry](https://github.com/nickonometry)), for all your work!

#### 🚀 Enhancement

- feat: added tooltips to the paginator and updated dependencies [#99](https://github.com/tyler-technologies-oss/forge/pull/99) ([@nickonometry](https://github.com/nickonometry) [@DRiFTy17](https://github.com/DRiFTy17))

#### 🐛 Bug Fix

- fix(circular-progress): fixed default radius of circle to fill available height and width [#116](https://github.com/tyler-technologies-oss/forge/pull/116) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(label-value): fixed label and value alignment [#114](https://github.com/tyler-technologies-oss/forge/pull/114) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: update CDN deployment strategy [#107](https://github.com/tyler-technologies-oss/forge/pull/107) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 🏎 Performance

- perf: deferred ripple instantiation in icon-button and button until first user interaction [#115](https://github.com/tyler-technologies-oss/forge/pull/115) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 📝 Documentation

- chore(storybook): docs updates [#109](https://github.com/tyler-technologies-oss/forge/pull/109) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Nick Andrews ([@nickonometry](https://github.com/nickonometry))

---

# v2.1.0 (Thu Jun 30 2022)

#### 🚀 Enhancement

- feat: include bundled ESM JavaScript sources in distirbution npm package `dist/esm/` directory [#106](https://github.com/tyler-technologies-oss/forge/pull/106) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 🐛 Bug Fix

- chore: simplify build-pr workflow when determing wf-config as we don'… [#104](https://github.com/tyler-technologies-oss/forge/pull/104) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: make pr builds smarter by only performing tasks if relevant files change [#103](https://github.com/tyler-technologies-oss/forge/pull/103) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: update shared workflow versions [#102](https://github.com/tyler-technologies-oss/forge/pull/102) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: enable storybook automation [#101](https://github.com/tyler-technologies-oss/forge/pull/101) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.0.0 (Fri Jun 24 2022)

#### 🚀 Enhancement

- feat: oss prep [#100](https://github.com/tyler-technologies-oss/forge/pull/100) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---
