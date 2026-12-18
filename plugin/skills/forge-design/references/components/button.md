# Button

Buttons allow users to take actions and make choices with a single tap.

## Overview

Buttons communicate actions that users can take. They are typically placed throughout your UI in places such as dialogs, forms, cards, tables, toolbars, etc.

## Usage

`forge-button` handles every level of action emphasis through its variant, plus icons, anchor navigation, loading, and disabled states. Pick the variant that matches an action's emphasis level, reserve `filled` for the one primary action per view, and use `theme="error"` only for destructive actions.

## Rules

**Do**

- Use sentence case ("Start new").
- Use short, actionable verbs ("Submit", "Save", "Delete").
- Use the primary theme color.
- One filled button per group, placed at the end (right).
- Space adjacent buttons with --forge-spacing-medium (--forge-spacing-xsmall in dense layouts).

**Don't**

- Don't use more than one filled button per page or dialog.
- Don't put two filled buttons next to each other.
- Don't use color themes other than error — convey emphasis with the variant instead.
- Don't pair overlapping actions ("Start over" + "Cancel").

## Variants

Each variant maps to an emphasis level. Pick one per action, based on how important it is:

| Level     | Variant    | Use for                                                  |
| --------- | ---------- | -------------------------------------------------------- |
| Primary   | `filled`   | The single main action. At most one per page or dialog.  |
| Secondary | `tonal`    | An alternative to the primary action.                    |
| Tertiary  | `outlined` | A supporting action, or equal actions with no primary.   |
| Ghost     | `text`     | A low-emphasis action, such as dismiss, skip, or cancel. |

Example (The button variants, ordered from lowest to highest emphasis.): `get_forge_blocks(blockId: "components/button/variants/variants")`

**Deprecated**

The `raised` and `link` variants are deprecated and will be removed in the next major version. Use `filled` instead of `raised`, and a plain `<a>` element instead of `link`. The `forge-button--raised` and `forge-button--link` CSS-only classes are deprecated too.

## Theme

Buttons use the primary theme. Use `theme="error"` for destructive actions (the danger level): it keeps the button's emphasis level and changes only its color.

**Deprecated**

The `secondary`, `tertiary`, `success`, `warning`, and `info` themes are deprecated and will be removed in the next major version. Convey emphasis with the variant instead of color. To preview the change, load `forge-next.css` (or `forge-next-dark.css`): these themes then render as primary and `raised` renders as `filled`, with no markup changes.

Example (Primary is the default, and error is for destructive actions. The other themes are deprecated.): `get_forge_blocks(blockId: "components/button/themed/themed")`

## Grouping

Buttons in a group follow the emphasis hierarchy. Give each action a level, then use the matching variant. A danger button is an error-themed button at the primary (`filled`) or tertiary (`outlined`) level.

Order buttons by level from right to left: the highest emphasis at the end (right), lower levels to its left. Space buttons with `--forge-spacing-medium`. Groups have at most 3 buttons; move any extra actions into a `forge-menu`. Use at most one primary or danger primary button per group.

### With a primary action

| Actions                              | Layout (left to right)                             | Example                      |
| ------------------------------------ | -------------------------------------------------- | ---------------------------- |
| Primary + secondary                  | `tonal`, `filled`                                  | Save draft, Submit           |
| Primary + tertiary                   | `outlined`, `filled`                               | Back, Continue               |
| Primary + ghost                      | `text`, `filled`                                   | Cancel, Save                 |
| Primary + danger tertiary            | `outlined` + `theme="error"`, `filled`             | Delete, Save                 |
| Danger primary + secondary           | `tonal`, `filled` + `theme="error"`                | Cancel, Delete               |
| Danger primary + ghost               | `text`, `filled` + `theme="error"`                 | Not now, Delete              |
| Primary + secondary + tertiary       | `outlined`, `tonal`, `filled`                      | Back, Save draft, Submit     |
| Primary + secondary + ghost          | `text`, `tonal`, `filled`                          | Cancel, Save draft, Submit   |
| Primary + 2 secondary                | `tonal`, `tonal`, `filled`                         | Preview, Save draft, Publish |
| Primary + 2 tertiary                 | `outlined`, `outlined`, `filled`                   | Back, Export, Continue       |
| Primary + tertiary + danger tertiary | `outlined` + `theme="error"`, `outlined`, `filled` | Delete, Export, Save         |

### Without a primary action

| Actions                      | Layout (left to right)                               | Example               |
| ---------------------------- | ---------------------------------------------------- | --------------------- |
| 2 tertiary                   | `outlined`, `outlined`                               | Import, Export        |
| Tertiary + ghost             | `text`, `outlined`                                   | Dismiss, View details |
| 2 ghost                      | `text`, `text`                                       | Skip, Remind me later |
| 3 tertiary                   | `outlined`, `outlined`, `outlined`                   | Copy, Move, Rename    |
| 2 tertiary + danger tertiary | `outlined` + `theme="error"`, `outlined`, `outlined` | Delete, Move, Rename  |

## Size

Set `size` to match the button to the fields beside it. The five sizes share the field heights:

| Size          | Height | Icon size |
| ------------- | ------ | --------- |
| `extra-small` | 24px   | 18px      |
| `small`       | 32px   | 18px      |
| `medium`      | 40px   | 18px      |
| `large`       | 48px   | 20px      |
| `extra-large` | 56px   | 24px      |

Without `size`, buttons stay 36px tall (24px with `dense`). With `forge-next.css` loaded, they default to `medium` (40px). An explicit `size` takes precedence over `dense` and over `--forge-button-height`.

**Deprecated**

`dense` is deprecated in favor of `size`. Use `size="extra-small"`, which has the same 24px height. `dense` keeps working until the next major version.

## As a link

Wrap an `<a>` in a `forge-button` to get a navigation link styled as a button. Use this sparingly — buttons imply action, links imply navigation. If the action is "go somewhere", prefer a plain link.

Example (A button that navigates. Note the anchor child.): `get_forge_blocks(blockId: "components/button/anchor/anchor")`

## With an icon

Wrap an `<forge-icon>` in a `forge-button` to add an icon to the button. Icons can be placed at the start or end of the button label to reinforce the action.

Example (Icons go in the start slot for actions, end slot for directional cues.): `get_forge_blocks(blockId: "components/button/with-icon/with-icon")`

## Loading

Forge doesn't ship a built-in loading state on `forge-button`. To indicate a pending action, swap in a `forge-circular-progress` alongside the label.

Example (A spinner in the end slot conveys a pending action.): `get_forge_blocks(blockId: "components/button/with-circular-progress/with-circular-progress")`

## Disabled

Set `disabled` to remove a button from the tab order and prevent interaction — every variant supports it.

Example (Every variant supports disabled.): `get_forge_blocks(blockId: "components/button/disabled/disabled")`

## Accessibility

### Keyboard interaction

Every button must be reachable by keyboard, with a visible focus indicator, and pressing Space or Enter while focused must activate it the same as a mouse click.

### Accessible name

Give every button a visible label describing the action it performs. When there's no visible text — an icon-only button — provide one via `aria-label` instead.

### Contrast

Button text and its background must meet WCAG contrast requirements.
