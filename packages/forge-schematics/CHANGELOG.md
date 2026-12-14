# v2.0.0 (Thu Jun 05 2025)

## 2.2.0

### Features

- 5369fb7: **custom-elements**: add `importPathFromManifest`, `manifestModuleRoot` and `entryPointPrefix` options

  `importPathFromManifest` imports each element from the subpath matching its module directory in the manifest. `entryPointPrefix` treats each generated folder as an ng-packagr secondary entry point: dependency modules are imported by entry point name and an `ng-package.json` is generated per folder. Both are off by default.

## 2.1.0

### Minor Changes

- 2f37973: feat: support an `importPathOverrides` config option in the custom-elements schematic, for generating proxies to elements that aren't exported from the library's main entry point

## 2.0.1

### Patch Changes

- a4b9bed: chore: migrate to the Forge monorepo

:tada: This release contains work from new contributors! :tada:

Thanks for all your work!

:heart: null[@Ross-Blakeney](https://github.com/Ross-Blakeney)

:heart: Joe Nunnelley ([@JoeNunnelley](https://github.com/JoeNunnelley))

#### 💥 Breaking Change

- fix: auto version matching needed to be updated whe auto was updated [#18](https://github.com/tyler-technologies-oss/forge-schematics/pull/18) ([@Ross-Blakeney](https://github.com/Ross-Blakeney))
- chore: update tooling to ng19 [#17](https://github.com/tyler-technologies-oss/forge-schematics/pull/17) ([@Ross-Blakeney](https://github.com/Ross-Blakeney))

#### 🐛 Bug Fix

- Security Code Scanning - configuration files [#14](https://github.com/tyler-technologies-oss/forge-schematics/pull/14) ([@JoeNunnelley](https://github.com/JoeNunnelley) [@Ross-Blakeney](https://github.com/Ross-Blakeney))
- Dependency reviewer [#11](https://github.com/tyler-technologies-oss/forge-schematics/pull/11) ([@JoeNunnelley](https://github.com/JoeNunnelley))
- chore: update workflows [#10](https://github.com/tyler-technologies-oss/forge-schematics/pull/10) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix: update Auto to fix release error [#9](https://github.com/tyler-technologies-oss/forge-schematics/pull/9) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 3

- [@Ross-Blakeney](https://github.com/Ross-Blakeney)
- Joe Nunnelley ([@JoeNunnelley](https://github.com/JoeNunnelley))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v1.3.1 (Tue Feb 06 2024)

#### 🐛 Bug Fix

- fix: don't generate inputs for readonly properties, expose nativeElement [#8](https://github.com/tyler-technologies-oss/forge-schematics/pull/8) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 1

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v1.3.0 (Wed Mar 22 2023)

#### 🚀 Enhancement

- feat: update generated modules, re-export dependencies [#5](https://github.com/tyler-technologies-oss/forge-schematics/pull/5) ([@MikeMatusz](https://github.com/MikeMatusz))

#### 🐛 Bug Fix

- fix: imports for module define [#4](https://github.com/tyler-technologies-oss/forge-schematics/pull/4) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 1

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v1.2.0 (Mon Mar 13 2023)

#### 🐛 Bug Fix

- feat: define components in module constructor [#3](https://github.com/tyler-technologies-oss/forge-schematics/pull/3) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 1

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v1.1.0 (Fri Oct 28 2022)

#### 🚀 Enhancement

- feat: add useDefineFunction option ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 1

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v1.0.2 (Wed Oct 26 2022)

#### 🐛 Bug Fix

- fix: more module cleanup ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 1

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v1.0.1 (Tue Oct 25 2022)

#### 🐛 Bug Fix

- fix: file generation when published [#2](https://github.com/tyler-technologies-oss/forge-schematics/pull/2) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 1

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v1.0.0 (Tue Oct 25 2022)

#### 💥 Breaking Change

- chore: configure and enable Auto as well as CI/CD workflows [#1](https://github.com/tyler-technologies-oss/forge-schematics/pull/1) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
