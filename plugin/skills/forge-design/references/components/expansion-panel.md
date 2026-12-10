# Expansion Panel

Expansion panels show summary content and reveal additional detail on tap, for progressive disclosure inside a card, list, or table.

## Overview

Expansion panels are lightweight containers that support progressive disclosure by highlighting important summary information and revealing additional details when expanded. They help focus designs by displaying critical information first while keeping secondary details accessible but not overwhelming. Expansion panels can stand alone or be integrated within various components including cards, navigation items, lists, and tables.

## Usage

`forge-expansion-panel` holds only the content you want to hide. Place its toggle button and any header content outside the panel, usually right before it, and set the panel's `trigger` to that button's id. The panel then toggles from the button, keeps the button's `aria-expanded` and `aria-controls` in sync, and rotates a `forge-open-icon` placed inside the button. Its other properties are `open`, `orientation`, and `name`. Give several panels the same `name` to form an accordion group where opening one closes the others, or wrap them in `forge-accordion` for the same effect scoped to a specific set of panels. Use it for progressive disclosure inside a [card](./card.md), [list](./list.md), or [table](./table.md) row. Content inside a closed panel stays findable by the browser's native find-in-page search — a match automatically opens the panel to reveal it.

## Rules

**Do**

- Put only the content you want to hide inside the panel, and place the trigger button and header outside it.
- Make the entire header clickable to toggle the panel, not just the open icon.
- Persist the summary content when a panel opens, rather than replacing it with the expanded detail.
- Leave multiple panels open at once unless there's a specific reason — like editing — to allow only one.

**Don't**

- Don't use the deprecated header slot — link a button outside the panel with trigger instead.
- Don't rely on editing inside an expansion panel for anything beyond a quick edit — prefer a dialog or a dedicated page.
- Don't shrink the clickable header below a comfortable touch target.
- Don't nest an accordion group inside another accordion group's panel.
- Don’t hide critical information that users need to see immediately.

## Basic usage

Place a button before the panel and set the panel's `trigger` to the button's id. A `forge-open-icon` inside the button rotates to reflect the open state.

Example (A single expansion panel toggled by the button before it.): `get_forge_blocks(blockId: "components/expansion-panel/demo/demo")`

## In a card

Put the toggle button at the top of a card and the expansion panel below it to expand the card downward instead of navigating away.

Example (A card whose header button toggles an expansion panel below it.): `get_forge_blocks(blockId: "components/expansion-panel/with-card/with-card")`

## Header actions

Put an action, like a favorite or edit icon button, in the header beside the toggle button. Because the header sits outside the panel, the action works on its own by pointer and keyboard and never opens or closes the panel. See the [Accessibility](./expansion-panel.md) tab for keyboard behavior.

Example (A card whose header has a favorite icon button beside the toggle.): `get_forge_blocks(blockId: "components/expansion-panel/with-header-actions/with-header-actions")`

## Interactive content

Forms and other controls in the panel's content work normally — the panel only toggles from its trigger, so typing, selecting, and pressing buttons inside it never closes the panel.

Example (A panel with a contact form in its content.): `get_forge_blocks(blockId: "components/expansion-panel/with-interactive-content/with-interactive-content")`

## Named group

Give several panels the same `name` to form an accordion group — opening one automatically closes the others sharing that name.

Example (Three panels sharing a name, so opening one closes the others.): `get_forge_blocks(blockId: "components/expansion-panel/named-group/named-group")`

## Trigger placement

The trigger button can be anywhere in the DOM, not just right before the panel — for example, outside the card that holds the panel. When the open icon isn't inside the trigger button, link it with the panel's `open-icon` attribute (see Open icon sync below). The referenced element needs to already be in the DOM when the panel initializes, so in an incrementally-rendered UI where that's not guaranteed, set the `triggerElement` property to a direct element reference instead — it isn't subject to that timing requirement.

Example (A button outside the card toggles the panel inside it via the trigger attribute.): `get_forge_blocks(blockId: "components/expansion-panel/with-unslotted-button/with-unslotted-button")`

## Open icon sync

A `forge-open-icon` nested inside the panel's trigger button automatically syncs its rotation to the panel's open state — no wiring required. To sync an open icon that lives elsewhere in the document, set `openIcon` to its id (subject to the same DOM-timing requirement as `trigger`), or set `openIconElement` to a direct reference when timing can't be guaranteed.

## Accordion

Wrap a set of panels in `forge-accordion` instead of giving them a shared `name` when you want the "only one open at a time" behavior scoped to a specific group of panels, regardless of `name`. It adds no visual styling of its own — pair it with a divider between panels for visual separation.

Example (An accordion wrapping three panels, with dividers between them.): `get_forge_blocks(blockId: "components/accordion/demo/demo")`

## Accessibility

### Trigger markup

Use a real `<button>` outside the panel as the interactive element that toggles it, give it a clear label, and link it with the panel's `trigger` attribute. Keep only the content you want to hide inside the panel. Don't place complex or interactive content inside that button — if the header needs more than the toggle itself, put that content beside the button instead of wrapping it all in one.

Make sure the trigger stays keyboard-focusable and can be activated from the keyboard, not just by pointer. A native `<button>` handles both.

### ARIA wiring

- Set `aria-expanded` on the trigger button to reflect the panel's open state, and update it when the panel opens or closes.
- Set `aria-controls` on the trigger button to reference the id of the expandable content.
- Give the expandable content itself `role="group"` (or another non-generic role).

Linking the button with the `trigger` attribute manages `aria-expanded` and `aria-controls` for you automatically. `aria-controls` points at the panel's first content element, which gets an id if it doesn't have one:

```html
<button type="button" id="button-id">
  Toggle panel
  <forge-open-icon></forge-open-icon>
</button>
<forge-expansion-panel trigger="button-id">
  <div role="group">Expandable content</div>
</forge-expansion-panel>
```

### Actions beside the trigger

Because the header sits outside the panel, other interactive elements in it, like an icon button beside the toggle, work on their own by pointer and keyboard and never open or close the panel. No extra handling is needed.

Example (A card whose header has a favorite icon button beside the toggle button. Tab to each one and press Enter or Space: the toggle opens and closes the panel, and the favorite button changes only its own state.): `get_forge_blocks(blockId: "components/expansion-panel/with-header-actions/with-header-actions")`

#### Deprecated header slot

If existing markup still puts its header in the panel's deprecated `header` slot, any other interactive element in that slot needs the `forge-ignore` handling described in <a href={`${import.meta.env.BASE_URL}developing/accessibility/#nested-interactive-elements`}>nested interactive elements</a> — otherwise clicking it will also toggle the panel. `forge-ignore` applies to the element it's set on and everything inside it, for both pointer and keyboard activation. Moving the header out of the panel and linking its button with `trigger` removes the need for it.

### Interactive content in the panel

The panel only toggles from its trigger, so form fields, buttons and other controls in its content work normally by pointer and keyboard without opening or closing it. Typing a space in a text field, pressing Enter on a button, or toggling a switch leaves the panel's open state unchanged.

Example (A panel with a contact form in its content. Open it, then type in the fields, pick a contact method, or use the checkbox and buttons: the panel stays open until its toggle button is activated.): `get_forge_blocks(blockId: "components/expansion-panel/with-interactive-content/with-interactive-content")`
