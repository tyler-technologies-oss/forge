---
'@tylertech/forge-mcp': patch
---

fix(forge-mcp): don't report Angular directive bindings as unknown Forge properties

`validate_markup` with `framework: "angular"` no longer reports Angular's own form, router and common directive bindings on Forge elements, such as Signal Forms' `[formField]`, `formControlName`, `[(ngModel)]` and `routerLink`. Another unknown binding with no close match is now a warning, since it may belong to a custom directive. A near miss of a real property is still an error.
