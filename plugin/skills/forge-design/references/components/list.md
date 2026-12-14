# List

Lists present a vertical, scannable group of related items, from plain text rows to full navigation menus.

## Overview

Lists display groups of related items in a vertical arrangement, making content easy to scan and act upon. They should be organized in logical order (alphabetical, chronological, or by priority) to help users quickly find what they need. List items can include text, icons, actions, and selection controls, with spacing achieved through dividers or white space for visual separation and improved readability.

## Usage

A list is built from two elements: `forge-list` is the container, and each `forge-list-item` inside it is one row. Use a list for related, primarily textual items; for content with three or more sortable dimensions, use a [table](./table.md) instead, and for content built around imagery or non-homogeneous data, use a [card](./card.md) instead.

### The list

`forge-list` sets defaults for every item it holds and controls the overall layout:

- `dense`, `indented`, `two-line`, `three-line`, `wrap` and `noninteractive` apply to every item, so you don't repeat them on each one.
- `navlist` styles the list as navigation, and `multicolumn` lays the items out in a responsive grid.
- `selected-value` (`selectedValue`) selects the items whose `value` matches. Set it to an array to select more than one.

### The list item

`forge-list-item` holds the row's content in slots, carries its own `value` to identify it, and marks itself selected with `selected`. Any of the list's defaults can also be set on a single item to change that row alone.

## List item anatomy

A list item has six slots:

- `start`: a leading icon, avatar, checkbox or radio.
- Default: the primary text. Slot a `<button>` or `<a>` here to make the whole row interactive.
- `secondary-text`: a supporting line, shown when the item is `two-line`, `three-line` or `wrap`.
- `tertiary-text`: a second supporting line, shown when the item is `three-line` or `wrap`.
- `end`: trailing content, like a badge, icon, icon button or switch.
- `additional-content`: content below the row, like an expansion panel (see [Expandable items](#expandable-items)).

## Rules

**Do**

- Sort list items in a logical order that makes the content easy to scan.
- Use icons in the start slot consistently — either every item has one, or none does.
- Set `two-line`, `three-line` or `wrap` on any item that shows more than one line of text, and put the extra lines in the `secondary-text` and `tertiary-text` slots.
- Use navlist styling when a list is functioning as navigation, such as inside a drawer.
- Use a `forge-divider` between sections of a list.
- Set `indented` on a nested list so its items sit inset from the parent list's items.

**Don't**

- Don't use a list for content that isn't primarily text — a card handles imagery better.
- Don't use a list when users need to sort or compare across three or more dimensions — use a table instead.
- Don't mix single-line and multi-line items in the same list without a good reason.
- Don't put a stack of your own `div`s in a list item's default slot without `two-line`, `three-line` or `wrap`. The row stays one line tall, so the content overflows and overlaps the rows around it.

## Basic usage

Each `forge-list-item` carries its own `value` for identifying which item was interacted with.

Example (A basic list of plain text items.): `get_forge_blocks(blockId: "components/list/demo/demo")`

## Interactive items

Slot a real `<button>` or `<a>` inside a list item and it automatically picks up hover and focus states.

Example (List items wrapping interactive buttons.): `get_forge_blocks(blockId: "components/list/interactive/interactive")`

## Selection

Selecting an item doesn't change its state on its own. When a user clicks an interactive item or presses Enter or Space on it, the item fires `forge-list-item-select`, which bubbles, with the item's `value` in `event.detail.value`. Listen for it on the list and update the selection yourself: set `selectedValue` on the list, or `selected` on the item.

```js
const list = document.querySelector('forge-list');

list.addEventListener('forge-list-item-select', ({ detail }) => {
  list.selectedValue = detail.value;
});
```

## Display-only items

Set `noninteractive` on an item, or on the list for every item, when a row shouldn't act as a single control, such as a read-only row with its own icon button in the `end` slot. The item no longer attaches itself to the button or link inside it: it doesn't fire `forge-list-item-select`, and the slotted control works on its own.

## Driving a list from another element

When focus stays in another element while the user moves through a list, such as a search field above a list of results:

- Set `active` on the item the user has moved to. It shows the item's focus style without moving focus to it.
- Set `focus-propagation="off"` on the items so clicking one runs its action without moving focus out of the field. The default, `allow`, moves focus to the item's button or link.

## Multi-line items

A list item is one line tall (48px) until you tell it otherwise. Content that is taller than the row, such as a title with details and a description, overflows it and overlaps the items above and below. Choose the height that matches the lines you show:

| Attribute    | Use it for                                                   | Put the extra lines in                         |
| ------------ | ------------------------------------------------------------ | ---------------------------------------------- |
| `two-line`   | A title and one supporting line                              | the `secondary-text` slot                      |
| `three-line` | A title and two supporting lines                             | the `secondary-text` and `tertiary-text` slots |
| `wrap`       | Text of unknown length that should wrap rather than truncate | the default slot                               |

Setting `two-line`, `three-line` or `wrap` on `forge-list` applies it to every item. Set it on an item to size that row alone, though a list reads best when its rows match.

Example (Two-line, three-line and wrapping items.): `get_forge_blocks(blockId: "components/list/multi-line/multi-line")`

Supporting lines truncate with an ellipsis. When the full text must stay visible, use `wrap`, or move the detail into a card or table. For a record with a status, details and a description, such as an incident or an alert, use a three-line item with a badge in the `end` slot.

Example (A list of incidents with a status icon, details, description and a trailing badge.): `get_forge_blocks(blockId: "lists/status-list/status-list")`

## As navigation

Set `navlist` on the list and pair each item with a leading icon and an anchor — the pattern used inside a [drawer](./drawer.md). Mark the active item with its own `selected` attribute, or set `selectedValue` on the list to match an item's `value` — either way, also add `aria-current="page"` to that item, since that's the attribute screen readers actually rely on to announce it as the current page.

Example (A navigation-styled list inside a drawer.): `get_forge_blocks(blockId: "components/list/navigation-menu/navigation-menu")`

## Expandable items

Nest an [expansion panel](./expansion-panel.md) inside a list item to show or hide additional content or a sub-list. Put that content in an element with `slot="additional-content"` — that's required for it to be visually and structurally separated from the item's main content, and announced correctly by screen readers. The panel holds only that content; link it to the item's button with `trigger`, and to an open icon in the item's `end` slot with `open-icon`.

```html
<forge-list-item>
  <button type="button" id="item-toggle">Item with more detail</button>
  <forge-open-icon slot="end" id="item-open-icon"></forge-open-icon>
  <forge-expansion-panel slot="additional-content" trigger="item-toggle" open-icon="item-open-icon">
    <p>Additional detail shown when expanded.</p>
  </forge-expansion-panel>
</forge-list-item>
```

## Indented

Set `indented` to indent all of a list's items. Use it for a nested list, such as a sub-list inside an expandable item, so the hierarchy reads at a glance.

```html
<forge-list indented>
  <forge-list-item>Child item</forge-list-item>
  <forge-list-item>Another child item</forge-list-item>
</forge-list>
```

## Multicolumn

Set `multicolumn` to lay out items in a responsive grid instead of a single column, for a longer list that doesn't need to be scanned top-to-bottom.

Example (A longer list laid out in a responsive multicolumn grid.): `get_forge_blocks(blockId: "components/list/multicolumn/multicolumn")`

## Accessibility

### Keyboard interaction

- Every active list item should be reachable by keyboard navigation, with a distinct visual style showing which one is currently focused.
- Pressing Space or Enter on a focused list item should activate it the same way a mouse click would.
- If a list item contains a checkbox or radio, make sure it can still be focused and toggled by keyboard.

### Roles

Give each list item a `role` attribute that describes what it's being used for, so screen readers can announce it correctly.

### Navigation lists

When a `navlist` is used for navigation, add `aria-current="page"` to the currently active item in addition to its visual `selected` state — that's the attribute screen readers actually rely on to know it's the current page.

### Expandable items

When nesting an expansion panel inside a list item, put its content in an element with `slot="additional-content"`. That's required for the content to be visually and structurally separated from the main list item content, and to be announced correctly by screen readers.

### Interactive elements in a list item

Placing more than one interactive element inside an interactive list item (like a checkbox alongside the item's main content) needs the same `forge-ignore` handling described in <a href={`${import.meta.env.BASE_URL}developing/accessibility/#nested-interactive-elements`}>nested interactive elements</a> — by default, only the list item itself receives pointer events.
