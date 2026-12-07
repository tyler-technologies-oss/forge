import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{i as t,r as n}from"./react-ZJ8aMbiH.js";import{a as r}from"./chunk-W22LQPXL-GAEDUBbC.js";import{c as i,l as a,n as o,u as s}from"./blocks-DF6TFus3.js";import{n as c,t as l}from"./CustomArgTypes-BYE_pUzS.js";import{A as u,C as d,D as f,E as p,F as m,I as h,M as g,N as _,O as v,P as y,S as b,T as x,_ as S,a as C,b as w,c as T,d as E,f as D,g as O,h as k,i as A,j,k as M,l as N,m as P,n as F,o as I,p as L,r as R,s as z,t as B,u as V,v as H,w as U,x as W,y as G}from"./DataTable.stories-DqM-hfsc.js";function K(e){let n={a:`a`,code:`code`,h2:`h2`,h3:`h3`,li:`li`,ol:`ol`,p:`p`,pre:`pre`,strong:`strong`,table:`table`,tbody:`tbody`,td:`td`,th:`th`,thead:`thead`,tr:`tr`,ul:`ul`,...t(),...e.components};return(0,J.jsxs)(J.Fragment,{children:[(0,J.jsx)(i,{of:V}),`
`,(0,J.jsx)(a,{}),`
`,(0,J.jsx)(n.p,{children:`The Data Table component provides a powerful and flexible way to display and interact with tabular data.
It supports features such as sorting, filtering, column resizing and reordering, row selection, and more.`}),`
`,(0,J.jsx)(n.h2,{id:`features`,children:`Features`}),`
`,(0,J.jsxs)(n.ul,{children:[`
`,(0,J.jsxs)(n.li,{children:[(0,J.jsx)(n.strong,{children:`Sorting`}),`: Click on column headers to sort data`]}),`
`,(0,J.jsxs)(n.li,{children:[(0,J.jsx)(n.strong,{children:`Filtering`}),`: Apply filters to columns to narrow down displayed data`]}),`
`,(0,J.jsxs)(n.li,{children:[(0,J.jsx)(n.strong,{children:`Resizing`}),`: Adjust column widths by dragging column dividers`]}),`
`,(0,J.jsxs)(n.li,{children:[(0,J.jsx)(n.strong,{children:`Reordering`}),`: Drag and drop columns to rearrange them`]}),`
`,(0,J.jsxs)(n.li,{children:[(0,J.jsx)(n.strong,{children:`Row Selection`}),`: Select single or multiple rows`]}),`
`,(0,J.jsxs)(n.li,{children:[(0,J.jsx)(n.strong,{children:`Row Clicking`}),`: Click anywhere on a row to select it, expand it, or run its default action`]}),`
`,(0,J.jsxs)(n.li,{children:[(0,J.jsx)(n.strong,{children:`Toolbar`}),`: Show and hide columns, export to CSV, print, and toggle filtering or row selection`]}),`
`,(0,J.jsxs)(n.li,{children:[(0,J.jsx)(n.strong,{children:`Column Menu`}),`: Right-click a header, or use its menu button, for the actions the table offers for that column: sort, move, pin, group, hide, fit content and rename. Each is opt-in: `,(0,J.jsx)(n.code,{children:`sortable`}),` and `,(0,J.jsx)(n.code,{children:`reorderable`}),` on the table, and `,(0,J.jsx)(n.code,{children:`hideable`}),`, `,(0,J.jsx)(n.code,{children:`pinnable`}),`, `,(0,J.jsx)(n.code,{children:`groupable`}),`, `,(0,J.jsx)(n.code,{children:`renamable`}),` and `,(0,J.jsx)(n.code,{children:`resizable`}),` on the table for every column or on a column (a column's own setting wins). A column with nothing to offer has no menu`]}),`
`,(0,J.jsxs)(n.li,{children:[(0,J.jsx)(n.strong,{children:`Column Visibility`}),`: Hide and show columns from the column menu or the toolbar, or control visibility programmatically`]}),`
`,(0,J.jsxs)(n.li,{children:[(0,J.jsx)(n.strong,{children:`Cell Templates`}),`: Render badges, links, meters, ratings, action buttons, inputs, or your own content in a cell`]}),`
`,(0,J.jsxs)(n.li,{children:[(0,J.jsx)(n.strong,{children:`Aggregation`}),`: Show sums, averages, counts, ranges, or custom results in a footer`]}),`
`,(0,J.jsxs)(n.li,{children:[(0,J.jsx)(n.strong,{children:`Row Grouping`}),`: Group rows by one or more columns, with group totals and a checkbox that selects a whole group`]}),`
`,(0,J.jsxs)(n.li,{children:[(0,J.jsx)(n.strong,{children:`Column Renaming`}),`: Let users rename column headers`]}),`
`,(0,J.jsxs)(n.li,{children:[(0,J.jsx)(n.strong,{children:`Formatters`}),`: Format numbers, currency, and dates, or transform values with a function accessor`]}),`
`,(0,J.jsxs)(n.li,{children:[(0,J.jsx)(n.strong,{children:`Styling Options`}),`: Apply various styling options like striped rows, hover effects, and more`]}),`
`,(0,J.jsxs)(n.li,{children:[(0,J.jsx)(n.strong,{children:`Virtualization`}),`: Efficiently handle large datasets with row virtualization for improved performance`]}),`
`,(0,J.jsxs)(n.li,{children:[(0,J.jsx)(n.strong,{children:`Fixed Headers`}),`: Keep column headers visible while scrolling through large datasets`]}),`
`]}),`
`,(0,J.jsx)(n.h2,{id:`basic-usage`,children:`Basic Usage`}),`
`,(0,J.jsx)(o,{of:C}),`
`,(0,J.jsx)(n.h2,{id:`interactive-table`,children:`Interactive Table`}),`
`,(0,J.jsx)(n.p,{children:`This example showcases a fully interactive table with sorting, filtering, resizing, and row selection enabled:`}),`
`,(0,J.jsx)(o,{of:w}),`
`,(0,J.jsx)(n.h2,{id:`toolbar`,children:`Toolbar`}),`
`,(0,J.jsxs)(n.p,{children:[`Add a `,(0,J.jsx)(n.code,{children:`forge-data-table-toolbar`}),` above the table and connect it by setting `,(0,J.jsx)(n.code,{children:`table`}),` to the id of the data table.
The `,(0,J.jsx)(n.code,{children:`features`}),` attribute picks the icon buttons to show: `,(0,J.jsx)(n.code,{children:`columns`}),` (show and hide columns), `,(0,J.jsx)(n.code,{children:`export`}),` (download as CSV),
`,(0,J.jsx)(n.code,{children:`filter`}),` (toggle column filters), `,(0,J.jsx)(n.code,{children:`print`}),`, and `,(0,J.jsx)(n.code,{children:`select`}),` (toggle row selection). Use the `,(0,J.jsx)(n.code,{children:`title`}),` slot for the table's title.`]}),`
`,(0,J.jsx)(o,{of:y}),`
`,(0,J.jsx)(n.h2,{id:`sortable-table`,children:`Sortable Table`}),`
`,(0,J.jsx)(n.p,{children:`Enable sorting by clicking on column headers:`}),`
`,(0,J.jsx)(o,{of:u}),`
`,(0,J.jsx)(n.h2,{id:`row-selection`,children:`Row Selection`}),`
`,(0,J.jsx)(n.p,{children:`Enable row selection with checkbox column:`}),`
`,(0,J.jsx)(o,{of:v}),`
`,(0,J.jsx)(n.h2,{id:`row-clicking`,children:`Row Clicking`}),`
`,(0,J.jsxs)(n.p,{children:[`Set `,(0,J.jsx)(n.code,{children:`allow-row-click`}),` to let users click anywhere on a row instead of aiming for a checkbox, a toggle or a button. A row is only clickable when
there is something for the click to do, so it only gets the clickable styles and click handling when it:`]}),`
`,(0,J.jsxs)(n.ol,{children:[`
`,(0,J.jsxs)(n.li,{children:[`contains an element with a `,(0,J.jsx)(n.code,{children:`forge-default-action`}),` attribute,`]}),`
`,(0,J.jsxs)(n.li,{children:[`can be selected (`,(0,J.jsx)(n.code,{children:`rowSelection`}),` is `,(0,J.jsx)(n.code,{children:`single`}),` or `,(0,J.jsx)(n.code,{children:`multiple`}),`), or`]}),`
`,(0,J.jsx)(n.li,{children:`can be expanded (it has sub rows, a detail or slotted detail content).`}),`
`]}),`
`,(0,J.jsxs)(n.p,{children:[`Clicking a clickable row dispatches `,(0,J.jsx)(n.code,{children:`forge-data-table-row-click`}),` (detail: `,(0,J.jsx)(n.code,{children:`data`}),` and `,(0,J.jsx)(n.code,{children:`index`}),`), then does the first of these that applies:`]}),`
`,(0,J.jsxs)(n.ol,{children:[`
`,(0,J.jsxs)(n.li,{children:[`Clicks the element with `,(0,J.jsx)(n.code,{children:`forge-default-action`}),`.`]}),`
`,(0,J.jsx)(n.li,{children:`Selects the row, or deselects it when it is already selected.`}),`
`,(0,J.jsx)(n.li,{children:`Expands the row, or collapses it when it is already expanded.`}),`
`]}),`
`,(0,J.jsx)(n.p,{children:`Rows that match none of the above, and group rows, get no pointer cursor, no state layer and no event.
Clickable rows show a Forge state layer, which is CSS only, when hovered or pressed.`}),`
`,(0,J.jsx)(o,{of:p}),`
`,(0,J.jsx)(o,{of:x}),`
`,(0,J.jsx)(n.h3,{id:`default-action`,children:`Default action`}),`
`,(0,J.jsxs)(n.p,{children:[`Add a `,(0,J.jsx)(n.code,{children:`forge-default-action`}),` attribute to the element in a row that should run when the row is clicked, such as a link to the record or an edit button.
It can be in a `,(0,J.jsx)(n.code,{children:`cell`}),` function's content or in content slotted into a cell with `,(0,J.jsx)(n.code,{children:`useTemplateSlot`}),`. If a row has more than one, the first one is used.
It takes precedence over selecting and expanding the row.`]}),`
`,(0,J.jsx)(n.pre,{children:(0,J.jsx)(n.code,{className:`language-ts`,children:`const columns: ColumnDef<Employee>[] = [
  {
    header: 'Name',
    accessor: 'name',
    cell: ({ row }) => html\`<a href=\${\`/employees/\${row.original.id}\`} forge-default-action>\${row.original.name}</a>\`
  }
];
`})}),`
`,(0,J.jsxs)(n.p,{children:[`For action buttons, set `,(0,J.jsx)(n.code,{children:`defaultAction`}),` on a button config of `,(0,J.jsx)(n.code,{children:`actionCell()`}),` instead (see `,(0,J.jsx)(n.a,{href:`#actions`,children:`Actions`}),`).`]}),`
`,(0,J.jsx)(o,{of:F}),`
`,(0,J.jsx)(n.h3,{id:`accessibility`,children:`Accessibility`}),`
`,(0,J.jsxs)(n.p,{children:[`A clicked row is a convenience for pointer users. The row itself is not focusable and has no role, so every action it triggers must also be reachable
by keyboard and screen reader: the selection checkbox, the expand toggle, and the element with `,(0,J.jsx)(n.code,{children:`forge-default-action`}),`. Make sure that element is a
real control, such as a link or a button, with an accessible name.`]}),`
`,(0,J.jsxs)(n.p,{children:[`Clicks that land on interactive content in a row (links, buttons, form controls, checkboxes) are left to that content and do not trigger the row click.
Set `,(0,J.jsx)(n.code,{children:`stopRowClickPropagation`}),` on a column to also ignore clicks anywhere in its cells.`]}),`
`,(0,J.jsx)(n.h2,{id:`column-visibility`,children:`Column Visibility`}),`
`,(0,J.jsx)(n.p,{children:`Right-click any column header to open the column visibility menu. This example hides a column by default and prevents another column from being hidden:`}),`
`,(0,J.jsx)(o,{of:z}),`
`,(0,J.jsx)(n.h2,{id:`compact-and-bordered-table`,children:`Compact and Bordered Table`}),`
`,(0,J.jsx)(n.p,{children:`Apply compact and bordered styling for a denser, more defined table:`}),`
`,(0,J.jsx)(o,{of:T}),`
`,(0,J.jsx)(n.h2,{id:`expandable-rows`,children:`Expandable Rows`}),`
`,(0,J.jsxs)(n.p,{children:[`A toggle column is added while at least one loaded row can expand. Set `,(0,J.jsx)(n.code,{children:`always-show-expander-column`}),` to keep the column when none of the loaded rows can, so the table layout does not shift as data loads. Expanding a row shows its content in a full-width row below it. A row can expand when:`]}),`
`,(0,J.jsxs)(n.ul,{children:[`
`,(0,J.jsxs)(n.li,{children:[(0,J.jsx)(n.code,{children:`getSubRows`}),` returns sub rows for it. It expands to show them.`]}),`
`,(0,J.jsxs)(n.li,{children:[(0,J.jsx)(n.code,{children:`getRowHasDetail`}),` returns `,(0,J.jsx)(n.code,{children:`true`}),` for it. It expands to show its detail, which is the element returned by `,(0,J.jsx)(n.code,{children:`getRowDetail`}),`, or, when `,(0,J.jsx)(n.code,{children:`getRowDetail`}),` is not set, the content in the row's slot.`]}),`
`,(0,J.jsxs)(n.li,{children:[`It has content in its `,(0,J.jsx)(n.code,{children:`expanded:row-<id>`}),` slot, whatever `,(0,J.jsx)(n.code,{children:`getRowHasDetail`}),` returns for it.`]}),`
`]}),`
`,(0,J.jsxs)(n.p,{children:[`Rows that cannot expand have no toggle. Double-clicking a row that can expand, or clicking it when `,(0,J.jsx)(n.code,{children:`allowRowClick`}),` is set, toggles it too.`]}),`
`,(0,J.jsx)(o,{of:S}),`
`,(0,J.jsx)(n.h3,{id:`sub-rows`,children:`Sub rows`}),`
`,(0,J.jsxs)(n.p,{children:[`Set `,(0,J.jsx)(n.code,{children:`getSubRows`}),` to return the child rows of a row, or `,(0,J.jsx)(n.code,{children:`undefined`}),` when it has none. The sub rows are rendered as ordinary rows, right after their parent.`]}),`
`,(0,J.jsx)(o,{of:_}),`
`,(0,J.jsx)(n.h3,{id:`detail-rows`,children:`Detail rows`}),`
`,(0,J.jsxs)(n.p,{children:[`Set `,(0,J.jsx)(n.code,{children:`getRowHasDetail`}),` to choose which rows have a detail, and `,(0,J.jsx)(n.code,{children:`getRowDetail`}),` to create its content. `,(0,J.jsx)(n.code,{children:`getRowDetail`}),` returns an element, and is called once each time the row is expanded rather than on every render.`]}),`
`,(0,J.jsx)(o,{of:E}),`
`,(0,J.jsx)(n.p,{children:`A row can have both sub rows and a detail. The detail row comes first, followed by the sub rows.`}),`
`,(0,J.jsx)(n.h3,{id:`detail-rows-in-slots`,children:`Detail rows in slots`}),`
`,(0,J.jsxs)(n.p,{children:[`To write the content as markup instead, put it in the `,(0,J.jsx)(n.code,{children:`expanded:row-<id>`}),` slot of the table. `,(0,J.jsx)(n.code,{children:`<id>`}),` is the id of the row, which is its index in the data unless the table uses another row id. The slotted element stays in your own DOM, so your styles, templates and event listeners apply to it.`]}),`
`,(0,J.jsx)(o,{of:L}),`
`,(0,J.jsxs)(n.p,{children:[`Slotted content and `,(0,J.jsx)(n.code,{children:`getRowDetail`}),` can be combined. A row with slotted content expands even when `,(0,J.jsx)(n.code,{children:`getRowHasDetail`}),` is `,(0,J.jsx)(n.code,{children:`false`}),` for it, or when it does not have one at all, and the table adds and removes toggles as slotted content comes and goes. When a row has both, `,(0,J.jsx)(n.code,{children:`getRowDetail`}),` wins.`]}),`
`,(0,J.jsx)(o,{of:D}),`
`,(0,J.jsxs)(n.p,{children:[`Detail rows are not rendered when `,(0,J.jsx)(n.code,{children:`virtualized`}),` is set.`]}),`
`,(0,J.jsx)(n.h2,{id:`slotted-cells`,children:`Slotted Cells`}),`
`,(0,J.jsxs)(n.p,{children:[`To write the content of a cell as markup, put an element in the `,(0,J.jsx)(n.code,{children:`col-<id>:row-<id>`}),` slot of the table, where `,(0,J.jsx)(n.code,{children:`<id>`}),` is the id of the column and then the id of the row (its index in the data unless the table uses another row id). The slotted element stays in your own DOM, so your styles, templates and event listeners apply to it.`]}),`
`,(0,J.jsx)(n.pre,{children:(0,J.jsx)(n.code,{className:`language-html`,children:`<forge-data-table>
  <forge-button slot="col-actions:row-0">Edit</forge-button>
</forge-data-table>
`})}),`
`,(0,J.jsxs)(n.p,{children:[`A cell with slotted content shows it instead of its value, and shows its value again when the content is removed. Slotted content also takes precedence over what the column renders, including columns that set `,(0,J.jsx)(n.code,{children:`useTemplateSlot`}),` or a `,(0,J.jsx)(n.code,{children:`cell`}),` function. Group rows do not show slotted cells.`]}),`
`,(0,J.jsx)(n.h2,{id:`virtualized-table`,children:`Virtualized Table`}),`
`,(0,J.jsx)(n.p,{children:`Enable row virtualization for efficiently handling large datasets with improved performance:`}),`
`,(0,J.jsx)(o,{of:m}),`
`,(0,J.jsx)(n.h2,{id:`sticky-header`,children:`Sticky Header`}),`
`,(0,J.jsxs)(n.p,{children:[`Set `,(0,J.jsx)(n.code,{children:`sticky-header`}),` to keep the column headers visible while scrolling through large datasets:`]}),`
`,(0,J.jsx)(o,{of:g}),`
`,(0,J.jsx)(n.h2,{id:`sticky-footer`,children:`Sticky Footer`}),`
`,(0,J.jsxs)(n.p,{children:[`Set `,(0,J.jsx)(n.code,{children:`sticky-footer`}),` to keep the footer row visible while scrolling. It only applies when a column defines a `,(0,J.jsx)(n.code,{children:`footer`}),`:`]}),`
`,(0,J.jsx)(o,{of:j}),`
`,(0,J.jsx)(n.h2,{id:`cell-templates`,children:`Cell Templates`}),`
`,(0,J.jsxs)(n.p,{children:[`By default a cell shows its value as text. Set a column's `,(0,J.jsx)(n.code,{children:`cell`}),` to change how the cell renders. The package exports helpers
that create common cell functions, and you can write your own. Each example below shows its column definitions under `,(0,J.jsx)(n.strong,{children:`Show code`}),`.`]}),`
`,(0,J.jsx)(n.h3,{id:`badge`,children:`Badge`}),`
`,(0,J.jsx)(o,{of:A}),`
`,(0,J.jsx)(n.h3,{id:`link`,children:`Link`}),`
`,(0,J.jsx)(o,{of:W}),`
`,(0,J.jsx)(n.h3,{id:`meter`,children:`Meter`}),`
`,(0,J.jsx)(o,{of:b}),`
`,(0,J.jsx)(n.h3,{id:`rating`,children:`Rating`}),`
`,(0,J.jsx)(o,{of:U}),`
`,(0,J.jsx)(n.h3,{id:`actions`,children:`Actions`}),`
`,(0,J.jsx)(o,{of:B}),`
`,(0,J.jsxs)(n.p,{children:[(0,J.jsx)(n.code,{children:`actionCell()`}),` takes an array of button configs (`,(0,J.jsx)(n.code,{children:`ActionButtonConfig`}),`):`]}),`
`,(0,J.jsxs)(n.table,{children:[(0,J.jsx)(n.thead,{children:(0,J.jsxs)(n.tr,{children:[(0,J.jsx)(n.th,{children:`Property`}),(0,J.jsx)(n.th,{children:`Type`}),(0,J.jsx)(n.th,{children:`Description`})]})}),(0,J.jsxs)(n.tbody,{children:[(0,J.jsxs)(n.tr,{children:[(0,J.jsx)(n.td,{children:(0,J.jsx)(n.code,{children:`text`})}),(0,J.jsx)(n.td,{children:(0,J.jsx)(n.code,{children:`string | (row) => string`})}),(0,J.jsx)(n.td,{children:`The label of a text button, or the tooltip and accessible label of an icon button. A function receives the TanStack row. The accessible name also includes the row name.`})]}),(0,J.jsxs)(n.tr,{children:[(0,J.jsx)(n.td,{children:(0,J.jsx)(n.code,{children:`icon`})}),(0,J.jsx)(n.td,{children:(0,J.jsx)(n.code,{children:`string`})}),(0,J.jsx)(n.td,{children:`The name of the icon to show.`})]}),(0,J.jsxs)(n.tr,{children:[(0,J.jsx)(n.td,{children:(0,J.jsx)(n.code,{children:`type`})}),(0,J.jsx)(n.td,{children:(0,J.jsx)(n.code,{children:`'icon' | 'button'`})}),(0,J.jsxs)(n.td,{children:[(0,J.jsx)(n.code,{children:`icon`}),` (default) renders an icon button with a tooltip. `,(0,J.jsx)(n.code,{children:`button`}),` renders a text button.`]})]}),(0,J.jsxs)(n.tr,{children:[(0,J.jsx)(n.td,{children:(0,J.jsx)(n.code,{children:`defaultAction`})}),(0,J.jsx)(n.td,{children:(0,J.jsx)(n.code,{children:`boolean`})}),(0,J.jsxs)(n.td,{children:[`Marks the button as the default action of the row. When `,(0,J.jsx)(n.code,{children:`allow-row-click`}),` is on, clicking the row clicks this button. Only the first button with `,(0,J.jsx)(n.code,{children:`defaultAction`}),` in a cell is used.`]})]}),(0,J.jsxs)(n.tr,{children:[(0,J.jsx)(n.td,{children:(0,J.jsx)(n.code,{children:`onClick`})}),(0,J.jsx)(n.td,{children:(0,J.jsx)(n.code,{children:`(args) => void`})}),(0,J.jsxs)(n.td,{children:[`Called with `,(0,J.jsx)(n.code,{children:`{ row, element, event }`}),` (the TanStack row, the clicked button or menu item, and the click event) when it is clicked, including when the row click triggers it.`]})]})]})]}),`
`,(0,J.jsxs)(n.p,{children:[`With `,(0,J.jsx)(n.code,{children:`defaultAction`}),`, a click on the row runs the same `,(0,J.jsx)(n.code,{children:`onClick`}),` as a click on the button. See `,(0,J.jsx)(n.a,{href:`#row-clicking`,children:`Row Clicking`}),`.`]}),`
`,(0,J.jsx)(n.h3,{id:`editable`,children:`Editable`}),`
`,(0,J.jsx)(o,{of:P}),`
`,(0,J.jsx)(n.h3,{id:`custom`,children:`Custom`}),`
`,(0,J.jsx)(o,{of:N}),`
`,(0,J.jsx)(n.h2,{id:`formatters`,children:`Formatters`}),`
`,(0,J.jsxs)(n.p,{children:[`Set a column's `,(0,J.jsx)(n.code,{children:`format`}),` to a Forge `,(0,J.jsx)(n.code,{children:`Formatter`}),` to transform the value that is displayed, sorted, filtered, exported and printed, without changing the underlying data. To build a value from the whole row, use a function `,(0,J.jsx)(n.code,{children:`accessor`}),`.`]}),`
`,(0,J.jsx)(o,{of:H}),`
`,(0,J.jsx)(n.h2,{id:`empty-state`,children:`Empty State`}),`
`,(0,J.jsx)(n.p,{children:`A table with no rows shows a message. When a filter is what removed the rows, the message says so and offers a button to clear the filters.`}),`
`,(0,J.jsx)(o,{of:k}),`
`,(0,J.jsx)(o,{of:O}),`
`,(0,J.jsx)(n.h2,{id:`aggregation`,children:`Aggregation`}),`
`,(0,J.jsxs)(n.p,{children:[`Set a column's `,(0,J.jsx)(n.code,{children:`aggregate`}),` to show a calculated value in the footer. The built-in aggregations are `,(0,J.jsx)(n.code,{children:`sum`}),`, `,(0,J.jsx)(n.code,{children:`mean`}),`, `,(0,J.jsx)(n.code,{children:`median`}),`, `,(0,J.jsx)(n.code,{children:`min`}),`,
`,(0,J.jsx)(n.code,{children:`max`}),`, `,(0,J.jsx)(n.code,{children:`extent`}),`, `,(0,J.jsx)(n.code,{children:`count`}),`, `,(0,J.jsx)(n.code,{children:`uniqueCount`}),`, `,(0,J.jsx)(n.code,{children:`unique`}),`, `,(0,J.jsx)(n.code,{children:`first`}),` and `,(0,J.jsx)(n.code,{children:`last`}),`. The aggregates are calculated over the filtered rows.`]}),`
`,(0,J.jsx)(o,{of:R}),`
`,(0,J.jsx)(n.h2,{id:`row-grouping`,children:`Row Grouping`}),`
`,(0,J.jsxs)(n.p,{children:[`Set `,(0,J.jsx)(n.code,{children:`grouping`}),` to the ids of the columns to group the rows by, or set `,(0,J.jsx)(n.code,{children:`groupable`}),` on a column to let users group by it from the column menu. Groups are collapsed until
they are expanded, and the grouped columns move to the start of the table, after the selection column.`]}),`
`,(0,J.jsx)(o,{of:f}),`
`,(0,J.jsx)(n.h3,{id:`nested-groups-and-selection`,children:`Nested groups and selection`}),`
`,(0,J.jsx)(o,{of:d}),`
`,(0,J.jsx)(n.h3,{id:`group-aggregation`,children:`Group aggregation`}),`
`,(0,J.jsxs)(n.p,{children:[`Group rows show the `,(0,J.jsx)(n.code,{children:`aggregate`}),` of each column that sets one, calculated over the rows in the group.`]}),`
`,(0,J.jsx)(o,{of:G}),`
`,(0,J.jsx)(n.h2,{id:`column-renaming`,children:`Column Renaming`}),`
`,(0,J.jsx)(o,{of:I}),`
`,(0,J.jsx)(n.h2,{id:`server-side-data`,children:`Server-side Data`}),`
`,(0,J.jsxs)(n.p,{children:[`The table works in two modes. In client mode (the default) you pass every row as `,(0,J.jsx)(n.code,{children:`data`}),` and the table sorts, filters, groups and paginates them itself.
In server mode you pass only the rows to display and the table does none of that: set `,(0,J.jsx)(n.code,{children:`manual`}),`, `,(0,J.jsx)(n.code,{children:`rowCount`}),` for the total number of rows, and `,(0,J.jsx)(n.code,{children:`getRowId`}),` so selected and expanded rows are remembered across pages.`]}),`
`,(0,J.jsxs)(n.p,{children:[`Set `,(0,J.jsx)(n.code,{children:`loadData`}),` to an async function that receives the `,(0,J.jsx)(n.code,{children:`sorting`}),`, `,(0,J.jsx)(n.code,{children:`columnFilters`}),`, `,(0,J.jsx)(n.code,{children:`globalFilter`}),` and `,(0,J.jsx)(n.code,{children:`pagination`}),` the user chose and returns the rows (and optionally `,(0,J.jsx)(n.code,{children:`rowCount`}),`, `,(0,J.jsx)(n.code,{children:`aggregates`}),` and `,(0,J.jsx)(n.code,{children:`facetSource`}),`). It is called when the table first has it and whenever those change, makes the table manual, sets `,(0,J.jsx)(n.code,{children:`busy`}),`, ignores stale calls and dispatches `,(0,J.jsx)(n.code,{children:`forge-data-table-load-error`}),` when it fails.`]}),`
`,(0,J.jsxs)(n.p,{children:[`Without `,(0,J.jsx)(n.code,{children:`loadData`}),` the table never fetches. It reports what the user asked for through `,(0,J.jsx)(n.code,{children:`forge-data-table-sort`}),`, `,(0,J.jsx)(n.code,{children:`forge-data-table-filter`}),`, `,(0,J.jsx)(n.code,{children:`forge-data-table-global-filter`}),` and
`,(0,J.jsx)(n.code,{children:`forge-data-table-pagination`}),`, and exposes it through `,(0,J.jsx)(n.code,{children:`sorting`}),`, `,(0,J.jsx)(n.code,{children:`columnFilters`}),` and `,(0,J.jsx)(n.code,{children:`pagination`}),`. Request the data, ignore stale responses, set `,(0,J.jsx)(n.code,{children:`busy`}),` and assign the
result to `,(0,J.jsx)(n.code,{children:`data`}),`. Changing the sort or the filters returns the table to the first page, and its events are dispatched in the same task, so wait a microtask or debounce
before fetching.`]}),`
`,(0,J.jsxs)(n.p,{children:[`Things the table cannot work out from one page come from you: `,(0,J.jsx)(n.code,{children:`aggregates`}),` for the footers, `,(0,J.jsx)(n.code,{children:`facetSource`}),` for facets and the `,(0,J.jsx)(n.code,{children:`options`}),` of select filters. A
`,(0,J.jsx)(n.code,{children:`forge-data-table-filter-fn-change`}),` event tells you which of a column's filter functions the user chose, and `,(0,J.jsx)(n.code,{children:`fuzzyFilter`}),` and `,(0,J.jsx)(n.code,{children:`fuzzySort`}),` only work in client mode.`]}),`
`,(0,J.jsxs)(n.p,{children:[`Everything that works from the rows only covers the loaded ones: grouping, the select all checkbox in the header, Ctrl/Cmd+A cell selection, virtualization, CSV export and
printing. The cell selection is also cleared when `,(0,J.jsx)(n.code,{children:`data`}),` changes.`]}),`
`,(0,J.jsx)(o,{of:M}),`
`,(0,J.jsx)(n.h2,{id:`api`,children:`API`}),`
`,(0,J.jsx)(l,{})]})}function q(e={}){let{wrapper:n}={...t(),...e.components};return n?(0,J.jsx)(n,{...e,children:(0,J.jsx)(K,{...e})}):K(e)}var J;function Y(){return(Y=e((()=>{J=r(),n(),s(),c(),h()})))()}Y();export{q as default};