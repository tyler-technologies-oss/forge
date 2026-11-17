---
'@tylertech/forge': minor
---

feat: add a `@tylertech/forge/internal` entry that shares a few internals with first-party Forge packages such as `@tylertech/forge-labs`. It is not public API, so application code should not import from it. Its exports stay stable within a forge major so first-party packages can peer on `^`.
