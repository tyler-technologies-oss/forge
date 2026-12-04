# App Launcher

The app launcher lets a user switch between related apps, browse every available app, and jump to custom links, from the app bar's end slot.

## Overview

App launcher is a persistent navigation component for users to switch context. It is a personal local map to navigate a product ecosystem. It lives in the user information section of app bar and is represented by the apps icon.

## Usage

`forge-app-launcher` opens a grid of `relatedApps` and `allApps` — each an object with `label`, `uri`, `iconName`, and an optional `target` — set as JS properties rather than HTML attributes, plus any number of custom `forge-app-launcher-link` entries in its default slot. It automatically switches between a popover on desktop and a dialog on mobile. Place it in the app bar's `end` slot, alongside the other [app bar](./app-bar.md) action buttons. Use it when people regularly need to jump between related applications in a larger ecosystem; for in-app navigation, use a [drawer](./drawer.md) or [menu](./menu.md) instead.

## Rules

**Do**

- Populate relatedApps with only the handful of apps most relevant to the user's current context.
- Reserve allApps for the complete catalog, surfaced through the launcher's own search and "view all" flow.
- Give every app option a real iconName so entries are easy to scan visually.
- Use app-launcher-link entries for a small number of fixed resources, like documentation or support — not for switching between apps.
- Set loaded once your app request finishes, so a user with no other apps sees the empty state instead of a loading skeleton.

**Don't**

- Don't use the app launcher for primary in-app navigation — use a drawer or menu instead.
- Don't populate relatedApps with more than a handful of apps — that defeats its purpose as a shortlist.
- Don't leave the header and section titles at generic defaults if your ecosystem has its own established terminology for them.
- Don't remove the launcher when a user has no other apps — set loaded so it shows the empty state.

## Basic usage

Set `relatedApps` and `allApps` once the apps are known. The launcher opens on the related apps, with a button to browse and search all of them, and shows any `forge-app-launcher-link` entries below.

Example (An app launcher with related apps, all apps, and custom resource links.): `get_forge_blocks(blockId: "components/app-launcher/demo/demo")`

## Lazy loading

To load apps only when someone needs them, listen for the `toggle` event and fetch the first time the launcher opens. It shows a loading skeleton until the apps arrive. Set `loaded` when the request finishes, so an empty response shows the empty state instead.

Example (Apps load from an API the first time the launcher opens.): `get_forge_blocks(blockId: "components/app-launcher/lazy-loading/lazy-loading")`

## Empty state

By default, empty `relatedApps` and `allApps` show the loading skeleton, because the launcher can't tell apps that haven't arrived yet from a user who has none. Set `loaded` once the request finishes. If both lists are still empty, the launcher shows "No applications found" instead, and any custom links stay visible. To show the skeleton again while you refetch, set `loaded` back to `false`.

```js
launcher.allApps = await fetchApps();
launcher.loaded = true;
```

Use the `empty-state-text` slot to change the message. It's also shown when a search matches no apps.
