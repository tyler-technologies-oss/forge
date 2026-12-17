# Multi Select Header

A multi select header shows how many items are selected and the actions that apply to them, in place of a table's or list's regular header.

## Overview

The multi select header is a toolbar that appears when people select one or more items in a table, list, or grid. It states what's selected, typically as a count, and holds the bulk actions that apply to the selection, such as delete or export. Its tinted background sets it apart from a regular header, so it's clear a selection is active.

It's typically paired with a table or list that supports multiple selection, and replaces that collection's header while the selection lasts.

## Usage

`forge-multi-select-header` builds on a [toolbar](./toolbar.md): set `text` to describe the selection, put action buttons in the `actions` slot, and slot text into `select-all-button-text` to show a select all button, which fires `forge-multi-select-header-select-all` when clicked. The toolbar's divider is hidden by default; set the `noBorder` property to `false` to show it. Use it only while at least one item is selected, and switch back to the collection's regular header when the selection is cleared. For a header that's always visible, like a page or card title with actions, use a toolbar instead.

## Rules

**Do**

- Show the multi select header only while at least one item is selected, in place of the collection's regular header.
- Keep `text` short and lead with the count, like "3 items selected", and update it as the selection changes.
- Put only actions that apply to the selected items in the `actions` slot.
- Give every icon button in `actions` an `aria-label`, like "Delete selected".
- Move less common actions into an overflow menu so the header doesn't overflow at narrow widths.
- Offer a select all button when the selection can extend past what's visible, like across pages of a table.

**Don't**

- Don't show the header when nothing is selected.
- Don't put actions that don't use the selection, like creating a new item, in the header.
- Don't override the header's background color, since it signals an active selection.
- Don't use a multi select header as a page or card title — use a toolbar.

## Basic usage

Set `text` to the selection count, add a select all button, and put the bulk actions in the `actions` slot, with less common ones in a menu.

Example (A multi select header with a selection count, a select all button, and download, delete, and overflow menu actions.): `get_forge_blocks(blockId: "components/multi-select-header/demo/demo")`

## Actions only

Leave out `select-all-button-text` when people can already select everything from the collection, such as with a header checkbox. The header then shows just the text and its actions.

Example (A multi select header with a selection count and a single delete action.): `get_forge_blocks(blockId: "components/multi-select-header/basic-implementation/basic-implementation")`

## Custom text

`text` accepts any string, so describe the selection in the words that fit the context, like the type of item or what happens next.

Example (A multi select header with custom selection text and no actions.): `get_forge_blocks(blockId: "components/multi-select-header/with-custom-text/with-custom-text")`

## Select all button

Slot text into `select-all-button-text` to show a select all button after the selection text. The button only appears when the slot has content.

Example (A multi select header with a selection count and a select all button.): `get_forge_blocks(blockId: "components/multi-select-header/with-select-all-button/with-select-all-button")`

The header doesn't change the selection itself. Listen for `forge-multi-select-header-select-all`, select the items in your own code, then update `text`. For a `forge-table`:

```js
header.addEventListener('forge-multi-select-header-select-all', () => {
  table.selectRows(table.data);
  header.text = `${table.data.length} items selected`;
});
```

## With a table

Show the header in place of a table's title toolbar while rows are selected. Listen for `forge-table-select` and `forge-table-select-all`, update `text` from `getSelectedRows()`, and hide the title toolbar while the header is showing. When the selection is cleared, hide the header and bring the title back.

Example (A card with a multiselect table whose title toolbar is replaced by a multi select header with a selection count and download and delete actions while rows are selected.): `get_forge_blocks(blockId: "components/multi-select-header/with-table/with-table")`

## Divider

The toolbar divider is hidden by default. Set the `noBorder` property to `false` to show it, for example when the header sits directly on a surface with no other separation from the content below.

```js
header.noBorder = false;
```

## Accessibility

### Keyboard interaction

The header itself isn't focusable. The select all button and every control in the `actions` slot follow the natural tab order, from start to end.

| Key           | Action                                                                    |
| ------------- | ------------------------------------------------------------------------- |
| Tab           | Moves focus to the next control: the select all button, then each action. |
| Shift + Tab   | Moves focus to the previous control.                                      |
| Enter / Space | Activates the focused button, or opens the focused menu.                  |

### Screen reader behavior

The selection `text` is read as plain text before the select all button and actions. The header doesn't announce changes to `text` on its own, so when the selection changes, announce the new count from your application, for example through a polite live region.

### Labeling

The select all button takes its accessible name from the text slotted into `select-all-button-text`, so make that text describe the action, like "Select all 120 items". Give every icon button in the `actions` slot an `aria-label` that names the action and its target, like "Delete selected" or "Download selected", since it has no visible text.

```html
<forge-multi-select-header text="3 items selected">
  <span slot="select-all-button-text">Select all</span>
  <forge-icon-button slot="actions" aria-label="Delete selected">
    <forge-icon name="delete"></forge-icon>
  </forge-icon-button>
</forge-multi-select-header>
```

### Focus management

The header usually replaces the collection's regular header when a selection starts, and is removed when it's cleared. If focus is on an action that removes the header, such as Delete selected, move focus to a sensible place afterwards, like the collection or its regular header, so it isn't lost.
