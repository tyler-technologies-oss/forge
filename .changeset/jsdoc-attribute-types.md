---
'@tylertech/forge': patch
---

fix: correct JSDoc types that don't match the component APIs

The custom elements manifest now lists the real types for attributes and properties that were documented with the wrong type, such as `forge-overlay`'s `open` (`boolean`, not `string`), `forge-popover`'s `preset` (`PopoverPreset`) and `forge-list-item`'s `focus-propagation` (`ListItemFocusPropagation`, not `boolean`). `forge-file-picker`'s attribute is now listed as `max-size` instead of `maxSize`.
