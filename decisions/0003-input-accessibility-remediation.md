# ADR-0003: Accessibility remediation plan for the input components

## Status

Proposed

## Context

A source review of the `forge-*-input` components on `feat/inputs` (`packages/forge/src/lib/input`) found that the foundations are sound: a real `<label for>`, ARIA forwarding across the shadow boundary, `describedby` wiring for support text, combobox semantics on select and datalist, and `outline`-based focus indicators. It also found gaps in how state and errors reach assistive technology.

The review was done by reading code. It was not confirmed with axe or a screen reader, so the first phase below is verification, and any item that does not reproduce is dropped.

Because these inputs have not been released, behavior changes carry no compatibility cost. Confirm that `forge-*-input` has not shipped on `main` before relying on this.

Findings, grouped by theme:

| #   | Finding                                                                                                                                                   | Where                                                          |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| 1   | Number input forces `role=spinbutton` over the datalist `combobox` role; with `no-spinner` the role stays but arrow keys do nothing; no `aria-valuetext`   | `number-input.ts` `_updateControl` and `#onKeydown`            |
| 2   | Range inputs: support text and order error are not associated with the group or inputs; inner inputs have no default name                                 | `base-range-input.ts`                                          |
| 3   | Date/time inputs give no format hint until after a validation error; `_` placeholder characters are part of the focused value                             | `base-datetime-input.ts`, `datetime-mask.ts`                   |
| 4   | Incomplete date/time is silently cleared on blur; datalist `exclusive` silently clears a non-matching value                                               | `base-datetime-input.ts`, `datalist.ts`                        |
| 5   | The `aria-live` support-text element is toggled with `hidden`, so error announcements on blur are unreliable                                              | `base-input.ts`, `base-range-input.ts`                         |
| 6   | Password toggle and search button ignore `<fieldset disabled>`                                                                                            | `password-input.ts`, `search-input.ts`                         |
| 7   | `warning` is conveyed by an icon only                                                                                                                     | `base-input.ts`                                                |
| 8   | Chip input does not convey existing chips when the text field is focused                                                                                  | `chip-input.ts`                                                |
| 9   | Target sizes: extra-small clear and picker buttons are 20px; number spinner arrows are 16px, pointer-only and unnamed                                     | `_core.scss`, `number-input`                                   |
| 10  | No forced-colors handling: color swatch is a `background`, OTP caret is a `background`, readonly and disabled differ only by background                  | `color-input/_core.scss`, `otp-input/_core.scss`, `_core.scss` |
| 11  | The clear button is named "Clear" on every input                                                                                                          | `base-input.ts` `_getClearLabel`                               |
| 12  | Host `aria-label` is ignored when `label` is set, contradicting the class docs                                                                            | `base-input.ts` `render`                                       |
| 13  | Accessible names and validation messages are hard-coded English                                                                                           | all inputs                                                     |
| 14  | Datalist does not announce result counts or "no results"                                                                                                  | `datalist.ts`                                                  |
| 15  | `select-input` sets `ariaActiveDescendantElement` with no fallback for browsers without element reflection                                                | `select-input.ts`                                              |

## Decision

Fix all fifteen, in four phases. Each phase is independently shippable.

### Phase 0: Verify before changing

Reproduce the findings that depend on assistive-technology behavior, and drop any that don't reproduce.

- Run axe on every input in the dev pages in default, invalid, disabled, readonly, `warning`, `ai`, and each size.
- Test with VoiceOver and Safari, and NVDA with Firefox and Chrome. Cover findings 3 (the `_` characters), 5 (error announced on blur), 8, and 14.
- Emulate `forced-colors: active` and check every input for finding 10.
- Measure target sizes against WCAG 2.5.8. Finding 9 may already pass the spacing exception where undersized buttons have at least 4px between them, so measure before resizing. If it passes, document it and stop.

### Phase 1: Semantics and announcements (findings 1, 2, 5, 6, 12)

- **Shared status region (5).** Add one always-rendered, visually hidden `role="status"` element to the base input and a protected `_announce(message)` method. The visible support text stops being `aria-live` and stays referenced by `aria-describedby`. The base announces the validation message when it changes, which is when the input becomes invalid or the message text changes. It does not repeat the message on every blur. The chip input's existing status region moves into it. The range input gets the same treatment.
- **Number input (1).**
  - Apply `role=spinbutton` and the `aria-value*` attributes only when there is no `list` and `no-spinner` is unset. Otherwise the control is a plain textbox, or a combobox when a datalist is attached.
  - Set `aria-valuetext` to the displayed text whenever it differs from the value (separators, radix, padded zeros).
  - Add a test that attaches a datalist to a number input and asserts the combobox role. The datalist's capture-phase key handler already runs first, so number stepping should defer to it; confirm in the test.
- **Range input (2).**
  - Set `ariaDescribedByElements` on the group's internals to the support-text element while it is shown.
  - Add `invalid` to `RangeInputState` so the order error marks the `max` input `aria-invalid` and gives it the invalid styling. Confirm the visual with design.
  - Add a default accessible-name fallback to `RangeInputState`, "{label} minimum" and "{label} maximum". `BaseInputComponent` uses it only when the input has no `label`, `aria-label`, `labelledby`, or external label.
- **Fieldset disabled (6).** Expose the base class's effective disabled state as a protected `_isDisabled()`. The password toggle and search button use it instead of `this.disabled`.
- **Host `aria-label` (12).** Make the code match the docs: an explicit host `aria-label` is forwarded to the control even when `label` is set, because the range pattern relies on explicit names winning.

### Phase 2: Instructions and silent data changes (findings 3, 4, 7, 8, 11, 14)

- **Date/time format hint (3).** Add a visually hidden `Format: {format}` description to the control's `aria-describedby`. When the consumer sets no `placeholder`, the empty and blurred control shows the resolved format as its native placeholder. Keep the `_` placeholder characters while focused for sighted users, unless Phase 0 shows they are read aloud badly. In that case mask lazily at all times and rely on the placeholder.
- **Silent clearing (4).**
  - Date/time: stop clearing an incomplete value on blur. The existing "Enter a date in the format..." validation message already covers it, so no text is lost and no events fire. Check the git history and tests for why the clearing was added before removing it.
  - Datalist `exclusive`: keep clearing, since it is documented and visible, but announce it through `_announce()`, for example "{value} is not an available option".
- **Warning (7).** When `warning` is set, add a visually hidden "Warning" prefix to the control's description, before the support text.
- **Chip input (8).** Add a visually hidden "{n} selected: a, b, c" description to the control's `aria-describedby`, kept in sync with `values`. Truncate after ten chips with "and {n} more".
- **Clear button (11).** Name it "Clear {label}" when the input has a label, falling back to "Clear".
- **Datalist (14).** Announce "{n} suggestions available" and "No suggestions" through `_announce()`, debounced about 300ms after typing stops, and only when the count changes. Do not announce on focus-open.

### Phase 3: Visual, sizing, and strings (findings 9, 10, 13, 15)

- **Forced colors (10).**
  - Color swatch: `forced-color-adjust: none`, with a visible border in `CanvasText`.
  - OTP caret: draw it with `CanvasText` (or `forced-color-adjust: none`) so it is not forced to the canvas color.
  - Readonly and disabled: add a non-background cue in forced-colors mode, for example a dashed border for readonly. Disabled uses `GrayText`.
- **Target size (9).** Resize only what Phase 0 shows failing; the likely candidates are the extra-small clear and picker buttons, to 24px. The number spinner arrows stay pointer-only: mark them `aria-hidden`, and document that the spinbutton role, arrow keys, and typing satisfy the WCAG 2.5.8 "equivalent control" exception.
- **Strings (13).**
  - Move every accessible name and validation message into a per-component constants module, so none are inline in templates.
  - Expose the interface names as attributes, such as `clear-label` and the password toggle label.
  - Defer a full localization system to a separate ADR, because it affects the whole library, not just inputs.
- **Active-descendant fallback (15).** No fallback. Cross-root `aria-activedescendant` ID references cannot resolve from the shadow root to light-DOM options. Check this against the library's supported-browser policy and document it.

### Cross-cutting

- Tests follow `CLAUDE.md`: assert on public behavior and on the control's accessible attributes, not private members. Each phase 1 and 2 item gets a `should ... when ...` test.
- The user-visible style changes in phase 3 need a `@tylertech/forge-ai` patch changeset, as `packages/forge/CLAUDE.md` requires. All phases need `@tylertech/forge` changesets.
- Update the docs pages for the inputs with an accessibility section covering the format hint, status announcements, and the string-override attributes.

## Options considered

### Fix only the findings that reproduce in Phase 0

Cheapest, but it leaves out the findings that code reading proves, such as the role conflict and the `no-spinner` role. Phase 0 prunes items that depend on assistive-technology behavior and does not gate the code-provable ones.

### Per-component announcements instead of a shared status region

Each input would own its own live region. This duplicates the chip input's existing region and makes behavior diverge. A shared region in the base class costs one element per input and gives datalist, date, and range a single place to announce through.

### Make a full localization system part of this work

Right long term, but it is a library-wide decision and would block accessibility fixes behind it. This plan only makes the strings easy to swap.

## Consequences

- Error announcements become dependable and are no longer tied to `hidden` toggling, at the cost of one extra hidden element per input.
- Behavior changes before first release: date inputs keep incomplete text, and host `aria-label` now wins over `label`. Document both.
- Datalist `exclusive` still discards user text, now with an announcement. If that proves too surprising, a later ADR can make it set an invalid state instead.
- The spinner arrows remain an undersized pointer affordance and depend on the equivalent-control exception.
- Finding 15 is accepted as a known limitation.
- To change course, write a new ADR that supersedes this one rather than editing the decision above.
