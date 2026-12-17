# v9.1.0 (Tue Jul 28 2026)

## 10.0.0-next.0

### Breaking Changes

- da34707: require @tylertech/forge 4

### Dependencies

- Updated dependencies [da34707, b9084b7]
  - @tylertech/forge@4.0.0-next.0

## 9.7.0

### Features

- f04b63a: **app-layout**: add `close-aria-label` and `menu-tooltip-text` so the built-in navigation button labels can be translated, and add `tooltip-text` to the app bar menu, help and notification buttons

### Documentation

- 4380d78: **forge-angular**: deprecate the `forgePopover` directive, `ForgePopoverModule`, and `PopoverService` in favor of a declarative `<forge-popover anchor>` placed after its trigger (removal in 4.x), and update the v3 migration guide

## 9.6.0

### Features

- ac61f15: **forms**: support Angular Signal Forms `[formField]` on value accessor directives, and only show the `invalid` state on `forge-select` and `forge-chip` after the field is touched
- 5369fb7: make forge-angular tree-shakable so apps only bundle the Forge components they use

  Every component is now its own secondary entry point (`@tylertech/forge-angular/button`) that imports Forge from its subpath (`@tylertech/forge/button`). Imports from `@tylertech/forge-angular` keep working unchanged and now tree-shake too: an app that only uses `ForgeButtonModule` drops from about 1.8 MB to 195 kB of JavaScript.

  Run `ng update @tylertech/forge-angular` to rewrite your app's own `@tylertech/forge` root imports to subpath imports, since any root import still pulls in all of Forge. The migration reports usages it can't rewrite, such as `defineComponents()` and `ForgeModule`.

- e928a5e: **landing-page-layout**: add `ForgeLandingPageLayoutModule` for `forge-landing-page-layout`

## 9.5.0

### Features

- 024be8b: **app-launcher**: add `loaded` input to `AppLauncherComponent`
- 8dcca2e: **tree**: add `dense` and `reorderable` inputs to `TreeComponent`

## 9.4.0

### Features

- d1c657b: **breadcrumb**: add proxies for `forge-breadcrumb`, `forge-breadcrumb-item`, and `forge-breadcrumb-overflow-menu`

## 9.3.0

### Minor Changes

- 7f3f8e9: feat(keyboard-shortcut): add support for new properties `anchor`, `anchorElement`, `scope`, `scopeElement`, `allowRepeat`, `fallthrough`, and `anchorAccessibility`
- e922a5c: feat(listbox): add listbox component
- ea6ee64: feat(kbd): add `forge-kbd` component to Angular adapter

### Patch Changes

- cc62ebb: fix(dialog): fix `DialogRef.afterClosed` emitting `undefined` instead of the provided result when the dialog uses `animationType: 'none'`

## 9.2.0

### Minor Changes

- 2f37973: feat(busy-indicator,confirmation-dialog): add BusyIndicatorService and ConfirmationDialogService for opening these components imperatively, matching the ToastService/DialogService pattern. These were previously available in forge-extended-angular but were not carried over when the components were migrated to @tylertech/forge.
- 2f37973: feat: add Angular proxy components/modules for the extended components migrated from forge-extended (app-launcher, app-layout, busy-indicator, confirmation-dialog, content-scaffold, count-card, footer, multi-select-header, quantity-field, responsive-toolbar, structured-card, theme-toggle, user-profile)
- 0ec03e3: Added i18n slots/labels to `forge-theme-toggle` and synced its state with OS `prefers-color-scheme` changes. Added a `groupAriaLabel` property on `forge-theme-toggle` and a `themeToggleAriaLabel` pass-through on `forge-user-profile`, along with `theme-toggle-title`/`theme-toggle-light-label`/`theme-toggle-dark-label`/`theme-toggle-system-label` slots for translating the embedded theme toggle. Regenerated the Angular wrappers to expose the new inputs.

## 9.1.1

### Patch Changes

- a4b9bed: chore: migrate to the Forge monorepo

#### 🚀 Enhancement

- feat: update to Forge 3.15.2 [#124](https://github.com/tyler-technologies-oss/forge-angular/pull/124) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

#### Authors: 1

- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v8.0.0 (Mon Jul 06 2026)

:tada: This release contains work from new contributors! :tada:

Thanks for all your work!

:heart: Sriram Danturthi ([@sriramasdanturthi](https://github.com/sriramasdanturthi))

:heart: Sriram Danturthi ([@SriramaDanturthi](https://github.com/SriramaDanturthi))

#### 💥 Breaking Change

- feat!: update to Angular 22 [#121](https://github.com/tyler-technologies-oss/forge-angular/pull/121) ([@sriramasdanturthi](https://github.com/sriramasdanturthi))

#### Authors: 1

- Sriram Danturthi ([@sriramasdanturthi](https://github.com/sriramasdanturthi))

---

# v7.3.0 (Thu Apr 02 2026)

#### 🚀 Enhancement

- feat: update to Forge 3.14.0 [#120](https://github.com/tyler-technologies-oss/forge-angular/pull/120) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v7.2.0 (Fri Feb 20 2026)

:tada: This release contains work from a new contributor! :tada:

Thank you, Eli Ganem ([@eliganemtyler](https://github.com/eliganemtyler)), for all your work!

#### 🚀 Enhancement

- feat(dialog): add directive options [#117](https://github.com/tyler-technologies-oss/forge-angular/pull/117) ([@eliganemtyler](https://github.com/eliganemtyler))

#### Authors: 1

- Eli Ganem ([@eliganemtyler](https://github.com/eliganemtyler))

---

# v7.1.0 (Wed Dec 17 2025)

#### 🚀 Enhancement

- feat: update to forge 3.13.1 [#108](https://github.com/tyler-technologies-oss/forge-angular/pull/108) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 1

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v7.0.0 (Thu Nov 20 2025)

#### 💥 Breaking Change

- chore(undo): revert version change in the lib's package.json [#103](https://github.com/tyler-technologies-oss/forge-angular/pull/103) ([@Ross-Blakeney](https://github.com/Ross-Blakeney))
- chore(deps): ng21 support [#102](https://github.com/tyler-technologies-oss/forge-angular/pull/102) ([@Ross-Blakeney](https://github.com/Ross-Blakeney))

#### Authors: 1

- [@Ross-Blakeney](https://github.com/Ross-Blakeney)

---

# v6.3.0 (Wed Nov 05 2025)

#### 🚀 Enhancement

- feat: update to forge 3.12.0 [#100](https://github.com/tyler-technologies-oss/forge-angular/pull/100) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v6.2.1 (Wed Sep 17 2025)

#### 🐛 Bug Fix

- fix(toast): fix injector cleanup logic [#96](https://github.com/tyler-technologies-oss/forge-angular/pull/96) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v6.2.0 (Thu Jul 24 2025)

:tada: This release contains work from a new contributor! :tada:

Thank you, Josh Shackelford ([@tyler-josh](https://github.com/tyler-josh)), for all your work!

#### 🚀 Enhancement

- feat(date-picker): regenerate proxies for new `dateFormat` property [#94](https://github.com/tyler-technologies-oss/forge-angular/pull/94) ([@DRiFTy17](https://github.com/DRiFTy17))

#### 🐛 Bug Fix

- fix: update dependencies to resolve security vulnerabilities [#93](https://github.com/tyler-technologies-oss/forge-angular/pull/93) ([@tyler-josh](https://github.com/tyler-josh))

#### Authors: 2

- Josh Shackelford ([@tyler-josh](https://github.com/tyler-josh))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v6.1.1 (Mon Jun 16 2025)

#### 🐛 Bug Fix

- fix: add the root lib module back and re-export it [#91](https://github.com/tyler-technologies-oss/forge-angular/pull/91) ([@Ross-Blakeney](https://github.com/Ross-Blakeney))

#### Authors: 1

- [@Ross-Blakeney](https://github.com/Ross-Blakeney)

---

# v6.1.0 (Mon Jun 09 2025)

#### 🚀 Enhancement

- feat: upgrade to support Forge 3.9.0 [#90](https://github.com/tyler-technologies-oss/forge-angular/pull/90) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v6.0.0 (Thu Jun 05 2025)

:tada: This release contains work from a new contributor! :tada:

Thank you, Joe Nunnelley ([@JoeNunnelley](https://github.com/JoeNunnelley)), for all your work!

#### 💥 Breaking Change

- Chore/update to ng20 [#88](https://github.com/tyler-technologies-oss/forge-angular/pull/88) ([@Ross-Blakeney](https://github.com/Ross-Blakeney))

#### 🐛 Bug Fix

- Security Code Scanning - configuration files [#81](https://github.com/tyler-technologies-oss/forge-angular/pull/81) ([@JoeNunnelley](https://github.com/JoeNunnelley))
- Dependency reviewer [#78](https://github.com/tyler-technologies-oss/forge-angular/pull/78) ([@JoeNunnelley](https://github.com/JoeNunnelley))

#### Authors: 2

- [@Ross-Blakeney](https://github.com/Ross-Blakeney)
- Joe Nunnelley ([@JoeNunnelley](https://github.com/JoeNunnelley))

---

# v5.5.0 (Tue Jun 03 2025)

#### 🚀 Enhancement

- feat: bump peer dep range to include ng 20 [#87](https://github.com/tyler-technologies-oss/forge-angular/pull/87) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v5.4.0 (Thu Apr 03 2025)

#### 🚀 Enhancement

- feat: upgrade to forge 3.8.0 [#76](https://github.com/tyler-technologies-oss/forge-angular/pull/76) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v5.3.0 (Wed Mar 12 2025)

#### 🚀 Enhancement

- feat(dialog-ref): expose component reference [#75](https://github.com/tyler-technologies-oss/forge-angular/pull/75) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v5.2.0 (Tue Feb 11 2025)

#### 🚀 Enhancement

- feat: upgrade to support Forge 3.6.0 [#73](https://github.com/tyler-technologies-oss/forge-angular/pull/73) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v5.1.0 (Thu Jan 30 2025)

#### 🚀 Enhancement

- chore: update to support Forge 3.5.0 [#72](https://github.com/tyler-technologies-oss/forge-angular/pull/72) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

#### Authors: 1

- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v5.0.0 (Wed Nov 20 2024)

#### 💥 Breaking Change

- Chore/bump ng19 support [#71](https://github.com/tyler-technologies-oss/forge-angular/pull/71) ([@Ross-Blakeney](https://github.com/Ross-Blakeney))

#### Authors: 1

- [@Ross-Blakeney](https://github.com/Ross-Blakeney)

---

# v4.2.0 (Wed Nov 13 2024)

#### 🚀 Enhancement

- chore: update proxies to match latest version of forge [#69](https://github.com/tyler-technologies-oss/forge-angular/pull/69) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- feat(dialog): add elementInjector option to config [#70](https://github.com/tyler-technologies-oss/forge-angular/pull/70) ([@MikeMatusz](https://github.com/MikeMatusz))

#### 🐛 Bug Fix

- fix(skip-link): expose skip link to public api [#68](https://github.com/tyler-technologies-oss/forge-angular/pull/68) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))
- fix(PopoverDirective): fixed a bug where dynamically created `<forge-popover>` elements could not be accessed when a `<forge-dialog>` element is open [#67](https://github.com/tyler-technologies-oss/forge-angular/pull/67) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 3

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v4.1.2 (Fri Oct 18 2024)

#### 🐛 Bug Fix

- fix(DialogService): fixed a bug where the `componentInstance` was not being set to the dynamic Angular component instance [#66](https://github.com/tyler-technologies-oss/forge-angular/pull/66) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v4.1.1 (Mon Sep 30 2024)

#### 🐛 Bug Fix

- fix(BottomSheetService): fixed a bug where the value provided to `DialogRef.close()` was not being emitted from the `afterClosed` observable [#64](https://github.com/tyler-technologies-oss/forge-angular/pull/64) ([@DRiFTy17](https://github.com/DRiFTy17))
- fix(DialogService): fixed a bug where the `DialogConfig` token was not injecting if just `data` was provided [#65](https://github.com/tyler-technologies-oss/forge-angular/pull/65) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v4.1.0 (Mon Sep 09 2024)

#### 🚀 Enhancement

- feat: support Forge 3.1 [#63](https://github.com/tyler-technologies-oss/forge-angular/pull/63) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v4.0.3 (Thu Aug 22 2024)

#### 🐛 Bug Fix

- fix: peer dep version range syntax [#59](https://github.com/tyler-technologies-oss/forge-angular/pull/59) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.7.0 (Mon Feb 26 2024)

#### 🚀 Enhancement

- feat: no inputs on proxies for readonly props, expose native element [#48](https://github.com/tyler-technologies-oss/forge-angular/pull/48) ([@MikeMatusz](https://github.com/MikeMatusz))

#### 🐛 Bug Fix

- fix: upgrade Auto to fix release [#47](https://github.com/tyler-technologies-oss/forge-angular/pull/47) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v3.6.0 (Tue Feb 06 2024)

:tada: This release contains work from a new contributor! :tada:

Thank you, Scott Shirley ([@ScottTylerTech](https://github.com/ScottTylerTech)), for all your work!

#### 🚀 Enhancement

- feat: enhance dialog service to manage open dialog refs [#46](https://github.com/tyler-technologies-oss/forge-angular/pull/46) ([@ScottTylerTech](https://github.com/ScottTylerTech))

#### Authors: 1

- Scott Shirley ([@ScottTylerTech](https://github.com/ScottTylerTech))

---

# v3.5.0 (Fri Dec 22 2023)

#### 🚀 Enhancement

- feat: regenerated proxy components with latest changes [#43](https://github.com/tyler-technologies-oss/forge-angular/pull/43) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.4.1 (Wed Nov 22 2023)

#### 🐛 Bug Fix

- fix: allow use with angular v17 [#42](https://github.com/tyler-technologies-oss/forge-angular/pull/42) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

#### Authors: 1

- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v3.4.0 (Thu Oct 19 2023)

#### 🚀 Enhancement

- feat(button-area): add button area proxy [#41](https://github.com/tyler-technologies-oss/forge-angular/pull/41) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

#### Authors: 1

- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v3.3.4 (Thu Oct 12 2023)

#### 🐛 Bug Fix

- fix(autocomplete-value-accessor): fix to allow for setting disabled state of the autocomplete `<input>` element via reactive form controls [#39](https://github.com/tyler-technologies-oss/forge-angular/pull/39) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.3.3 (Tue Sep 12 2023)

#### 🐛 Bug Fix

- fix(proxies): regenerate proxy components to bring in missing props [#37](https://github.com/tyler-technologies-oss/forge-angular/pull/37) ([@Alex-Oxthorn](https://github.com/Alex-Oxthorn))

#### Authors: 1

- Alex Oxthorn ([@Alex-Oxthorn](https://github.com/Alex-Oxthorn))

---

# v3.3.2 (Fri Sep 08 2023)

#### 🐛 Bug Fix

- fix(popup-service): detect changes to fix initial position [#33](https://github.com/tyler-technologies-oss/forge-angular/pull/33) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 2

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v3.3.1 (Wed Aug 30 2023)

#### 🐛 Bug Fix

- fix(popup-service): handle close event from popup itself [#31](https://github.com/tyler-technologies-oss/forge-angular/pull/31) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 1

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v3.3.0 (Mon Aug 28 2023)

#### 🚀 Enhancement

- feat(popup-service): dynamically render component in forge-popup [#30](https://github.com/tyler-technologies-oss/forge-angular/pull/30) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 1

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v3.2.0 (Mon Jun 05 2023)

:tada: This release contains work from a new contributor! :tada:

Thank you, Alan Collins ([@Alanoll](https://github.com/Alanoll)), for all your work!

#### 🚀 Enhancement

- feat(list): Add a ControlValueAccessor for the forge-list component [#29](https://github.com/tyler-technologies-oss/forge-angular/pull/29) ([@Alanoll](https://github.com/Alanoll) [@DRiFTy17](https://github.com/DRiFTy17))

#### 📝 Documentation

- docs: update changelog with breaking changes related to proxy components [#28](https://github.com/tyler-technologies-oss/forge-angular/pull/28) ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

#### Authors: 3

- Alan Collins ([@Alanoll](https://github.com/Alanoll))
- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v3.1.0 (Tue May 23 2023)

#### 🚀 Enhancement

- feat(stack): regenerated proxies [#26](https://github.com/tyler-technologies-oss/forge-angular/pull/26) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v3.0.0 (Mon May 22 2023)

#### 💥 Breaking Change

- chore: use trailing slash on publish directory path [#25](https://github.com/tyler-technologies-oss/forge-angular/pull/25) ([@DRiFTy17](https://github.com/DRiFTy17))
- chore: remove node 14 support [#24](https://github.com/tyler-technologies-oss/forge-angular/pull/24) ([@DRiFTy17](https://github.com/DRiFTy17))
- feat: update to Angular 16 [#23](https://github.com/tyler-technologies-oss/forge-angular/pull/23) ([@samrichardsontylertech](https://github.com/samrichardsontylertech) [@DRiFTy17](https://github.com/DRiFTy17))
- `ProxyComponentsModule` has been removed -- proxy components are now exported from individual component modules and `ForgeModule`
- `ViewChild` defaults to reading component instances instead of `ElementRef`s from selected Forge components

#### Authors: 2

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v2.5.0 (Wed Mar 22 2023)

#### 🚀 Enhancement

- feat: define components in modules and services [#19](https://github.com/tyler-technologies-oss/forge-angular/pull/19) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 1

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v2.4.0 (Wed Feb 15 2023)

:tada: This release contains work from a new contributor! :tada:

Thank you, Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech)), for all your work!

#### 🚀 Enhancement

- feat(media-observer): add types for all current media features ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

#### Authors: 1

- Sam Richardson ([@samrichardsontylertech](https://github.com/samrichardsontylertech))

---

# v2.3.1 (Fri Feb 10 2023)

#### 🐛 Bug Fix

- fix: update list-item proxy for latest forge [#18](https://github.com/tyler-technologies-oss/forge-angular/pull/18) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 1

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v2.3.0 (Wed Jan 04 2023)

#### 🚀 Enhancement

- feat(split-view): generate proxy component and create demo [#16](https://github.com/tyler-technologies-oss/forge-angular/pull/16) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 1

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v2.2.0 (Tue Nov 29 2022)

:tada: This release contains work from a new contributor! :tada:

Thank you, Alan Collins ([@Alanoll](https://github.com/Alanoll)), for all your work!

#### 🚀 Enhancement

- feat(peer-dependencies): allow Angular 15 [#14](https://github.com/tyler-technologies-oss/forge-angular/pull/14) ([@Alanoll](https://github.com/Alanoll))

#### Authors: 1

- Alan Collins ([@Alanoll](https://github.com/Alanoll))

---

# v2.1.0 (Tue Nov 08 2022)

#### 🚀 Enhancement

- feat: generate proxy components for Forge custom elements [#13](https://github.com/tyler-technologies-oss/forge-angular/pull/13) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 1

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v2.0.3 (Fri Aug 12 2022)

#### 🐛 Bug Fix

- fix(bottom-sheet): wait for close animation [#11](https://github.com/tyler-technologies-oss/forge-angular/pull/11) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 1

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v2.0.2 (Fri Jul 15 2022)

#### 🐛 Bug Fix

- fix(ButtonToggleGroupValueAccessor): fix to use correct event name from the group element for current value state [#10](https://github.com/tyler-technologies-oss/forge-angular/pull/10) ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))

---

# v2.0.1 (Fri Jul 08 2022)

:tada: This release contains work from a new contributor! :tada:

Thank you, Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz)), for all your work!

#### 🐛 Bug Fix

- fix(peer-dependencies): allow Angular 14 [#8](https://github.com/tyler-technologies-oss/forge-angular/pull/8) ([@MikeMatusz](https://github.com/MikeMatusz))

#### Authors: 1

- Mike Matuszak ([@MikeMatusz](https://github.com/MikeMatusz))

---

# v2.0.0 (Mon Jun 27 2022)

#### 🚀 Enhancement

- feat: oss prep [#7](https://github.com/tyler-technologies-oss/forge-angular/pull/7) ([@DRiFTy17](https://github.com/DRiFTy17))

#### ⚠️ Pushed to `main`

- chore: ensure project is built first when `npm start` script is executed ([@DRiFTy17](https://github.com/DRiFTy17))

#### Authors: 1

- Kieran Nichols ([@DRiFTy17](https://github.com/DRiFTy17))
