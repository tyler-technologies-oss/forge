---
'@tylertech/forge': minor
---

feat(button): add a `size` attribute and property to `forge-button` and `forge-icon-button`, with the field heights: `extra-small` (24px), `small` (32px), `medium` (40px), `large` (48px), and `extra-large` (56px). Each size also sets the icon size. An explicit `size` takes precedence over `dense`, `density`, `--forge-button-height`, `--forge-icon-button-size`, and `--forge-icon-button-icon-size`. Without `size`, rendering does not change: buttons stay 36px (24px when `dense`) and icon buttons keep their `density`. The opt-in `forge-next.css` and `forge-next-dark.css` stylesheets make 40px the default height of both, with a 20px icon in icon buttons, and make squared the default icon button shape.

`dense` on `forge-button` and `forge-icon-button`, and `density` on `forge-icon-button`, are now deprecated in favor of `size`. They keep working. Density values don't map by name: density `small` (24px) is size `extra-small`, and density `large` (48px) is size `large`.

`--forge-icon-button-icon-size` now also sizes a slotted `forge-icon`. Before, it only sized the icon at density `small`; otherwise a slotted `forge-icon` kept its own 24px size. When the token isn't set, slotted icons keep the same size as before.
