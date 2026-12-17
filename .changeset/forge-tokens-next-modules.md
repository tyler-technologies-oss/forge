---
'@tylertech/forge-tokens': minor
---

feat: rename the Radix Sass modules to `next-color-palette`, `next-color-palette-dark`, `next-theme`, and `next-typography`. The `radix-*` modules forward to them with a deprecation warning and will be removed in the next minor release.

The token files are renamed without aliases: `tokens/color/radix.json` and `radix-dark.json` are now `next.json` and `next-dark.json`, and `tokens/theme/radix-light.json`, `radix-dark.json`, and `radix-typography.json` are now `next-light.json`, `next-dark.json`, and `next-typography.json`. The palette token paths change from `color.radix.*` and `color.radix-dark.*` to `color.next.*` and `color.next-dark.*`. The `code1` and `code2` styles in `next-typography.json` are renamed to `mono1` and `mono2`. No other CSS custom property names change.

The `theme` and `typography` helpers now accept the tokens and styles that only the Forge next theme defines, so Sass can use them in place of hand-written custom properties: `theme.variable(control-bg)`, `theme.provide((surface-elevated: …))`, and `typography.style(mono1)` no longer fail to compile. A next-only theme token falls back to the closest default theme token, read where it is used, for example `var(--forge-theme-surface-elevated, var(--forge-theme-surface-bright, #ffffff))`. A next-only type style falls back to the closest default style in the same way, for example `numbers1` to `label1`, and `mono1` and `mono2`, which have no default equivalent, fall back to their Forge next values. The default theme and the typography classes do not emit them, so the default CSS does not change.

The `next-typography` properties now read the font family of each style through `--forge-typography-font-family`, as the default typography does, so an app that sets the base font family also changes the next-only styles such as `numbers1`.
