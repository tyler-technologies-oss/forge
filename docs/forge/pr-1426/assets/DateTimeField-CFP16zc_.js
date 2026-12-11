import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{i as t,r as n}from"./react-ZJ8aMbiH.js";import{a as r}from"./chunk-W22LQPXL-GAEDUBbC.js";import{c as i,l as a,n as o,u as s}from"./blocks-BruwQjVF.js";import{n as c,t as l}from"./CustomArgTypes-6XTwgmSr.js";import{a as u,c as d,i as f,l as p,n as m,o as h,r as g,s as _,t as v}from"./DateTimeField.stories-Ba5ZRDx_.js";function y(e){let n={a:`a`,code:`code`,em:`em`,h2:`h2`,li:`li`,p:`p`,pre:`pre`,strong:`strong`,table:`table`,tbody:`tbody`,td:`td`,th:`th`,thead:`thead`,tr:`tr`,ul:`ul`,...t(),...e.components};return(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)(i,{of:f}),`
`,(0,x.jsx)(a,{}),`
`,(0,x.jsxs)(n.p,{children:[`🧪 `,(0,x.jsx)(n.strong,{children:`Lab`}),` 🧪`]}),`
`,(0,x.jsxs)(n.p,{children:[`This component ships in `,(0,x.jsx)(n.code,{children:`@tylertech/forge-labs`}),`, Forge's experimental package. Lab is never stable: any release, including a
patch, may contain breaking changes. Pin an exact version of `,(0,x.jsx)(n.code,{children:`@tylertech/forge-labs`}),`, and expect to adapt when you upgrade. The
tag name stays the same if the component graduates to `,(0,x.jsx)(n.code,{children:`@tylertech/forge`}),`, so only the import changes.`]}),`
`,(0,x.jsxs)(n.p,{children:[`The date time field is a form-associated masked input for entering a date and time. It owns the value, validation, and form
participation, but doesn't render its own label or inputs — it slots a consumer-provided
`,(0,x.jsx)(n.a,{href:`?path=/docs/components-text-field--docs`,children:(0,x.jsx)(n.code,{children:`forge-text-field`})}),` and manages the `,(0,x.jsx)(n.code,{children:`<input>`}),` element(s) inside it. It optionally links to a
`,(0,x.jsx)(n.a,{href:`?path=/docs/components-date-time-picker--docs`,children:(0,x.jsx)(n.code,{children:`forge-date-time-picker`})}),` for calendar-driven selection. Link the two with the `,(0,x.jsx)(n.code,{children:`picker`}),`
attribute (an IDREF to a picker in the same root) or the `,(0,x.jsx)(n.code,{children:`pickerElement`}),` property.`]}),`
`,(0,x.jsxs)(n.p,{children:[`While a segment input is focused, quick keys speed up entry: `,(0,x.jsx)(n.code,{children:`n`}),` inserts `,(0,x.jsx)(n.em,{children:`now`}),` and `,(0,x.jsx)(n.code,{children:`t`}),` inserts `,(0,x.jsx)(n.em,{children:`today`}),`.`]}),`
`,(0,x.jsx)(o,{of:u}),`
`,(0,x.jsx)(n.h2,{id:`markup-contract`,children:`Markup contract`}),`
`,(0,x.jsxs)(n.p,{children:[`Slot a `,(0,x.jsx)(n.code,{children:`forge-text-field`}),` directly inside `,(0,x.jsx)(n.code,{children:`forge-date-time-field`}),`, and slot the endpoint `,(0,x.jsx)(n.code,{children:`<input>`}),` element(s) inside that text field.
The field never renders its own `,(0,x.jsx)(n.code,{children:`forge-field`}),`, label, or inputs — it reaches into the slotted text field to manage the inputs it finds:`]}),`
`,(0,x.jsx)(n.pre,{children:(0,x.jsx)(n.code,{className:`language-html`,children:`<forge-date-time-field picker="dtp" name="appointment">
  <forge-text-field>
    <label slot="label">Appointment</label>
    <input type="text" />
    <span slot="support-text">Helper text</span>
  </forge-text-field>
</forge-date-time-field>
<forge-date-time-picker id="dtp"></forge-date-time-picker>
`})}),`
`,(0,x.jsxs)(n.p,{children:[`Don't put a `,(0,x.jsx)(n.code,{children:`name`}),` on the slotted input(s) — the field submits its own value under its `,(0,x.jsx)(n.code,{children:`name`}),`, and it warns in the console if it finds
one.`]}),`
`,(0,x.jsx)(n.h2,{id:`endpoints-by-mode`,children:`Endpoints by mode`}),`
`,(0,x.jsxs)(n.p,{children:[`The field renders one `,(0,x.jsx)(n.code,{children:`<input>`}),` per endpoint. How many endpoints — and what each one captures — depends on `,(0,x.jsx)(n.code,{children:`date-mode`}),` and `,(0,x.jsx)(n.code,{children:`time-mode`}),`:`]}),`
`,(0,x.jsxs)(n.table,{children:[(0,x.jsx)(n.thead,{children:(0,x.jsxs)(n.tr,{children:[(0,x.jsx)(n.th,{children:(0,x.jsx)(n.code,{children:`date-mode`})}),(0,x.jsx)(n.th,{children:(0,x.jsx)(n.code,{children:`time-mode`})}),(0,x.jsx)(n.th,{children:`Inputs`}),(0,x.jsx)(n.th,{children:`Start format`}),(0,x.jsx)(n.th,{children:`End format`})]})}),(0,x.jsxs)(n.tbody,{children:[(0,x.jsxs)(n.tr,{children:[(0,x.jsx)(n.td,{children:(0,x.jsx)(n.code,{children:`single`})}),(0,x.jsxs)(n.td,{children:[(0,x.jsx)(n.code,{children:`single`}),` (or slots)`]}),(0,x.jsx)(n.td,{children:`1`}),(0,x.jsx)(n.td,{children:(0,x.jsx)(n.code,{children:`MM/DD/YYYY hh:mm AM`})}),(0,x.jsx)(n.td,{children:`—`})]}),(0,x.jsxs)(n.tr,{children:[(0,x.jsx)(n.td,{children:(0,x.jsx)(n.code,{children:`single`})}),(0,x.jsx)(n.td,{children:(0,x.jsx)(n.code,{children:`range`})}),(0,x.jsx)(n.td,{children:`2`}),(0,x.jsx)(n.td,{children:(0,x.jsx)(n.code,{children:`MM/DD/YYYY hh:mm AM`})}),(0,x.jsx)(n.td,{children:(0,x.jsx)(n.code,{children:`hh:mm AM`})})]}),(0,x.jsxs)(n.tr,{children:[(0,x.jsx)(n.td,{children:(0,x.jsx)(n.code,{children:`range`})}),(0,x.jsx)(n.td,{children:(0,x.jsx)(n.code,{children:`single`})}),(0,x.jsx)(n.td,{children:`2`}),(0,x.jsx)(n.td,{children:(0,x.jsx)(n.code,{children:`MM/DD/YYYY hh:mm AM`})}),(0,x.jsxs)(n.td,{children:[(0,x.jsx)(n.code,{children:`MM/DD/YYYY`}),` (shares the start time)`]})]}),(0,x.jsxs)(n.tr,{children:[(0,x.jsx)(n.td,{children:(0,x.jsx)(n.code,{children:`range`})}),(0,x.jsx)(n.td,{children:(0,x.jsx)(n.code,{children:`range`})}),(0,x.jsx)(n.td,{children:`2`}),(0,x.jsx)(n.td,{children:(0,x.jsx)(n.code,{children:`MM/DD/YYYY hh:mm AM`})}),(0,x.jsx)(n.td,{children:(0,x.jsx)(n.code,{children:`MM/DD/YYYY hh:mm AM`})})]})]})]}),`
`,(0,x.jsxs)(n.p,{children:[(0,x.jsx)(n.code,{children:`time-mode="slots"`}),` always captures a single date and time in one input; `,(0,x.jsx)(n.code,{children:`date-mode="range"`}),` is ignored (and logged as a warning) when
combined with it. If the slotted text field is missing an input for the current mode, the field warns in the console.`]}),`
`,(0,x.jsx)(o,{of:m}),`
`,(0,x.jsx)(o,{of:d}),`
`,(0,x.jsx)(o,{of:g}),`
`,(0,x.jsx)(o,{of:h}),`
`,(0,x.jsx)(n.h2,{id:`standalone-no-picker`,children:`Standalone (no picker)`}),`
`,(0,x.jsxs)(n.p,{children:[`When no `,(0,x.jsx)(n.code,{children:`picker`}),` is linked, the field renders without a calendar toggle or popover — users type the date and time directly into the
masked input(s). This is useful when you want masked, validated text entry without the popover. On blur / `,(0,x.jsx)(`kbd`,{children:`Enter`}),`, loosely-typed
entries are coerced like the picker: a two-digit year gains a century (`,(0,x.jsx)(n.code,{children:`1/2/25`}),` → `,(0,x.jsx)(n.code,{children:`01/02/2025`}),`), an hour-only time completes
(`,(0,x.jsx)(n.code,{children:`5`}),` → `,(0,x.jsx)(n.code,{children:`05:00 AM`}),`), and out-of-range parts clamp (`,(0,x.jsx)(n.code,{children:`02/30/2025`}),` → `,(0,x.jsx)(n.code,{children:`02/28/2025`}),`).`]}),`
`,(0,x.jsx)(o,{of:_}),`
`,(0,x.jsx)(n.h2,{id:`elements-the-field-manages-for-you`,children:`Elements the field manages for you`}),`
`,(0,x.jsxs)(n.p,{children:[`Inside the slotted `,(0,x.jsx)(n.code,{children:`forge-text-field`}),`, the field creates and maintains a few elements on the consumer's behalf, reusing one the consumer
already provides instead of creating a duplicate:`]}),`
`,(0,x.jsxs)(n.ul,{children:[`
`,(0,x.jsxs)(n.li,{children:[(0,x.jsx)(n.strong,{children:`Calendar toggle`}),` — a `,(0,x.jsx)(n.code,{children:`forge-icon-button[slot="end"]`}),` that opens/closes the linked picker, created only when a picker is linked. If
the text field already has one authored, the field reuses it instead of adding a second.`]}),`
`,(0,x.jsxs)(n.li,{children:[(0,x.jsx)(n.strong,{children:`Range separator`}),` — a `,(0,x.jsx)(n.code,{children:`<span data-forge-multi-input-separator>`}),` between the two endpoint inputs in a range mode. Author your own with
that attribute to customize its content (see below); the field leaves an authored one alone.`]}),`
`,(0,x.jsxs)(n.li,{children:[(0,x.jsx)(n.strong,{children:`Validation message`}),` — while the field is invalid, its `,(0,x.jsx)(n.code,{children:`validationMessage`}),` is rendered in the text field's `,(0,x.jsx)(n.code,{children:`support-text`}),` slot,
unless the consumer has slotted their own `,(0,x.jsx)(n.code,{children:`support-text`}),` element. In that case, render `,(0,x.jsx)(n.code,{children:`field.validationMessage`}),` yourself.`]}),`
`,(0,x.jsxs)(n.li,{children:[(0,x.jsx)(n.strong,{children:`Range duration`}),` — when the value is a valid range, a formatted duration (e.g. "2 hours") is rendered in the text field's
`,(0,x.jsx)(n.code,{children:`support-text-end`}),` slot, unless the consumer has slotted their own `,(0,x.jsx)(n.code,{children:`support-text-end`}),` element or set `,(0,x.jsx)(n.code,{children:`hide-duration`}),`.`]}),`
`]}),`
`,(0,x.jsx)(o,{of:v}),`
`,(0,x.jsx)(n.h2,{id:`popover-and-phone-behavior`,children:`Popover and phone behavior`}),`
`,(0,x.jsxs)(n.p,{children:[`The linked picker opens in a `,(0,x.jsx)(n.code,{children:`forge-popover`}),` anchored to the slotted text field, the same as other Forge pickers (`,(0,x.jsx)(n.code,{children:`forge-date-picker`}),`,
`,(0,x.jsx)(n.code,{children:`forge-date-range-picker`}),`, etc.), positioned per `,(0,x.jsx)(n.code,{children:`popover-placement`}),`. On phone-sized viewports the picker instead opens in its bottom
sheet, matching its own standalone behavior.`]}),`
`,(0,x.jsx)(n.h2,{id:`value-mode`,children:`Value Mode`}),`
`,(0,x.jsxs)(n.p,{children:[`The public `,(0,x.jsx)(n.code,{children:`value`}),` (and the change event's `,(0,x.jsx)(n.code,{children:`value`}),`) is shaped by `,(0,x.jsx)(n.code,{children:`value-mode`}),`:`]}),`
`,(0,x.jsxs)(n.ul,{children:[`
`,(0,x.jsxs)(n.li,{children:[(0,x.jsx)(n.code,{children:`temporal`}),` (default) — a `,(0,x.jsx)(n.code,{children:`Temporal.PlainDateTime`}),` (or a `,(0,x.jsx)(n.code,{children:`{ from, to }`}),` pair for ranges)`]}),`
`,(0,x.jsxs)(n.li,{children:[(0,x.jsx)(n.code,{children:`iso`}),` — a local ISO `,(0,x.jsx)(n.code,{children:`datetime-local`}),` string`]}),`
`,(0,x.jsxs)(n.li,{children:[(0,x.jsx)(n.code,{children:`date`}),` — a native `,(0,x.jsx)(n.code,{children:`Date`})]}),`
`]}),`
`,(0,x.jsx)(n.h2,{id:`required-parts`,children:`Required Parts`}),`
`,(0,x.jsxs)(n.p,{children:[`Use `,(0,x.jsx)(n.code,{children:`required-parts`}),` together with `,(0,x.jsx)(n.code,{children:`required`}),` to control which segments must be filled for the field to be valid: `,(0,x.jsx)(n.code,{children:`both`}),` (default),
`,(0,x.jsx)(n.code,{children:`date`}),` only, or `,(0,x.jsx)(n.code,{children:`time`}),` only.`]}),`
`,(0,x.jsx)(n.h2,{id:`slots-mode`,children:`Slots mode`}),`
`,(0,x.jsxs)(n.p,{children:[`With `,(0,x.jsx)(n.code,{children:`time-mode="slots"`}),`, the time is typed into the same input as the date rather than a separate one. If the linked picker doesn't
offer that time (checked via its `,(0,x.jsx)(n.code,{children:`isTimeSlotAvailable`}),`), the field reports itself invalid with "Choose an available time."`]}),`
`,(0,x.jsx)(n.h2,{id:`api`,children:`API`}),`
`,(0,x.jsx)(l,{}),`
`,(0,x.jsx)(n.h2,{id:`accessibility`,children:`Accessibility`}),`
`,(0,x.jsxs)(n.ul,{children:[`
`,(0,x.jsxs)(n.li,{children:[`A single-input mode is labelled by the slotted text field's `,(0,x.jsx)(n.code,{children:`<label>`}),` — no extra work needed.`]}),`
`,(0,x.jsxs)(n.li,{children:[`A two-input range mode can't share one label across both inputs, so each endpoint input gets its own `,(0,x.jsx)(n.code,{children:`aria-label`}),` ("Start date and
time" / "End date and time", or "Start date" / "End date", etc., depending on what it captures).`]}),`
`,(0,x.jsxs)(n.li,{children:[`The field host has `,(0,x.jsx)(n.code,{children:`role="group"`}),` and is named from the text field's label (or a default "Date and time") so assistive technology
announces the composite control's purpose as a whole. Author your own `,(0,x.jsx)(n.code,{children:`aria-label`}),` or `,(0,x.jsx)(n.code,{children:`aria-labelledby`}),` on the field to override this.`]}),`
`,(0,x.jsxs)(n.li,{children:[`The field is form-associated: set a `,(0,x.jsx)(n.code,{children:`name`}),` so the value is submitted with the form and validation messages are surfaced via
`,(0,x.jsx)(n.code,{children:`reportValidity()`}),`.`]}),`
`,(0,x.jsxs)(n.li,{children:[`The calendar toggle button (rendered only when a picker is linked) exposes its expanded/collapsed state via `,(0,x.jsx)(n.code,{children:`aria-expanded`}),` and
`,(0,x.jsx)(n.code,{children:`aria-haspopup`}),`.`]}),`
`]})]})}function b(e={}){let{wrapper:n}={...t(),...e.components};return n?(0,x.jsx)(n,{...e,children:(0,x.jsx)(y,{...e})}):y(e)}var x;function S(){return(S=e((()=>{x=r(),n(),s(),c(),p()})))()}S();export{b as default};