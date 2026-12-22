# Icon Button

Icon buttons are buttons that contain only an icon, and are used to represent actions or commands.

## Overview

Icon buttons communicate actions using visual icons instead of text labels. They pair with tooltips which show the action name for clarity and should be placed close to the content they act on. Icon buttons are ideal for saving space while maintaining functionality.

## Usage

`forge-icon-button` handles action emphasis through `variant`, `shape`, and `size`, plus toggle, anchor, and badge support. Since there's no visible label, always set an accessible name with `aria-label` and pair the button with a [tooltip](./tooltip.md) so its action is clear on hover or focus. Reach for a text [button](./button.md) instead when the action isn't widely recognizable from an icon alone.

## Rules

**Do**

- Use icon buttons for globally familiar, easily recognized actions (undo, edit, save, close).
- Always set an accessible label with aria-label, since the button has no visible text.
- Pair an icon button with a tooltip so its action is clear without relying on the icon alone.

**Don't**

- Don't use when the icon meaning might be ambiguous to users.
- Don't use when actions require a detailed explanation that can't be conveyed through a simple icon and tooltip.
- Don't use an icon button for a domain-specific or unfamiliar action — use a text button instead.
- Don't mix icon buttons and text buttons within the same group or table row.

## Variants

Pick the variant that matches the action's emphasis level, same as a [text button](./button.md): `icon` (the default) is ghost, for most toolbar and row-level actions; `outlined` is tertiary; `tonal` is secondary; and `filled` is primary, for the one main action in a view.

Example (The icon button variants, ordered from lowest to highest emphasis.): `get_forge_blocks(blockId: "components/icon-button/variants/variants")`

**Deprecated**

The `raised` variant and the `forge-icon-button--raised` CSS-only class are deprecated and will be removed in the next major version. Use `filled` instead.

## Theme

Icon buttons default to a neutral theme. Use `theme="primary"` to match primary buttons, and `theme="error"` for destructive actions.

**Deprecated**

The `secondary`, `tertiary`, `success`, `warning`, and `info` themes are deprecated and will be removed in the next major version. Convey emphasis with the variant instead of color. With `forge-next.css` loaded, these themes render as primary and `raised` renders as `filled`.

Example (Every theme available on an icon button. Themes other than default, primary, and error are deprecated.): `get_forge_blocks(blockId: "components/icon-button/themed/themed")`

### Default or primary

Icon buttons are often tools rather than calls to action, so the neutral default theme fits most of them. Choose the theme by the job the icon button does in the layout, then pick the variant for its emphasis.

| Theme     | Use for                                                                                         | Examples                                                                                                                         |
| --------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `default` | Tools and utility actions that sit alongside content and shouldn't compete with the main action | Toolbars, rich text editor formatting controls, overflow and context menu triggers, table row actions, close and dismiss buttons |
| `primary` | An icon-only action that carries the same emphasis as a primary button                          | The main action in a compact header, a send button in a message composer                                                         |
| `error`   | Destructive actions                                                                             | Delete, remove                                                                                                                   |

In a toolbar where icon toggles switch formatting on and off, keep the default theme so the toggles that are on read as selected state instead of as a call to action. With `forge-next.css` loaded, the default theme's tonal and filled variants and its toggles that are on use the neutral surface colors.

## Size

Set `size` to match the icon button to the buttons and fields beside it. The five sizes share the field heights:

| Size          | Size | Icon size |
| ------------- | ---- | --------- |
| `extra-small` | 24px | 16px      |
| `small`       | 32px | 18px      |
| `medium`      | 40px | 20px      |
| `large`       | 48px | 24px      |
| `extra-large` | 56px | 24px      |

Without `size`, icon buttons keep their `density`: 48px by default. With `forge-next.css` loaded, the default becomes 40px with a 20px icon, the same as `medium`; `density="small"` and `density="medium"` keep their sizes. Because `density="large"` is the default, it renders at 40px there too: set `size="large"` to keep 48px. An explicit `size` takes precedence over `density`, `dense`, and `--forge-icon-button-size`.

**Deprecated**

`density` and `dense` are deprecated in favor of `size`, and keep working until the next major version. The names don't map one to one, so convert by height:

- `density="small"` (24px) or `dense` → `size="extra-small"`, which has the same height and a smaller 16px icon
- `density="medium"` (36px) → no equivalent: choose `small` (32px) or `medium` (40px)
- `density="large"` (48px, the default) → `size="large"`

## Shape

Icon buttons are circular by default. Set `shape="squared"` for a rounded square. With `forge-next.css` loaded, squared is the default. `shape` always reflects to the attribute, so `shape="circular"` renders squared there too: set `--forge-icon-button-shape: var(--forge-shape-full)` to keep a circle. Icon buttons that hold a `forge-avatar` stay circular there, and stay 48px so the 40px avatar fits.

## Toggle

Set `toggle` for an icon button that represents a persistent on/off state — such as marking a favorite — and provide an `on` slot icon to swap in when `pressed` is true. Any icon can technically fill either slot, but the convention is an outlined-style icon for the default "off" state and a filled-style version of the same icon for the "on" slot, so the visual weight itself reinforces the state change.

Example (A toggle icon button in each variant, swapping icons between its default and on slot.): `get_forge_blocks(blockId: "components/icon-button/toggle/toggle")`

## As a link

Wrap an `<a>` inside a `forge-icon-button` to get a navigation link styled as an icon button.

Example (An icon button that navigates. Note the anchor child.): `get_forge_blocks(blockId: "components/icon-button/anchor/anchor")`

## With a badge

Pass a [badge](./badge.md) into the `badge` slot to overlay a count or dot indicator, most often for unread or new content.

Example (A numeric badge overlaid on an icon button.): `get_forge_blocks(blockId: "components/icon-button/with-badge/with-badge")`

## Loading

Swap in a `forge-circular-progress` in place of the icon to indicate a pending action.

Example (A circular progress indicator replaces the icon while the action is pending.): `get_forge_blocks(blockId: "components/icon-button/with-circular-progress/with-circular-progress")`

## Label aware

Wrap an icon button in a `forge-label` to give it a persistent, visible caption alongside its accessible label — useful when an icon alone may not be immediately familiar to every user.

Example (A forge-label caption sits beneath the icon button.): `get_forge_blocks(blockId: "components/icon-button/with-label/with-label")`

## Accessibility

### Labeling and keyboard activation

- Make sure every icon button can be reached by keyboard navigation, with a visible focus cue.
- Give it an `aria-label` or `aria-labelledby` describing its purpose — an icon alone isn't enough for assistive technology.
- Pressing Space or Enter while an icon button is focused should activate it the same way a mouse click would.
- If color is used to convey state (like a toggled-on state), pair it with an additional cue for users with color perception deficiencies.
