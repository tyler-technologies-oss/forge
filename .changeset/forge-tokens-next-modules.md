---
'@tylertech/forge-tokens': minor
---

feat: rename the Radix Sass modules to `next-color-palette`, `next-color-palette-dark`, `next-theme`, and `next-typography`. The `radix-*` modules forward to them with a deprecation warning and will be removed in the next minor release.

The token files are renamed without aliases: `tokens/color/radix.json` and `radix-dark.json` are now `next.json` and `next-dark.json`, and `tokens/theme/radix-light.json`, `radix-dark.json`, and `radix-typography.json` are now `next-light.json`, `next-dark.json`, and `next-typography.json`. The palette token paths change from `color.radix.*` and `color.radix-dark.*` to `color.next.*` and `color.next-dark.*`. The `code1` and `code2` styles in `next-typography.json` are renamed to `mono1` and `mono2`. No other CSS custom property names change.

The `typography` helpers now accept the styles that only the Forge next typography defines, as the `theme` helpers have since 0.4.0, so `typography.style(mono1)` and `typography.variable(numbers1, font-weight)` no longer fail to compile. A next-only style falls back to the closest default style, read where it is used, for example `numbers1` to `label1`. `mono1` and `mono2`, which have no default equivalent, fall back to their Forge next values. The typography classes do not emit them, so the default CSS does not change.

The theme fallbacks that 0.4.0 added now use the next names: `$radix-tokens` in `theme/_tokens.scss` is renamed to `$next-tokens`, and `$radix-tokens` remains as a deprecated alias until the next minor release. Four fallbacks change:

- `surface-elevated-ring` falls back to `transparent` instead of `outline`, so floating surfaces get no ring without the Forge next theme, as before.
- `ai-glow-start` and `ai-glow-end` fall back to `ai-gradient-start` and `ai-gradient-end`, so the glow follows the gradient, instead of `primary` and `tertiary`.
- `ai-surface` falls back to `surface` mixed at 85% with transparent instead of the opaque `surface`.

The `next-typography` properties now read the font family of each style through `--forge-typography-font-family`, as the default typography does, so an app that sets the base font family also changes the next-only styles such as `numbers1`.
