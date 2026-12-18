import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{c as t,l as n,n as r,u as i}from"./blocks-DNuhraeb.js";import{i as a,r as o}from"./react-ZJ8aMbiH.js";import{s}from"./chunk-242VQQM5-DzkfF-3Y.js";import{n as c,t as l}from"./CustomArgTypes-Djw1gZh1.js";import{a as u,c as d,i as f,l as p,n as m,o as h,r as g,s as _,t as v}from"./DateTimeField.stories-D-jKYfqS.js";function y(e){let i={a:`a`,code:`code`,em:`em`,h2:`h2`,li:`li`,p:`p`,pre:`pre`,strong:`strong`,table:`table`,tbody:`tbody`,td:`td`,th:`th`,thead:`thead`,tr:`tr`,ul:`ul`,...a(),...e.components};return(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)(t,{of:f}),`
`,(0,x.jsx)(n,{}),`
`,(0,x.jsxs)(i.p,{children:[`🧪 `,(0,x.jsx)(i.strong,{children:`Lab`}),` 🧪`]}),`
`,(0,x.jsxs)(i.p,{children:[`This component ships in `,(0,x.jsx)(i.code,{children:`@tylertech/forge-labs`}),`, Forge's experimental package. Lab is never stable: any release, including a
patch, may contain breaking changes. Pin an exact version of `,(0,x.jsx)(i.code,{children:`@tylertech/forge-labs`}),`, and expect to adapt when you upgrade. The
tag name stays the same if the component graduates to `,(0,x.jsx)(i.code,{children:`@tylertech/forge`}),`, so only the import changes.`]}),`
`,(0,x.jsxs)(i.p,{children:[`The date time field is a form-associated masked input for entering a date and time. It owns the value, validation, and form
participation, but doesn't render its own label or inputs — it slots a consumer-provided
`,(0,x.jsx)(i.a,{href:`?path=/docs/components-text-field--docs`,children:(0,x.jsx)(i.code,{children:`forge-text-field`})}),` and manages the `,(0,x.jsx)(i.code,{children:`<input>`}),` element(s) inside it. It optionally links to a
`,(0,x.jsx)(i.a,{href:`?path=/docs/components-date-time-picker--docs`,children:(0,x.jsx)(i.code,{children:`forge-date-time-picker`})}),` for calendar-driven selection. Link the two with the `,(0,x.jsx)(i.code,{children:`picker`}),`
attribute (an IDREF to a picker in the same root) or the `,(0,x.jsx)(i.code,{children:`pickerElement`}),` property.`]}),`
`,(0,x.jsxs)(i.p,{children:[`While a segment input is focused, quick keys speed up entry: `,(0,x.jsx)(i.code,{children:`n`}),` inserts `,(0,x.jsx)(i.em,{children:`now`}),` and `,(0,x.jsx)(i.code,{children:`t`}),` inserts `,(0,x.jsx)(i.em,{children:`today`}),`.`]}),`
`,(0,x.jsx)(r,{of:u}),`
`,(0,x.jsx)(i.h2,{id:`markup-contract`,children:`Markup contract`}),`
`,(0,x.jsxs)(i.p,{children:[`Slot a `,(0,x.jsx)(i.code,{children:`forge-text-field`}),` directly inside `,(0,x.jsx)(i.code,{children:`forge-date-time-field`}),`, and slot the endpoint `,(0,x.jsx)(i.code,{children:`<input>`}),` element(s) inside that text field.
The field never renders its own `,(0,x.jsx)(i.code,{children:`forge-field`}),`, label, or inputs — it reaches into the slotted text field to manage the inputs it finds:`]}),`
`,(0,x.jsx)(i.pre,{children:(0,x.jsx)(i.code,{className:`language-html`,children:`<forge-date-time-field picker="dtp" name="appointment">
  <forge-text-field>
    <label slot="label">Appointment</label>
    <input type="text" />
    <span slot="support-text">Helper text</span>
  </forge-text-field>
</forge-date-time-field>
<forge-date-time-picker id="dtp"></forge-date-time-picker>
`})}),`
`,(0,x.jsxs)(i.p,{children:[`Don't put a `,(0,x.jsx)(i.code,{children:`name`}),` on the slotted input(s) — the field submits its own value under its `,(0,x.jsx)(i.code,{children:`name`}),`, and it warns in the console if it finds
one.`]}),`
`,(0,x.jsx)(i.h2,{id:`endpoints-by-mode`,children:`Endpoints by mode`}),`
`,(0,x.jsxs)(i.p,{children:[`The field renders one `,(0,x.jsx)(i.code,{children:`<input>`}),` per endpoint. How many endpoints — and what each one captures — depends on `,(0,x.jsx)(i.code,{children:`date-mode`}),` and `,(0,x.jsx)(i.code,{children:`time-mode`}),`:`]}),`
`,(0,x.jsxs)(i.table,{children:[(0,x.jsx)(i.thead,{children:(0,x.jsxs)(i.tr,{children:[(0,x.jsx)(i.th,{children:(0,x.jsx)(i.code,{children:`date-mode`})}),(0,x.jsx)(i.th,{children:(0,x.jsx)(i.code,{children:`time-mode`})}),(0,x.jsx)(i.th,{children:`Inputs`}),(0,x.jsx)(i.th,{children:`Start format`}),(0,x.jsx)(i.th,{children:`End format`})]})}),(0,x.jsxs)(i.tbody,{children:[(0,x.jsxs)(i.tr,{children:[(0,x.jsx)(i.td,{children:(0,x.jsx)(i.code,{children:`single`})}),(0,x.jsxs)(i.td,{children:[(0,x.jsx)(i.code,{children:`single`}),` (or slots)`]}),(0,x.jsx)(i.td,{children:`1`}),(0,x.jsx)(i.td,{children:(0,x.jsx)(i.code,{children:`MM/DD/YYYY hh:mm AM`})}),(0,x.jsx)(i.td,{children:`—`})]}),(0,x.jsxs)(i.tr,{children:[(0,x.jsx)(i.td,{children:(0,x.jsx)(i.code,{children:`single`})}),(0,x.jsx)(i.td,{children:(0,x.jsx)(i.code,{children:`range`})}),(0,x.jsx)(i.td,{children:`2`}),(0,x.jsx)(i.td,{children:(0,x.jsx)(i.code,{children:`MM/DD/YYYY hh:mm AM`})}),(0,x.jsx)(i.td,{children:(0,x.jsx)(i.code,{children:`hh:mm AM`})})]}),(0,x.jsxs)(i.tr,{children:[(0,x.jsx)(i.td,{children:(0,x.jsx)(i.code,{children:`range`})}),(0,x.jsx)(i.td,{children:(0,x.jsx)(i.code,{children:`single`})}),(0,x.jsx)(i.td,{children:`2`}),(0,x.jsx)(i.td,{children:(0,x.jsx)(i.code,{children:`MM/DD/YYYY hh:mm AM`})}),(0,x.jsxs)(i.td,{children:[(0,x.jsx)(i.code,{children:`MM/DD/YYYY`}),` (shares the start time)`]})]}),(0,x.jsxs)(i.tr,{children:[(0,x.jsx)(i.td,{children:(0,x.jsx)(i.code,{children:`range`})}),(0,x.jsx)(i.td,{children:(0,x.jsx)(i.code,{children:`range`})}),(0,x.jsx)(i.td,{children:`2`}),(0,x.jsx)(i.td,{children:(0,x.jsx)(i.code,{children:`MM/DD/YYYY hh:mm AM`})}),(0,x.jsx)(i.td,{children:(0,x.jsx)(i.code,{children:`MM/DD/YYYY hh:mm AM`})})]})]})]}),`
`,(0,x.jsxs)(i.p,{children:[(0,x.jsx)(i.code,{children:`time-mode="slots"`}),` always captures a single date and time in one input; `,(0,x.jsx)(i.code,{children:`date-mode="range"`}),` is ignored (and logged as a warning) when
combined with it. If the slotted text field is missing an input for the current mode, the field warns in the console.`]}),`
`,(0,x.jsx)(r,{of:m}),`
`,(0,x.jsx)(r,{of:d}),`
`,(0,x.jsx)(r,{of:g}),`
`,(0,x.jsx)(r,{of:h}),`
`,(0,x.jsx)(i.h2,{id:`standalone-no-picker`,children:`Standalone (no picker)`}),`
`,(0,x.jsxs)(i.p,{children:[`When no `,(0,x.jsx)(i.code,{children:`picker`}),` is linked, the field renders without a calendar toggle or popover — users type the date and time directly into the
masked input(s). This is useful when you want masked, validated text entry without the popover. On blur / `,(0,x.jsx)(`kbd`,{children:`Enter`}),`, loosely-typed
entries are coerced like the picker: a two-digit year gains a century (`,(0,x.jsx)(i.code,{children:`1/2/25`}),` → `,(0,x.jsx)(i.code,{children:`01/02/2025`}),`), an hour-only time completes
(`,(0,x.jsx)(i.code,{children:`5`}),` → `,(0,x.jsx)(i.code,{children:`05:00 AM`}),`), and out-of-range parts clamp (`,(0,x.jsx)(i.code,{children:`02/30/2025`}),` → `,(0,x.jsx)(i.code,{children:`02/28/2025`}),`).`]}),`
`,(0,x.jsx)(r,{of:_}),`
`,(0,x.jsx)(i.h2,{id:`elements-the-field-manages-for-you`,children:`Elements the field manages for you`}),`
`,(0,x.jsxs)(i.p,{children:[`Inside the slotted `,(0,x.jsx)(i.code,{children:`forge-text-field`}),`, the field creates and maintains a few elements on the consumer's behalf, reusing one the consumer
already provides instead of creating a duplicate:`]}),`
`,(0,x.jsxs)(i.ul,{children:[`
`,(0,x.jsxs)(i.li,{children:[(0,x.jsx)(i.strong,{children:`Calendar toggle`}),` — a `,(0,x.jsx)(i.code,{children:`forge-icon-button[slot="end"]`}),` that opens/closes the linked picker, created only when a picker is linked. If
the text field already has one authored, the field reuses it instead of adding a second.`]}),`
`,(0,x.jsxs)(i.li,{children:[(0,x.jsx)(i.strong,{children:`Range separator`}),` — a `,(0,x.jsx)(i.code,{children:`<span data-forge-multi-input-separator>`}),` between the two endpoint inputs in a range mode. Author your own with
that attribute to customize its content (see below); the field leaves an authored one alone.`]}),`
`,(0,x.jsxs)(i.li,{children:[(0,x.jsx)(i.strong,{children:`Validation message`}),` — while the field is invalid, its `,(0,x.jsx)(i.code,{children:`validationMessage`}),` is rendered in the text field's `,(0,x.jsx)(i.code,{children:`support-text`}),` slot,
unless the consumer has slotted their own `,(0,x.jsx)(i.code,{children:`support-text`}),` element. In that case, render `,(0,x.jsx)(i.code,{children:`field.validationMessage`}),` yourself.`]}),`
`,(0,x.jsxs)(i.li,{children:[(0,x.jsx)(i.strong,{children:`Range duration`}),` — when the value is a valid range, a formatted duration (e.g. "2 hours") is rendered in the text field's
`,(0,x.jsx)(i.code,{children:`support-text-end`}),` slot, unless the consumer has slotted their own `,(0,x.jsx)(i.code,{children:`support-text-end`}),` element or set `,(0,x.jsx)(i.code,{children:`hide-duration`}),`.`]}),`
`]}),`
`,(0,x.jsx)(r,{of:v}),`
`,(0,x.jsx)(i.h2,{id:`popover-and-phone-behavior`,children:`Popover and phone behavior`}),`
`,(0,x.jsxs)(i.p,{children:[`The linked picker opens in a `,(0,x.jsx)(i.code,{children:`forge-popover`}),` anchored to the slotted text field, the same as other Forge pickers (`,(0,x.jsx)(i.code,{children:`forge-date-picker`}),`,
`,(0,x.jsx)(i.code,{children:`forge-date-range-picker`}),`, etc.), positioned per `,(0,x.jsx)(i.code,{children:`popover-placement`}),`. On phone-sized viewports the picker instead opens in its bottom
sheet, matching its own standalone behavior.`]}),`
`,(0,x.jsx)(i.h2,{id:`value-mode`,children:`Value Mode`}),`
`,(0,x.jsxs)(i.p,{children:[`The public `,(0,x.jsx)(i.code,{children:`value`}),` (and the change event's `,(0,x.jsx)(i.code,{children:`value`}),`) is shaped by `,(0,x.jsx)(i.code,{children:`value-mode`}),`:`]}),`
`,(0,x.jsxs)(i.ul,{children:[`
`,(0,x.jsxs)(i.li,{children:[(0,x.jsx)(i.code,{children:`temporal`}),` (default) — a `,(0,x.jsx)(i.code,{children:`Temporal.PlainDateTime`}),` (or a `,(0,x.jsx)(i.code,{children:`{ from, to }`}),` pair for ranges)`]}),`
`,(0,x.jsxs)(i.li,{children:[(0,x.jsx)(i.code,{children:`iso`}),` — a local ISO `,(0,x.jsx)(i.code,{children:`datetime-local`}),` string`]}),`
`,(0,x.jsxs)(i.li,{children:[(0,x.jsx)(i.code,{children:`date`}),` — a native `,(0,x.jsx)(i.code,{children:`Date`})]}),`
`]}),`
`,(0,x.jsx)(i.h2,{id:`required-parts`,children:`Required Parts`}),`
`,(0,x.jsxs)(i.p,{children:[`Use `,(0,x.jsx)(i.code,{children:`required-parts`}),` together with `,(0,x.jsx)(i.code,{children:`required`}),` to control which segments must be filled for the field to be valid: `,(0,x.jsx)(i.code,{children:`both`}),` (default),
`,(0,x.jsx)(i.code,{children:`date`}),` only, or `,(0,x.jsx)(i.code,{children:`time`}),` only.`]}),`
`,(0,x.jsx)(i.h2,{id:`slots-mode`,children:`Slots mode`}),`
`,(0,x.jsxs)(i.p,{children:[`With `,(0,x.jsx)(i.code,{children:`time-mode="slots"`}),`, the time is typed into the same input as the date rather than a separate one. If the linked picker doesn't
offer that time (checked via its `,(0,x.jsx)(i.code,{children:`isTimeSlotAvailable`}),`), the field reports itself invalid with "Choose an available time."`]}),`
`,(0,x.jsx)(i.h2,{id:`api`,children:`API`}),`
`,(0,x.jsx)(l,{}),`
`,(0,x.jsx)(i.h2,{id:`accessibility`,children:`Accessibility`}),`
`,(0,x.jsxs)(i.ul,{children:[`
`,(0,x.jsxs)(i.li,{children:[`A single-input mode is labelled by the slotted text field's `,(0,x.jsx)(i.code,{children:`<label>`}),` — no extra work needed.`]}),`
`,(0,x.jsxs)(i.li,{children:[`A two-input range mode can't share one label across both inputs, so each endpoint input gets its own `,(0,x.jsx)(i.code,{children:`aria-label`}),` ("Start date and
time" / "End date and time", or "Start date" / "End date", etc., depending on what it captures).`]}),`
`,(0,x.jsxs)(i.li,{children:[`The field host has `,(0,x.jsx)(i.code,{children:`role="group"`}),` and is named from the text field's label (or a default "Date and time") so assistive technology
announces the composite control's purpose as a whole. Author your own `,(0,x.jsx)(i.code,{children:`aria-label`}),` or `,(0,x.jsx)(i.code,{children:`aria-labelledby`}),` on the field to override this.`]}),`
`,(0,x.jsxs)(i.li,{children:[`The field is form-associated: set a `,(0,x.jsx)(i.code,{children:`name`}),` so the value is submitted with the form and validation messages are surfaced via
`,(0,x.jsx)(i.code,{children:`reportValidity()`}),`.`]}),`
`,(0,x.jsxs)(i.li,{children:[`The calendar toggle button (rendered only when a picker is linked) exposes its expanded/collapsed state via `,(0,x.jsx)(i.code,{children:`aria-expanded`}),` and
`,(0,x.jsx)(i.code,{children:`aria-haspopup`}),`.`]}),`
`]})]})}function b(e={}){let{wrapper:t}={...a(),...e.components};return t?(0,x.jsx)(t,{...e,children:(0,x.jsx)(y,{...e})}):y(e)}var x;function S(){return(S=e((()=>{x=s(),o(),i(),c(),p()})))()}S();export{b as default};