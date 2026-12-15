# Tree

Trees are interactive lists that allow users to navigate through hierarchical data.

**Experimental**

Tree is an experimental component in developer preview — its API and implementation may change in future versions, and there may be unresolved bugs. Use it with that in mind, and be prepared to update your code as it evolves.

## Overview

The tree component lets a user visualize and explore hierarchical sets of data in an organized, and collapsible format. It can be used for many different sets of data, including examples like directories, organization hierarchies, and file structures. Anything that has a dedicated hierarchy to it could leverage a tree structure for viewing and exploring relationships between items in the tree.

## Usage

`forge-tree` nests `forge-tree-item` children to let a user navigate hierarchical data, through `mode` (`single`, `multiple`, `leaf`, or `off`), `accordion`, `indentLines`, `selectionFollowsFocus`, and `disabled`, while each item carries its own `open`, `selected`, `lazy`, and `disabled` state. Use it for genuinely hierarchical data — folders, nested categories, an org chart; for a flat set of items, use a plain [list](./list.md) instead.

## Rules

**Do**

- Use a tree only for data that's genuinely hierarchical, not for a flat list styled to look nested.
- Set indentLines when the hierarchy is deep enough that indentation alone doesn't make the structure clear.
- Use lazy loading for a node whose children are expensive to fetch or render, rather than loading the whole tree up front.

**Don't**

- Don't use a tree for a flat set of items with no real parent/child relationship — use a list instead.
- Don't ship a tree as the only way to reach content that also needs a non-hierarchical path — it's easy to lose track of a deeply nested item.

## Basic usage

Nest `forge-tree-item` elements in each other's `children` slot to build the hierarchy; each item's `value` identifies it when selected.

Example (A three-level tree of nested items.): `get_forge_blocks(blockId: "components/tree/demo/demo")`

## Selection

Set `mode` to `single` (the default) or `multiple` to control how many items can be selected at once, or `leaf` to only allow selecting items with no children. Set `mode="off"` to disable selection entirely, and `selectionFollowsFocus` to select an item as soon as it's focused (single mode only).

## Reorderable

Set `reorderable` on the tree so users can move items by dragging. Each item shows a drag handle after its expand icon and checkbox. Dropping on the top or bottom edge of an item places the dragged item before or after it, and dropping on the middle of an item nests it inside, opening that item. Items can be moved to a different parent, but not into themselves, their descendants, or a different tree.

```html
<forge-tree reorderable>
  <forge-tree-item value="documents">
    Documents
    <forge-tree-item value="resume">Resume</forge-tree-item>
    <forge-tree-item value="cover-letter">Cover letter</forge-tree-item>
  </forge-tree-item>
  <forge-tree-item value="pictures">Pictures</forge-tree-item>
</forge-tree>
```

The tree moves the item in the DOM for you and dispatches a cancelable `forge-tree-item-reorder` event from the item first. Call `preventDefault()` on the event to apply the change yourself, such as when the tree is rendered from data by a framework. The event's `detail` includes the `item`, the `parent` and `previousParent`, and the new `index` and `previousIndex` among each parent's child items.

```js
const tree = document.querySelector('forge-tree');

tree.addEventListener('forge-tree-item-reorder', evt => {
  const { item, parent, index } = evt.detail;

  // Update your data model, then let your framework re-render the tree
  evt.preventDefault();
  moveNode(item.value, parent.value ?? null, index);
});
```

### Keyboard

Users can also move the focused item with Alt + Arrow up and Alt + Arrow down. See [accessibility](./tree.md) for how these move items between parents.

## Accordion behavior

Set `accordion` so opening one item automatically closes its siblings, instead of allowing multiple branches open at once.

## Lazy loading

Set `lazy` on a `forge-tree-item` for a node whose children should be fetched or rendered only when the item is first opened, rather than up front.

## Accessibility

### Keyboard interaction and ARIA

Tree implements the keyboard shortcuts and ARIA roles, states, and properties defined in the <a href="https://www.w3.org/WAI/ARIA/apg/patterns/treeview/">WAI-ARIA Tree View pattern</a> — arrow keys move focus between items, and the expanded/selected state of each item is exposed automatically. You don't need to hand-wire ARIA attributes yourself.

#### Reordering

When `reorderable` is set, dragging requires a pointer, so the tree also provides a keyboard alternative.

| Key              | Action                                                                                                                       |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Alt + Arrow up   | Moves the focused item up. An open item above it receives it as its last child, and a first child moves out of its parent.   |
| Alt + Arrow down | Moves the focused item down. An open item below it receives it as its first child, and a last child moves out of its parent. |

Focus stays on the moved item. The drag handle is hidden from assistive technology since the keyboard shortcuts perform the same actions.
