---
'@tylertech/forge': minor
---

feat: add a `@tylertech/forge/internal` entry that shares a few internals with first-party Forge packages such as `@tylertech/forge-labs`. It is not public API and is not covered by semver, so application code should not import from it.
