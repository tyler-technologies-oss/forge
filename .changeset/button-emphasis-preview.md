---
'@tylertech/forge': minor
---

feat(button): preview the semantic button emphasis hierarchy in the opt-in `forge-next.css` and `forge-next-dark.css` stylesheets. With them loaded, the `secondary`, `tertiary`, `success`, `warning`, and `info` themes render as primary on `forge-button`, `forge-icon-button`, `forge-split-button`, `forge-fab`, `forge-button-toggle-group`, and `forge-button-toggle`, and the `raised` variant renders as `filled`, including the CSS-only `forge-button--raised` and `forge-icon-button--raised` classes. The `error` theme is kept for destructive actions. No markup changes are needed. Icon buttons also take the same outlined, tonal, and danger colors as buttons at each emphasis level, including a surface background on outlined icon buttons, and error tonal buttons use the error container colors. Icon buttons in the `default` theme stay neutral for toolbar and overflow use: their tonal, filled, and raised variants and their toggles that are on use the slate surface colors, and the `icon` variant of themed icon buttons uses the medium text color.

The button color themes other than `error`, the `raised` variant, and the `link` variant are now deprecated and will be removed in the next major version. Rendering in the default stylesheets does not change.
