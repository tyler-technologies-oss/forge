import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{i as t,r as n}from"./react-ZJ8aMbiH.js";import{a as r}from"./chunk-W22LQPXL-GAEDUBbC.js";import{c as i,l as a,n as o,u as s}from"./blocks-BYhyJEu4.js";import{n as c,t as l}from"./CustomArgTypes-34JAKfEG.js";import{a as u,c as d,i as f,n as p,o as m,r as h,s as g,t as _}from"./DateTimePicker.stories-BaOAbmRQ.js";function v(e){let n={a:`a`,code:`code`,h2:`h2`,li:`li`,p:`p`,strong:`strong`,ul:`ul`,...t(),...e.components};return(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)(i,{of:p}),`
`,(0,b.jsx)(a,{}),`
`,(0,b.jsxs)(n.p,{children:[`🧪 `,(0,b.jsx)(n.strong,{children:`Lab`}),` 🧪`]}),`
`,(0,b.jsxs)(n.p,{children:[`This component ships in `,(0,b.jsx)(n.code,{children:`@tylertech/forge-labs`}),`, Forge's experimental package. Lab is never stable: any release, including a
patch, may contain breaking changes. Pin an exact version of `,(0,b.jsx)(n.code,{children:`@tylertech/forge-labs`}),`, and expect to adapt when you upgrade. The
tag name stays the same if the component graduates to `,(0,b.jsx)(n.code,{children:`@tylertech/forge`}),`, so only the import changes.`]}),`
`,(0,b.jsxs)(n.p,{children:[`The date time picker is a composite that combines a calendar with a time-picking UI so users can choose a date and a
time together. It can pick a single date+time, a time range, a set of bookable time slots, or a full date range, and it emits a
single value shaped by the `,(0,b.jsx)(n.code,{children:`value-mode`}),` attribute (a `,(0,b.jsx)(n.code,{children:`Temporal.PlainDateTime`}),`, an ISO string, or a `,(0,b.jsx)(n.code,{children:`Date`}),`).`]}),`
`,(0,b.jsx)(o,{of:h}),`
`,(0,b.jsx)(n.h2,{id:`time-slots`,children:`Time Slots`}),`
`,(0,b.jsxs)(n.p,{children:[`Set `,(0,b.jsx)(n.code,{children:`time-mode="slots"`}),` to render a list of bookable time pills generated from `,(0,b.jsx)(n.code,{children:`min-time`}),`, `,(0,b.jsx)(n.code,{children:`max-time`}),`, and `,(0,b.jsx)(n.code,{children:`step`}),`. This is the
booking-style mode: the user picks a date, then taps an available slot. Pair it with the `,(0,b.jsx)(n.code,{children:`time-label`}),` and footer slots to build a
"pick a meeting time" experience.`]}),`
`,(0,b.jsx)(o,{of:m}),`
`,(0,b.jsx)(n.h2,{id:`time-range`,children:`Time Range`}),`
`,(0,b.jsxs)(n.p,{children:[`Set `,(0,b.jsx)(n.code,{children:`time-mode="range"`}),` to capture a start and end time on a single date. Use `,(0,b.jsx)(n.code,{children:`from-label`}),` and `,(0,b.jsx)(n.code,{children:`to-label`}),` to caption the two time
inputs. The picker validates that the end is after the start and surfaces the selected duration.`]}),`
`,(0,b.jsx)(o,{of:u}),`
`,(0,b.jsx)(n.h2,{id:`date-range`,children:`Date Range`}),`
`,(0,b.jsxs)(n.p,{children:[`Set `,(0,b.jsx)(n.code,{children:`date-mode="range"`}),` to let users select a start and end date on the calendar. A quick-range sidebar offers shortcuts such as
Today, This Week, Next 7 Days, and This Month; add `,(0,b.jsx)(n.code,{children:`no-presets`}),` to hide it. Combine with `,(0,b.jsx)(n.code,{children:`time-mode="range"`}),` to capture a full
date+time range.`]}),`
`,(0,b.jsx)(o,{of:_}),`
`,(0,b.jsx)(n.h2,{id:`summary-panel`,children:`Summary Panel`}),`
`,(0,b.jsxs)(n.p,{children:[`Enable the `,(0,b.jsx)(n.code,{children:`summary`}),` attribute to show a primary-colored side panel that echoes the current selection. It is useful for confirming
the choice in a scheduling flow and can be themed with the `,(0,b.jsx)(n.code,{children:`--forge-date-time-picker-summary-*`}),` custom properties.`]}),`
`,(0,b.jsx)(o,{of:f}),`
`,(0,b.jsx)(n.h2,{id:`orientation`,children:`Orientation`}),`
`,(0,b.jsxs)(n.p,{children:[`By default the layout adapts to the available space (`,(0,b.jsx)(n.code,{children:`orientation="auto"`}),`). Force a stacked layout with `,(0,b.jsx)(n.code,{children:`orientation="vertical"`}),` or a
side-by-side calendar/time layout with `,(0,b.jsx)(n.code,{children:`orientation="horizontal"`}),`.`]}),`
`,(0,b.jsx)(o,{of:g}),`
`,(0,b.jsx)(n.h2,{id:`with-a-date-time-field`,children:`With a date time field`}),`
`,(0,b.jsxs)(n.p,{children:[`Pair the picker with a `,(0,b.jsx)(n.a,{href:`?path=/docs/components-date-time-field--docs`,children:(0,b.jsx)(n.code,{children:`forge-date-time-field`})}),` by setting the field's `,(0,b.jsx)(n.code,{children:`picker`}),` attribute
to the picker's `,(0,b.jsx)(n.code,{children:`id`}),`. The field then hosts the picker in a `,(0,b.jsx)(n.code,{children:`forge-popover`}),` anchored to its text field, and selections are committed to
the field as soon as they are made. On phone-sized viewports (599px and narrower) the anchored picker opens as a full-height
`,(0,b.jsx)(n.code,{children:`forge-bottom-sheet`}),` with a horizontal preset rail, a single calendar, and stacked time inputs.`]}),`
`,(0,b.jsx)(n.h2,{id:`api`,children:`API`}),`
`,(0,b.jsx)(l,{}),`
`,(0,b.jsx)(n.h2,{id:`accessibility`,children:`Accessibility`}),`
`,(0,b.jsxs)(n.ul,{children:[`
`,(0,b.jsx)(n.li,{children:`The embedded calendar and time inputs are fully keyboard navigable; ensure the surrounding flow announces the current selection.`}),`
`,(0,b.jsxs)(n.li,{children:[`In `,(0,b.jsx)(n.code,{children:`slots`}),` mode the time pills form a listbox — selection state is announced and the live region reports the chosen slot and
duration.`]}),`
`,(0,b.jsxs)(n.li,{children:[`When using the `,(0,b.jsx)(n.code,{children:`summary`}),` panel, treat it as a visual aid; the authoritative value is still announced through the inputs.`]}),`
`,(0,b.jsxs)(n.li,{children:[`Provide a `,(0,b.jsx)(n.code,{children:`name`}),` when participating in a form so the value is associated with a label and submitted correctly.`]}),`
`]})]})}function y(e={}){let{wrapper:n}={...t(),...e.components};return n?(0,b.jsx)(n,{...e,children:(0,b.jsx)(v,{...e})}):v(e)}var b;function x(){return(x=e((()=>{b=r(),n(),s(),c(),d()})))()}x();export{y as default};