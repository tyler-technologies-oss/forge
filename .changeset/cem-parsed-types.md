---
'@tylertech/forge': minor
---

feat: list the allowed values of attributes and properties in the custom elements manifest

Attributes and properties typed with a type alias, such as `forge-stepper`'s `layout-mode` (`StepperLayoutMode`), now include a `parsedType` with the values it allows (`'fixed' | 'clustered'`). `vscode.html-custom-data.json` uses these to suggest attribute values in VS Code instead of the type name. The existing `type` field is unchanged.
