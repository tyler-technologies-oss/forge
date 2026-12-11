---
'@tylertech/forge-angular': minor
---

feat: make forge-angular tree-shakable so apps only bundle the Forge components they use

Every component is now its own secondary entry point (`@tylertech/forge-angular/button`) that imports Forge from its subpath (`@tylertech/forge/button`). Imports from `@tylertech/forge-angular` keep working unchanged and now tree-shake too: an app that only uses `ForgeButtonModule` drops from about 1.8 MB to 195 kB of JavaScript.

Run `ng update @tylertech/forge-angular` to rewrite your app's own `@tylertech/forge` root imports to subpath imports, since any root import still pulls in all of Forge. The migration reports usages it can't rewrite, such as `defineComponents()` and `ForgeModule`.
