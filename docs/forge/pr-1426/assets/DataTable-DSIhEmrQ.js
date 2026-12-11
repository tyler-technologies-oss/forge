import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{i as t,r as n}from"./react-ZJ8aMbiH.js";import{a as r}from"./chunk-W22LQPXL-GAEDUBbC.js";import{c as i,l as a,n as o,u as s}from"./blocks-6kqABHmY.js";import{n as c,t as l}from"./CustomArgTypes-Dk-wX5yK.js";import{C as u,S as d,_ as f,a as p,b as m,c as h,d as g,f as _,g as v,h as y,i as b,l as x,m as S,n as C,o as w,p as T,r as E,s as D,t as O,u as k,v as A,w as j,x as M,y as N}from"./DataTable.stories-CqFOddYb.js";function P(e){let n={a:`a`,code:`code`,h2:`h2`,h3:`h3`,li:`li`,ol:`ol`,p:`p`,pre:`pre`,strong:`strong`,table:`table`,tbody:`tbody`,td:`td`,th:`th`,thead:`thead`,tr:`tr`,ul:`ul`,...t(),...e.components};return(0,I.jsxs)(I.Fragment,{children:[(0,I.jsx)(i,{of:D}),`
`,(0,I.jsx)(a,{}),`
`,(0,I.jsx)(n.p,{children:`The Data Table component provides a powerful and flexible way to display and interact with tabular data.
It supports features such as sorting, filtering, row selection, pagination, server-side data, and more.`}),`
`,(0,I.jsx)(n.h2,{id:`features`,children:`Features`}),`
`,(0,I.jsxs)(n.ul,{children:[`
`,(0,I.jsxs)(n.li,{children:[(0,I.jsx)(n.strong,{children:`Sorting`}),`: Click on column headers to sort data`]}),`
`,(0,I.jsxs)(n.li,{children:[(0,I.jsx)(n.strong,{children:`Filtering`}),`: Apply filters to columns to narrow down displayed data`]}),`
`,(0,I.jsxs)(n.li,{children:[(0,I.jsx)(n.strong,{children:`Row Selection`}),`: Select single or multiple rows`]}),`
`,(0,I.jsxs)(n.li,{children:[(0,I.jsx)(n.strong,{children:`Row Clicking`}),`: Click anywhere on a row to select it or run its default action`]}),`
`,(0,I.jsxs)(n.li,{children:[(0,I.jsx)(n.strong,{children:`Toolbar`}),`: Show and hide columns, export to CSV, and toggle filtering or row selection`]}),`
`,(0,I.jsxs)(n.li,{children:[(0,I.jsx)(n.strong,{children:`Column Menu`}),`: Right-click a header, or use its menu button, for the actions the table offers for that column: sort, pin and hide. Each is opt-in: `,(0,I.jsx)(n.code,{children:`sortable`}),` on the table, and `,(0,I.jsx)(n.code,{children:`hideable`}),` and `,(0,I.jsx)(n.code,{children:`pinnable`}),` on the table for every column or on a column (a column's own setting wins). A column with nothing to offer has no menu`]}),`
`,(0,I.jsxs)(n.li,{children:[(0,I.jsx)(n.strong,{children:`Column Visibility`}),`: Hide and show columns from the column menu or the toolbar, or control visibility programmatically`]}),`
`,(0,I.jsxs)(n.li,{children:[(0,I.jsx)(n.strong,{children:`Cell Templates`}),`: Render badges, links, meters, ratings, action buttons, inputs, or your own content in a cell`]}),`
`,(0,I.jsxs)(n.li,{children:[(0,I.jsx)(n.strong,{children:`Formatters`}),`: Format numbers, currency, and dates, or transform values with a function accessor`]}),`
`,(0,I.jsxs)(n.li,{children:[(0,I.jsx)(n.strong,{children:`Styling Options`}),`: Apply various styling options like hover effects, dense rows, and more`]}),`
`,(0,I.jsxs)(n.li,{children:[(0,I.jsx)(n.strong,{children:`Virtualization`}),`: Efficiently handle large datasets with row virtualization for improved performance`]}),`
`,(0,I.jsxs)(n.li,{children:[(0,I.jsx)(n.strong,{children:`Fixed Headers`}),`: Keep column headers visible while scrolling through large datasets`]}),`
`]}),`
`,(0,I.jsx)(n.h2,{id:`basic-usage`,children:`Basic Usage`}),`
`,(0,I.jsx)(o,{of:b}),`
`,(0,I.jsx)(n.h2,{id:`interactive-table`,children:`Interactive Table`}),`
`,(0,I.jsx)(n.p,{children:`This example showcases an interactive table with sorting, filtering, column visibility, pinning, and row selection enabled:`}),`
`,(0,I.jsx)(o,{of:_}),`
`,(0,I.jsx)(n.h2,{id:`toolbar`,children:`Toolbar`}),`
`,(0,I.jsxs)(n.p,{children:[`Add a `,(0,I.jsx)(n.code,{children:`forge-data-table-toolbar`}),` above the table and connect it by setting `,(0,I.jsx)(n.code,{children:`table`}),` to the id of the data table.
The `,(0,I.jsx)(n.code,{children:`features`}),` attribute picks the icon buttons to show: `,(0,I.jsx)(n.code,{children:`columns`}),` (show and hide columns), `,(0,I.jsx)(n.code,{children:`export`}),` (download as CSV),
`,(0,I.jsx)(n.code,{children:`filter`}),` (toggle column filters), and `,(0,I.jsx)(n.code,{children:`select`}),` (toggle row selection). Use the `,(0,I.jsx)(n.code,{children:`title`}),` slot for the table's title.`]}),`
`,(0,I.jsx)(o,{of:d}),`
`,(0,I.jsx)(n.h2,{id:`sortable-table`,children:`Sortable Table`}),`
`,(0,I.jsx)(n.p,{children:`Enable sorting by clicking on column headers:`}),`
`,(0,I.jsx)(o,{of:N}),`
`,(0,I.jsx)(n.h2,{id:`row-selection`,children:`Row Selection`}),`
`,(0,I.jsx)(n.p,{children:`Enable row selection with checkbox column:`}),`
`,(0,I.jsx)(o,{of:f}),`
`,(0,I.jsx)(n.h2,{id:`row-clicking`,children:`Row Clicking`}),`
`,(0,I.jsxs)(n.p,{children:[`Set `,(0,I.jsx)(n.code,{children:`allow-row-click`}),` to let users click anywhere on a row instead of aiming for a checkbox or a button. A row is only clickable when
there is something for the click to do, so it only gets the clickable styles and click handling when it:`]}),`
`,(0,I.jsxs)(n.ol,{children:[`
`,(0,I.jsxs)(n.li,{children:[`contains an element with a `,(0,I.jsx)(n.code,{children:`forge-default-action`}),` attribute,`]}),`
`,(0,I.jsxs)(n.li,{children:[`can be selected (`,(0,I.jsx)(n.code,{children:`rowSelection`}),` is `,(0,I.jsx)(n.code,{children:`single`}),` or `,(0,I.jsx)(n.code,{children:`multiple`}),`).`]}),`
`]}),`
`,(0,I.jsxs)(n.p,{children:[`Clicking a clickable row dispatches `,(0,I.jsx)(n.code,{children:`forge-data-table-row-click`}),` (detail: `,(0,I.jsx)(n.code,{children:`data`}),` and `,(0,I.jsx)(n.code,{children:`index`}),`), then does the first of these that applies:`]}),`
`,(0,I.jsxs)(n.ol,{children:[`
`,(0,I.jsxs)(n.li,{children:[`Clicks the element with `,(0,I.jsx)(n.code,{children:`forge-default-action`}),`.`]}),`
`,(0,I.jsx)(n.li,{children:`Selects the row, or deselects it when it is already selected.`}),`
`]}),`
`,(0,I.jsx)(n.p,{children:`Rows that match none of the above get no pointer cursor, no state layer and no event.
Clickable rows show a Forge state layer, which is CSS only, when hovered or pressed.`}),`
`,(0,I.jsx)(o,{of:v}),`
`,(0,I.jsx)(n.h3,{id:`default-action`,children:`Default action`}),`
`,(0,I.jsxs)(n.p,{children:[`Add a `,(0,I.jsx)(n.code,{children:`forge-default-action`}),` attribute to the element in a row that should run when the row is clicked, such as a link to the record or an edit button.
It can be in a `,(0,I.jsx)(n.code,{children:`cell`}),` function's content or in content slotted into a cell with `,(0,I.jsx)(n.code,{children:`useTemplateSlot`}),`. If a row has more than one, the first one is used.
It takes precedence over selecting the row.`]}),`
`,(0,I.jsx)(n.pre,{children:(0,I.jsx)(n.code,{className:`language-ts`,children:`const columns: ColumnDef<Employee>[] = [
  {
    header: 'Name',
    accessor: 'name',
    cell: ({ row }) => html\`<a href=\${\`/employees/\${row.original.id}\`} forge-default-action>\${row.original.name}</a>\`
  }
];
`})}),`
`,(0,I.jsxs)(n.p,{children:[`For action buttons, set `,(0,I.jsx)(n.code,{children:`defaultAction`}),` on a button config of `,(0,I.jsx)(n.code,{children:`actionCell()`}),` instead (see `,(0,I.jsx)(n.a,{href:`#actions`,children:`Actions`}),`).`]}),`
`,(0,I.jsx)(o,{of:C}),`
`,(0,I.jsx)(n.h3,{id:`accessibility`,children:`Accessibility`}),`
`,(0,I.jsxs)(n.p,{children:[`A clicked row is a convenience for pointer users. The row itself is not focusable and has no role, so every action it triggers must also be reachable
by keyboard and screen reader: the selection checkbox and the element with `,(0,I.jsx)(n.code,{children:`forge-default-action`}),`. Make sure that element is a
real control, such as a link or a button, with an accessible name.`]}),`
`,(0,I.jsxs)(n.p,{children:[`Clicks that land on interactive content in a row (links, buttons, form controls, checkboxes) are left to that content and do not trigger the row click.
Set `,(0,I.jsx)(n.code,{children:`stopRowClickPropagation`}),` on a column to also ignore clicks anywhere in its cells.`]}),`
`,(0,I.jsx)(n.h2,{id:`column-visibility`,children:`Column Visibility`}),`
`,(0,I.jsx)(n.p,{children:`Right-click any column header to open the column visibility menu. This example hides a column by default and prevents another column from being hidden:`}),`
`,(0,I.jsx)(o,{of:p}),`
`,(0,I.jsx)(n.h2,{id:`dense-table`,children:`Dense Table`}),`
`,(0,I.jsxs)(n.p,{children:[`Set `,(0,I.jsx)(n.code,{children:`dense`}),` for shorter rows and tighter cell padding:`]}),`
`,(0,I.jsx)(o,{of:h}),`
`,(0,I.jsx)(n.h2,{id:`slotted-cells`,children:`Slotted Cells`}),`
`,(0,I.jsxs)(n.p,{children:[`To write the content of a cell as markup, put an element in the `,(0,I.jsx)(n.code,{children:`col-<id>:row-<id>`}),` slot of the table, where `,(0,I.jsx)(n.code,{children:`<id>`}),` is the id of the column and then the id of the row (its index in the data unless the table uses another row id). The slotted element stays in your own DOM, so your styles, templates and event listeners apply to it.`]}),`
`,(0,I.jsx)(n.pre,{children:(0,I.jsx)(n.code,{className:`language-html`,children:`<forge-data-table>
  <forge-button slot="col-actions:row-0">Edit</forge-button>
</forge-data-table>
`})}),`
`,(0,I.jsxs)(n.p,{children:[`A cell with slotted content shows it instead of its value, and shows its value again when the content is removed. Slotted content also takes precedence over what the column renders, including columns that set `,(0,I.jsx)(n.code,{children:`useTemplateSlot`}),` or a `,(0,I.jsx)(n.code,{children:`cell`}),` function.`]}),`
`,(0,I.jsx)(n.h2,{id:`virtualized-table`,children:`Virtualized Table`}),`
`,(0,I.jsx)(n.p,{children:`Enable row virtualization for efficiently handling large datasets with improved performance:`}),`
`,(0,I.jsx)(o,{of:u}),`
`,(0,I.jsx)(n.h2,{id:`sticky-header`,children:`Sticky Header`}),`
`,(0,I.jsxs)(n.p,{children:[`Set `,(0,I.jsx)(n.code,{children:`sticky-header`}),` to keep the column headers visible while scrolling through large datasets:`]}),`
`,(0,I.jsx)(o,{of:M}),`
`,(0,I.jsx)(n.h2,{id:`sticky-footer`,children:`Sticky Footer`}),`
`,(0,I.jsxs)(n.p,{children:[`Set `,(0,I.jsx)(n.code,{children:`sticky-footer`}),` to keep the footer row visible while scrolling. It only applies when a column defines a `,(0,I.jsx)(n.code,{children:`footer`}),`:`]}),`
`,(0,I.jsx)(o,{of:m}),`
`,(0,I.jsx)(n.h2,{id:`cell-templates`,children:`Cell Templates`}),`
`,(0,I.jsxs)(n.p,{children:[`By default a cell shows its value as text. Set a column's `,(0,I.jsx)(n.code,{children:`cell`}),` to change how the cell renders. The package exports helpers
that create common cell functions, and you can write your own. Each example below shows its column definitions under `,(0,I.jsx)(n.strong,{children:`Show code`}),`.`]}),`
`,(0,I.jsx)(n.h3,{id:`badge`,children:`Badge`}),`
`,(0,I.jsx)(o,{of:E}),`
`,(0,I.jsx)(n.h3,{id:`link`,children:`Link`}),`
`,(0,I.jsx)(o,{of:T}),`
`,(0,I.jsx)(n.h3,{id:`meter`,children:`Meter`}),`
`,(0,I.jsx)(o,{of:S}),`
`,(0,I.jsx)(n.h3,{id:`rating`,children:`Rating`}),`
`,(0,I.jsx)(o,{of:y}),`
`,(0,I.jsx)(n.h3,{id:`actions`,children:`Actions`}),`
`,(0,I.jsx)(o,{of:O}),`
`,(0,I.jsxs)(n.p,{children:[(0,I.jsx)(n.code,{children:`actionCell()`}),` takes an array of button configs (`,(0,I.jsx)(n.code,{children:`ActionButtonConfig`}),`):`]}),`
`,(0,I.jsxs)(n.table,{children:[(0,I.jsx)(n.thead,{children:(0,I.jsxs)(n.tr,{children:[(0,I.jsx)(n.th,{children:`Property`}),(0,I.jsx)(n.th,{children:`Type`}),(0,I.jsx)(n.th,{children:`Description`})]})}),(0,I.jsxs)(n.tbody,{children:[(0,I.jsxs)(n.tr,{children:[(0,I.jsx)(n.td,{children:(0,I.jsx)(n.code,{children:`text`})}),(0,I.jsx)(n.td,{children:(0,I.jsx)(n.code,{children:`string | (row) => string`})}),(0,I.jsx)(n.td,{children:`The label of a text button, or the tooltip and accessible label of an icon button. A function receives the TanStack row. The accessible name also includes the row name.`})]}),(0,I.jsxs)(n.tr,{children:[(0,I.jsx)(n.td,{children:(0,I.jsx)(n.code,{children:`icon`})}),(0,I.jsx)(n.td,{children:(0,I.jsx)(n.code,{children:`string`})}),(0,I.jsx)(n.td,{children:`The name of the icon to show.`})]}),(0,I.jsxs)(n.tr,{children:[(0,I.jsx)(n.td,{children:(0,I.jsx)(n.code,{children:`type`})}),(0,I.jsx)(n.td,{children:(0,I.jsx)(n.code,{children:`'icon' | 'button'`})}),(0,I.jsxs)(n.td,{children:[(0,I.jsx)(n.code,{children:`icon`}),` (default) renders an icon button with a tooltip. `,(0,I.jsx)(n.code,{children:`button`}),` renders a text button.`]})]}),(0,I.jsxs)(n.tr,{children:[(0,I.jsx)(n.td,{children:(0,I.jsx)(n.code,{children:`defaultAction`})}),(0,I.jsx)(n.td,{children:(0,I.jsx)(n.code,{children:`boolean`})}),(0,I.jsxs)(n.td,{children:[`Marks the button as the default action of the row. When `,(0,I.jsx)(n.code,{children:`allow-row-click`}),` is on, clicking the row clicks this button. Only the first button with `,(0,I.jsx)(n.code,{children:`defaultAction`}),` in a cell is used.`]})]}),(0,I.jsxs)(n.tr,{children:[(0,I.jsx)(n.td,{children:(0,I.jsx)(n.code,{children:`onClick`})}),(0,I.jsx)(n.td,{children:(0,I.jsx)(n.code,{children:`(args) => void`})}),(0,I.jsxs)(n.td,{children:[`Called with `,(0,I.jsx)(n.code,{children:`{ row, element, event }`}),` (the TanStack row, the clicked button or menu item, and the click event) when it is clicked, including when the row click triggers it.`]})]})]})]}),`
`,(0,I.jsxs)(n.p,{children:[`With `,(0,I.jsx)(n.code,{children:`defaultAction`}),`, a click on the row runs the same `,(0,I.jsx)(n.code,{children:`onClick`}),` as a click on the button. See `,(0,I.jsx)(n.a,{href:`#row-clicking`,children:`Row Clicking`}),`.`]}),`
`,(0,I.jsx)(n.h3,{id:`custom`,children:`Custom`}),`
`,(0,I.jsx)(o,{of:w}),`
`,(0,I.jsx)(n.h2,{id:`formatters`,children:`Formatters`}),`
`,(0,I.jsxs)(n.p,{children:[`Set a column's `,(0,I.jsx)(n.code,{children:`format`}),` to a Forge `,(0,I.jsx)(n.code,{children:`Formatter`}),` to transform the value that is displayed, sorted, filtered and exported, without changing the underlying data. To build a value from the whole row, use a function `,(0,I.jsx)(n.code,{children:`accessor`}),`.`]}),`
`,(0,I.jsx)(o,{of:g}),`
`,(0,I.jsx)(n.h2,{id:`empty-state`,children:`Empty State`}),`
`,(0,I.jsx)(n.p,{children:`A table with no rows shows a message. When a filter is what removed the rows, the message says so and offers a button to clear the filters.`}),`
`,(0,I.jsx)(o,{of:x}),`
`,(0,I.jsx)(o,{of:k}),`
`,(0,I.jsx)(n.h2,{id:`server-side-data`,children:`Server-side Data`}),`
`,(0,I.jsxs)(n.p,{children:[`The table works in two modes. In client mode (the default) you pass every row as `,(0,I.jsx)(n.code,{children:`data`}),` and the table sorts, filters and paginates them itself.
In server mode you pass only the rows to display and the table does none of that: set `,(0,I.jsx)(n.code,{children:`manual`}),`, `,(0,I.jsx)(n.code,{children:`rowCount`}),` for the total number of rows, and `,(0,I.jsx)(n.code,{children:`getRowId`}),` so selected rows are remembered across pages.`]}),`
`,(0,I.jsxs)(n.p,{children:[`Set `,(0,I.jsx)(n.code,{children:`loadData`}),` to an async function that receives the `,(0,I.jsx)(n.code,{children:`sorting`}),`, `,(0,I.jsx)(n.code,{children:`columnFilters`}),`, `,(0,I.jsx)(n.code,{children:`globalFilter`}),` and `,(0,I.jsx)(n.code,{children:`pagination`}),` the user chose and returns the rows (and optionally `,(0,I.jsx)(n.code,{children:`rowCount`}),`). It is called when the table first has it and whenever those change, makes the table manual, sets `,(0,I.jsx)(n.code,{children:`busy`}),`, ignores stale calls and dispatches `,(0,I.jsx)(n.code,{children:`forge-data-table-load-error`}),` when it fails.`]}),`
`,(0,I.jsxs)(n.p,{children:[`Without `,(0,I.jsx)(n.code,{children:`loadData`}),` the table never fetches. It reports what the user asked for through `,(0,I.jsx)(n.code,{children:`forge-data-table-sort`}),`, `,(0,I.jsx)(n.code,{children:`forge-data-table-filter`}),`, `,(0,I.jsx)(n.code,{children:`forge-data-table-global-filter`}),` and
`,(0,I.jsx)(n.code,{children:`forge-data-table-pagination`}),`, and exposes it through `,(0,I.jsx)(n.code,{children:`sorting`}),`, `,(0,I.jsx)(n.code,{children:`columnFilters`}),` and `,(0,I.jsx)(n.code,{children:`pagination`}),`. Request the data, ignore stale responses, set `,(0,I.jsx)(n.code,{children:`busy`}),` and assign the
result to `,(0,I.jsx)(n.code,{children:`data`}),`. Changing the sort or the filters returns the table to the first page, and its events are dispatched in the same task, so wait a microtask or debounce
before fetching.`]}),`
`,(0,I.jsx)(n.p,{children:`Everything that works from the rows only covers the loaded ones: the select all checkbox in the header, virtualization and CSV export.`}),`
`,(0,I.jsx)(o,{of:A}),`
`,(0,I.jsx)(n.h2,{id:`api`,children:`API`}),`
`,(0,I.jsx)(l,{})]})}function F(e={}){let{wrapper:n}={...t(),...e.components};return n?(0,I.jsx)(n,{...e,children:(0,I.jsx)(P,{...e})}):P(e)}var I;function L(){return(L=e((()=>{I=r(),n(),s(),c(),j()})))()}L();export{F as default};