---
'@tylertech/forge': minor
---

feat(internal): add a `@tylertech/forge/internal` entry that shares a few internals with first-party Forge packages such as `@tylertech/forge-labs`. It is not public API, so application code should not import from it. Its exports stay stable within a forge major so first-party packages can peer on `^`. `hideWhenEmpty` now also works when applied directly to a `<slot>` element, which it previously always hid.
