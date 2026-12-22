---
'@tylertech/forge': minor
---

feat(theme): rename the opt-in Radix theme to the Forge next preview. Load `forge-next.css` after `forge.css` to opt in, and `forge-next-dark.css` for dark mode (it replaces `forge-dark.css`). The preview gathers the color palette, typography, and component style changes planned for the next major version, and can change in any minor release.

`forge-radix.css` and `forge-radix-dark.css` are deprecated aliases of the new stylesheets and will be removed in the next minor release.

The next stylesheets now read their theme tokens through the token helpers, so each value carries a fallback. The resolved colors do not change.

The `code1` and `code2` typography styles are renamed to `mono1` and `mono2`, so the preview stylesheets now set `--forge-typography-mono1-*` and `--forge-typography-mono2-*` in place of `--forge-typography-code1-*` and `--forge-typography-code2-*`. The monospace font family is now the system monospace stack (`ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace`) in place of Cascadia Code, which Forge does not serve.
