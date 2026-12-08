---
'@tylertech/forge-schematics': minor
---

feat(custom-elements): add `importPathFromManifest`, `manifestModuleRoot` and `entryPointPrefix` options

`importPathFromManifest` imports each element from the subpath matching its module directory in the manifest. `entryPointPrefix` treats each generated folder as an ng-packagr secondary entry point: dependency modules are imported by entry point name and an `ng-package.json` is generated per folder. Both are off by default.
