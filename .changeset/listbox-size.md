---
'@tylertech/forge': minor
'@tylertech/forge-angular': minor
---

feat(listbox)!: replace `dense` with `size` on `forge-listbox`, `forge-option`, and `forge-dropdown-menu`, using the same sizes as inputs (`extra-small`, `small`, `medium`, `large`, and `extra-large`). Options and menu items are now `medium` (40px) by default, instead of 48px. Use `size="small"` where `dense` was set, and `size="large"` to keep the previous default height. `forge-listbox`, `forge-time-picker-neo`, and `forge-datalist` use the size of the input that they are attached to unless they set their own `size`, and `forge-select-input` sizes its options to match. The `--forge-option-dense-*` tokens are replaced by `--forge-option-small-*`, `--forge-option-large-height`, and `--forge-option-extra-large-height`.
