# Table

Tables display sets of data in sortable, filterable, selectable rows and columns, configured through data and column definitions.

## Overview

Tables display information in a structured, scannable format that allows users to identify patterns and insights across datasets. The Forge table is configuration-based: you give it rows and column definitions, and it renders them along with the sort indicators, filter inputs, and selection checkboxes users interact with. It provides fundamental table functionality rather than comprehensive data manipulation features.

## Usage

`forge-table` renders rows and columns from two JS properties — `data` (an array of row objects) and `columnConfigurations` (column definitions) — rather than static HTML attributes, plus `select`/`multiselect`, `filter`, `dense`/`roomy`, `resizable`, and `fixedHeaders`. It's a basic data table, not a fully-featured grid — use it when content has three or more well-defined, sortable dimensions and users need to compare across rows. For content that's primarily scanned rather than compared, or that's mostly viewed on mobile, use a [list](./list.md) instead. `forge-table` intentionally stays basic. If you need more than it offers, see [Choosing a table](#choosing-a-table).

## Choosing a table

**Coming in Q1 2027**

A second Forge table, built on [TanStack Table](https://tanstack.com/table), is planned for Q1 2027. This guidance is a preview, and it will be updated with full details when the new table is released.

Both tables will be available. Use `forge-table` for simpler tables, and the TanStack-based table for more advanced data features.

| Use `forge-table` when                                                                     | Consider the TanStack-based table when                                                   |
| ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| The table displays, sorts, filters, selects, and pages data with the options on this page. | The table needs features `forge-table` doesn't have, like virtual or infinite scrolling. |
| One filter input per column is enough.                                                     | Users need richer filtering than one input per column.                                   |
| Your app can own the sorting, filtering, and paging logic in a few event handlers.         | You'd rather configure that logic than write it, or it grows beyond a few handlers.      |
| You want a small, configuration-based component.                                           | You'd otherwise reach for a third-party grid library.                                    |

Until the new table is available, use `forge-table`, or a dedicated grid library like [AG Grid](https://www.ag-grid.com/) when you need features it doesn't have. The new table's features, and where the line between the two falls, will be confirmed when it's released.

## Rules

**Do**

- Use consistent alignment matching column headers to cell content.
- Order columns left to right by importance, so the most critical information needs the least scrolling.
- Use sentence case for column headers.
- Use the dense variant for data-dense applications where more rows need to fit on screen.
- Pair a table with a paginator when the data set is too large to show all at once.
- When a row opens a detail view, end the row with a `forge-icon-button` holding a `chevron_right` icon, with an `aria-label` that names the row, like "View details for Jordan Rivera".
- When a row has several actions, end the row with a `more_vert` icon button that opens a `forge-menu`, with an `aria-label` that names the row, like "More actions for ORD-101".

**Don't**

- Don't use a table when users primarily scan and identify a single item — a list is simpler.
- Don't use a table as the primary view on mobile — it doesn't adapt well to narrow screens.
- Don't display more than two custom header actions inline — tuck the rest into an overflow menu.
- Avoid using excessive visual elements like unnecessary separators, row striping, shadows, or 3D effects.
- Don’t use ALL CAPS in table data — use sentence case for readability.
- Don't open a row's detail view with a text button, like "View", or a text button with a chevron — use the `chevron_right` icon button alone.

## How it works

The table renders whatever is in `data`, in the order it's in. It never reorders, filters, or slices the rows itself. When a user sorts, filters, or selects, the table updates its own controls and emits an event, and your app decides what `data` should be next.

| The table                                                      | Your app                                                    |
| -------------------------------------------------------------- | ----------------------------------------------------------- |
| Renders rows from `data` and cells from `columnConfigurations` | Supplies `data` and `columnConfigurations` as JS properties |
| Shows the sort indicator and emits `forge-table-sort`          | Sorts the rows and sets `data` again                        |
| Renders filter inputs and emits `forge-table-filter`           | Filters the rows and sets `data` again                      |
| Tracks selected rows and emits `forge-table-select`            | Reads `getSelectedRows()` to act on the selection           |

So the same table works whether the rows live in memory or come from a server: only the event handlers change.

## Basic usage

Set `columnConfigurations` to describe each column, with a `header` and the `property` to read from each row, then set `data` to the rows. Both are JS properties, so they can't be written as HTML attributes.

Example (A table populated from a data array and column configurations.): `get_forge_blocks(blockId: "components/table/basic/basic")`

## Sorting

Set `sortable: true` on a column to make its header clickable. Each click cycles the column through ascending, descending, and unsorted, and emits `forge-table-sort` with the `columnIndex` and `direction`. Sort the rows in your handler and set `data` again.

Example (Sortable columns with an initial sort. The forge-table-sort handler re-sorts the rows.): `get_forge_blocks(blockId: "components/table/sorting/sorting")`

- Mark one column with `initialSort: true` and a `sortDirection` to show it as sorted on first render. The table doesn't emit an event for it, so sort `data` to match before you set it.
- Set `preventUnsort: true` on a column to cycle it between ascending and descending only, never `SortDirection.Unset`.
- Set `multiColumnSort` on the table to let users sort by several columns. The event detail is then an array of sorted columns, each with its `columnIndex`, `direction`, `propertyName`, and `sortOrder`, instead of a single column.
- `forge-table-sort` is cancelable. Call `preventDefault()` to keep the table's sort indicator unchanged.

## Filtering

Set `filter` on the table to add a filter row under the headers, then set `filter: true` and a `filterDelegate` on each column that should have an input. The table renders the input and emits `forge-table-filter` with the `columnIndex` and `value`. Filter the rows in your handler and set `data` again.

Example (A filter row with a text field and two selects. The forge-table-filter handler filters the rows.): `get_forge_blocks(blockId: "components/table/filtering/filtering")`

- `TextFieldComponentDelegate` and `SelectComponentDelegate` cover most filters. For another input, extend `FormFieldComponentDelegate` or `BaseComponentDelegate`. A delegate is a consistent interface for getting and setting a value, and for toggling `invalid`, `disabled`, and `required` on the element it wraps.
- Give every filter input a `label`, so each one has an accessible name.
- The table waits 750ms after the last change before it emits `forge-table-filter`. That suits typing, but feels slow for a select, so set `filterDebounceTime: 0` on select columns.

## Selection

Set `select` to add a checkbox to each row, and `multiselect` to add a select all checkbox to the header. Set `selectKey` to the property (or properties) that identify a row, so selections match the right rows after `data` is replaced. While rows are selected, swap the card header for a `forge-multi-select-header` that shows the count and bulk actions.

Example (Row selection with select all. A multi-select header shows the count and bulk actions while rows are selected.): `get_forge_blocks(blockId: "components/table/selection/selection")`

- Listen for both `forge-table-select` (one row) and `forge-table-select-all` (the header checkbox), and read `getSelectedRows()` to get the current selection.
- Set `tooltipSelect` to a callback that returns a label naming the row, like "Select ORD-001". Every checkbox is otherwise named "Select row". See the [Accessibility](./table.md) tab.
- Select rows in code with `selectRows()` or `selectRowsByIndex()`, and clear them with `clearSelections()`. These don't emit events, so update any selection UI yourself.

## Cell templates

A column's `template` callback builds the cell's content. It receives the row index, the cell's container element, and the row data, and returns an element, an HTML string, or a promise of either. Use it for badges, links, avatars, and row actions. For plain text formatting, like dates or currency, use `transform` instead: it maps the raw value to the text that's displayed, without changing `data`.

Example (Templates that render an avatar with a name, a link, a status badge, and a row actions button, plus transforms that format dates and currency.): `get_forge_blocks(blockId: "components/table/cell-templates/cell-templates")`

- A string returned from `template` is inserted as HTML. Build elements and set `textContent` for anything that comes from user data.
- Give icon buttons and other interactive cell content an accessible label that names the row, like "More actions for ORD-101".
- Right-align numeric columns with `align: CellAlign.Right`, so the digits line up.

## Row actions

End a row with one trailing icon button in its own column. When the row opens a detail view, like a side sheet or a detail page, use a `forge-icon-button` with a `chevron_right` icon. When the row has several actions, use a `more_vert` icon button that opens a `forge-menu`, as in the [cell templates](#cell-templates) example.

Example (A trailing chevron icon button on each row opens the row's details in a side sheet.): `get_forge_blocks(blockId: "application-layout/table-with-detail-sidesheet/table-with-detail-sidesheet")`

- Give the icon button an `aria-label` that names the row, like "View details for Jordan Rivera", so screen reader users can tell the buttons apart.
- Don't add a text label, like "View", or combine a text button with a chevron. The chevron alone is the pattern for opening a row.

## Long text

Clamp long text, like a description, to a fixed number of lines so every row keeps an even height. Return the text from the column's `template` inside an element with the `line-clamp-2` utility class, and give the column a `width` so the text wraps instead of widening the table.

Example (A description column whose template clamps long text to two lines, with a tooltip that shows the full text of clamped cells.): `get_forge_blocks(blockId: "components/table/line-clamp/line-clamp")`

The clamp only hides text visually. Screen readers still read all of it, but sighted users can't, so add a `forge-tooltip` with the full text to each cell the clamp cuts off:

```ts
const addTooltipWhenClamped = (text: HTMLElement, fullText: string): void => {
  requestAnimationFrame(() => {
    if (text.scrollHeight <= text.clientHeight) {
      return;
    }
    text.tabIndex = 0;
    const tooltip = document.createElement("forge-tooltip");
    tooltip.anchorElement = text;
    tooltip.triggerType = ["hover", "focus", "longpress"];
    tooltip.textContent = fullText;
    text.after(tooltip);
  });
};

{
  property: "description",
  header: "Description",
  width: 360,
  template: (rowIndex, div, { description }) => {
    const text = document.createElement("div");
    text.className = "line-clamp-2";
    text.textContent = description;
    addTooltipWhenClamped(text, description);
    return text;
  },
},
```

- Only add the tooltip when the text is actually clamped (`scrollHeight` is greater than `clientHeight`), so short descriptions don't get one. The template runs before the cell is in the DOM, so wait a frame before measuring.
- Make each clamped cell focusable with `tabIndex = 0` and include `focus` in `triggerType`, so keyboard users can open the tooltip too. Touch users open it with a long press.
- Leave the tooltip's `type` as the default `presentation`. Screen readers already read the full text in the cell, so a labelling tooltip would make them read it twice.
- For text too long to read comfortably in a tooltip, like several paragraphs, show it in a detail view instead.
- Without Tailwind, use the CSS `line-clamp` pattern on the element: `display: -webkit-box`, `-webkit-box-orient: vertical`, `-webkit-line-clamp: 2`, and `overflow: hidden`.

## Column visibility

Let users choose which columns they see. Put an icon button in the card's header toolbar that opens a `forge-popover` with a checkbox for each column, then call `hideColumn()` and `showColumn()` with the column's index in `columnConfigurations` when a checkbox changes.

Example (A columns button in the header toolbar opens a popover with a checkbox for each column.): `get_forge_blocks(blockId: "components/table/column-visibility/column-visibility")`

- Set `hidden: true` on a column to hide it on first render, and use `isColumnHidden()` to set each checkbox's starting state.
- Keep at least one column visible by disabling the checkbox of the last visible column.
- Give the icon button an `aria-label`, like "Show or hide columns", and label the group of checkboxes, so screen reader users know what they control.
- To keep a user's choices between visits, save the hidden column indexes, for example in `localStorage`, and hide those columns again on load.

## Server-side data

When the rows live on a server, request one page at a time. Keep the current page, page size, sort, and search in one query object, update it from the `forge-table-sort`, `forge-paginator-change`, and search events, and fetch again. Set `data` to the page that comes back and the paginator's `total` to the full count.

Example (Sorting, search, and pagination driven by an async API, with a loading bar and an empty state.): `get_forge_blocks(blockId: "tables/server-side/server-side")`

- Go back to the first page when the sort or search changes.
- Read the page from the `forge-paginator-change` event's `detail`. The paginator's own `pageIndex` and `pageSize` still hold the previous values while the event runs.
- Responses can arrive out of order, so ignore any that belong to an older request.
- The table has no built-in loading or empty state. Show a `forge-linear-progress` while a request is pending, and a message in place of the rows when nothing matches.

## Inside a card

Place a table in a `forge-card no-padding` with a `forge-scaffold`, so it runs edge to edge. Put the table title and icon actions (filter, export, more) in the header toolbar, and a `forge-paginator` in an `inverted` footer toolbar. The primary page action, like "New order", goes in the page's body header, not the card.

Example (A table in a card, with the card title in a header toolbar.): `get_forge_blocks(blockId: "tables/simple/simple")`

## Search and filters

Choose where search and filters go by how users narrow the rows.

| Use            | When                                  | Where                                                                                                                        |
| -------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Header search  | One free-text query across all rows   | A search `forge-text-field` in the card header toolbar's `end` slot, as in the [server-side data](#server-side-data) example |
| Column filters | Each column needs its own input       | The table's `filter` row, with one input per column. See [Filtering](#filtering)                                             |
| Filter drawer  | Many facets, or multi-select criteria | A side sheet that opens from a filter icon button in the card header, as in the example below                                |

Example (A paginated table in an app layout, with a filter icon button that opens a filter side sheet of facets.): `get_forge_blocks(blockId: "application-layout/table-with-filters/table-with-filters")`

## Footer row

Set `includeFooter` to add a footer row, then give each column either a static `footer` string or a `footerTemplate` callback for custom content, like a computed average. Style footer cells individually via `footerCellStyle`.

```ts
tableEl.includeFooter = true;
tableEl.columnConfigurations = [
  { header: "First name", property: "firstName", footer: "Total" },
  {
    header: "Age",
    property: "age",
    footerTemplate: () => {
      const span = document.createElement("span");
      span.textContent = `Avg: ${average}`;
      return span;
    },
  },
];
```

## Column configuration reference

Every entry in `columnConfigurations` is an `IColumnConfiguration`. All of its fields are optional.

| Concern   | Field                              | What it does                                                                                                    |
| --------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Content   | `property`                         | The row property the cell reads its value from.                                                                 |
|           | `header`                           | The header cell's text.                                                                                         |
|           | `headerTemplate`                   | Builds custom header cell content.                                                                              |
|           | `template`                         | Builds custom cell content from the row index, the cell container, and the row data.                            |
|           | `transform`                        | Maps the raw value to the value that's displayed.                                                               |
|           | `footer`                           | The footer cell's text, when the table has `includeFooter`.                                                     |
|           | `footerTemplate`                   | Builds custom footer cell content.                                                                              |
| Sorting   | `sortable`                         | Makes the header clickable to sort, emitting `forge-table-sort`.                                                |
|           | `initialSort`                      | Shows the column as sorted on first render. Pass an `ISortedColumn` to set its order in a multi-column sort.    |
|           | `sortDirection`                    | The direction `initialSort` shows.                                                                              |
|           | `preventUnsort`                    | Cycles between ascending and descending only, skipping the unsorted state.                                      |
| Filtering | `filter`                           | Renders a filter input for the column, when the table has `filter`.                                             |
|           | `filterDelegate`                   | The delegate, or a function returning one, that builds the filter input.                                        |
|           | `filterDebounceTime`               | Milliseconds to wait after the last change before emitting `forge-table-filter`. Defaults to 750.               |
| Layout    | `width`                            | The column's width, as a CSS width or a number of pixels.                                                       |
|           | `align`                            | Aligns the header and cells: `CellAlign.Left`, `Right`, or `Center`.                                            |
|           | `resizable`                        | Set to `false` to keep this column fixed when the table is `resizable`.                                         |
|           | `hidden`                           | Hides the column. Toggle it later with `showColumn()` and `hideColumn()`.                                       |
|           | `columnSpan`                       | Spans the cell across the next columns: a count, or `'all'` for the rest of the row.                            |
| Styling   | `cellStyle`                        | Inline styles for the column's body cells.                                                                      |
|           | `headerCellStyle`                  | Inline styles for the header cell.                                                                              |
|           | `footerCellStyle`                  | Inline styles for the footer cell.                                                                              |
| Behavior  | `stopCellTemplateClickPropagation` | Stops clicks inside the template's content from reaching the row, so they don't trigger row click or selection. |

## CSS-only table

For static content that never sorts, filters, or selects, the `forge-data-table` class styles a native `<table>` without the component. See <a href={`${import.meta.env.BASE_URL}developing/css-only-components/`}>CSS-only components</a>.

Example (A native table styled with the forge-data-table class.): `get_forge_blocks(blockId: "components/table/css-only/css-only")`

## Installation

### Registration

Import the table's entry point to register `forge-table`, along with the elements it renders internally: checkboxes, icons, tooltips, and expansion panels.

```ts
import '@tylertech/forge/table';
```

Elements that you render yourself, in a cell template or a filter delegate, are not registered for you. Import their entry points too.

```ts
import '@tylertech/forge/table';
import '@tylertech/forge/text-field';
import '@tylertech/forge/select';
import '@tylertech/forge/badge';
```

### Stylesheet

`forge-table` renders its rows into a native `<table>` in the light DOM, so its styles can't be encapsulated in the component like other Forge elements. They live in a global stylesheet instead.

If your app loads the global `forge.css` stylesheet, as the <a href={`${import.meta.env.BASE_URL}developing/installation/`}>installation guide</a> sets up, the table styles are already included and there's nothing more to do.

If you load individual Forge stylesheets instead of `forge.css`, add the table stylesheet once, globally:

```css
@use '@tylertech/forge/dist/table/forge-table';
```

If you aren't using Sass, import the compiled CSS from your JavaScript entry point instead (`import '@tylertech/forge/dist/table/forge-table.css';`), or link it from your HTML. Without one of these stylesheets, the table renders as an unstyled native table.

**Important:** in Angular, a component's styles are scoped to that component by default, so if you load the table stylesheet from a component's styles, it won't reach the table. Load it from your global styles (`styles.scss`), or wrap the import in `::ng-deep`.

### Types

Everything the table's API uses is exported from the package root and from `@tylertech/forge/table`: `ITableComponent`, `IColumnConfiguration`, the event detail types (`ITableSortEventData`, `ITableFilterEventData`, `ITableSelectEventData`, and others), and the `SortDirection` and `CellAlign` enums.

```ts
import { CellAlign, SortDirection, type IColumnConfiguration, type ITableComponent } from '@tylertech/forge';
```

The filter delegates are exported with the elements they build, `TextFieldComponentDelegate` from `@tylertech/forge/text-field` and `SelectComponentDelegate` from `@tylertech/forge/select`, as well as from the package root.

## Accessibility

### Give the table a name

A name tells screen reader users what a table holds before they start reading its cells, and lets them pick it out of a page's list of tables. `forge-table` renders its own `<table>` element, so `aria-label` or `aria-labelledby` on `<forge-table>` doesn't reach it. Use `labelledby` instead: the id (or space-separated ids) of the visible title, such as the heading in the card's header toolbar. The table applies it to its `<table>` as `aria-labelledby` and keeps it there when `data` changes. Note there's no `aria-` prefix.

```html
<forge-toolbar>
  <h2 slot="start" id="orders-title" class="text-heading3">Orders</h2>
</forge-toolbar>
<forge-table labelledby="orders-title"></forge-table>
```

For a table without a visible title, set `label` to a plain-text name instead. When both are set, `labelledby` takes precedence. When a visible title exists, point `labelledby` at it rather than copying its text into `label`, so the name stays in sync with what sighted users see.

```html
<forge-table label="Recent orders"></forge-table>
```

`label`, `labelledby`, and `describedby` were added in Forge 3.29.0. On earlier versions, set `aria-labelledby` on the rendered `<table>` with `table.querySelector("table")` after the table first renders.

### Describe the table

Use `describedby` to point at text that explains what the table shows, such as which records it includes or how it's sorted. Screen readers read the description after the name, so keep it to a sentence.

```html
<h2 id="orders-title" class="text-heading3">Orders</h2>
<p id="orders-summary">Orders placed in the last 30 days, newest first.</p>
<forge-table labelledby="orders-title" describedby="orders-summary"></forge-table>
```

### Element references

When the title or description has no id, such as an element you hold as a framework ref, set the `labelledByElements` and `describedByElements` properties to the elements themselves. They take precedence over `labelledby` and `describedby`.

```ts
table.labelledByElements = [titleElement];
table.describedByElements = [summaryElement];
```

### Don't use a table for layout

Reserve `forge-table` for actual tabular data — using it to lay out unrelated content makes the page harder to parse for screen reader users, who rely on table semantics to mean an actual data grid.

### Keyboard

`forge-table` is a static data table, not a grid, so it has no arrow key navigation. Tab moves through its interactive elements in document order: the select all checkbox and sortable headers, then each row's checkbox and any interactive content in its cells.

| Key             | Action                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------- |
| Tab / Shift+Tab | Moves focus to the next or previous sortable header, checkbox, or interactive cell content. |
| Enter / Space   | On a sortable header, sorts by that column, or reverses or clears the sort.                 |
| Space           | On a checkbox, selects or deselects the row, or every row from the header.                  |

### Sorting

Each sortable header is a real `<button>` inside a `<th scope="col">`, so it's announced as a button with the column name. The table sets `aria-sort` on the sorted column's header to `ascending` or `descending`, and removes it when the column is unsorted, so screen readers announce the sort state when users reach the header. Keep header text short and descriptive, because it becomes the button's name.

### Row selection

Every row checkbox is named "Select row" by default, and the header checkbox "Select all rows". On their own, those labels don't say which row a checkbox selects. Set `tooltipSelect` to a callback that names the row. The table uses the text as both the checkbox's tooltip and its accessible name.

```ts
table.tooltipSelect = (rowIndex, row) => `Select ${row.orderId}`;
```

Example (Selection whose checkboxes are named after each order, in a table named after the card title. Tab to a row checkbox and press Space to select it.): `get_forge_blocks(blockId: "components/table/selection/selection")`

### Filters

Each filter input is named by its delegate's label, so give every filter delegate one: `options.label` for `TextFieldComponentDelegate`, or `props.label` for `SelectComponentDelegate`. Don't use a placeholder in its place. A placeholder disappears once the user types and isn't a reliable accessible name.

### Interactive cell content

If a column renders an interactive control (a button, a link, a form field), make sure it's reachable and operable by keyboard, the same as it would be with a mouse. Give icon buttons an accessible label that names their row, like "More actions for ORD-101", because every row's button would otherwise have the same name.

### Clamped and long text

Line clamping only hides text visually, so screen readers still read all of it. For sighted keyboard users, make clamped cells focusable and add a tooltip with the full text that opens on focus, as shown in the usage page's <a href={`${import.meta.env.BASE_URL}components/table/usage/#long-text`}>Long text</a> section. Keep the tooltip's default `presentation` type so screen readers don't read the text twice.
