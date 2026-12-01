---
'@tylertech/forge': patch
---

The `design-tokens.json` manifest (schema 1.3.0) now marks deprecated tokens with a `deprecated` message taken from `@tylertech/forge-tokens`, such as `"Use standard instead"` for `--forge-animation-easing-accelerate`. The easing token descriptions now match how each curve is meant to be used, and the new `move`, `drawer` and `gentle` easing tokens have descriptions, which the manifest build requires.
