# App Layout

The app layout provides a complete application shell with an app bar, responsive navigation drawer, and a body area for page content.

## Usage

`forge-app-layout` scaffolds an entire application: an [app bar](./app-bar.md) with logo, title, and actions; a navigation [drawer](./drawer.md) that sits beside the body on large screens and becomes a modal drawer on small ones; and a body area with optional header, footer, and side panels. Start every Forge app with it, put page content in the `body` slot, and let the layout handle responsiveness.

The app layout isn't included in the root `@tylertech/forge` import, so register it with its own side-effect import:

```javascript
import '@tylertech/forge/app-layout';
```

To fill the window, `<body>` needs `height: 100dvh; width: 100dvw; margin: 0; background-color: var(--forge-theme-surface-dim)`. Load `forge-core.css` from `@tylertech/forge/dist/forge-core.css` to get these, or set them yourself.

### Slots

- `app-bar-logo`, `app-bar-start`, `app-bar-center`, `app-bar-end`: content placed in the built-in app bar.
- `navigation`: the navigation drawer contents, typically a `forge-list` with `navlist`.
- `body`: the main page content. Use a `<main slot="body">` element.
- `body-header`, `body-footer`, `body-left`, `body-right`: regions scoped to the body area.
- `header`, `footer`, `left`, `right`: regions that frame the entire layout.

### Navigation drawer

On small screens the navigation becomes a modal drawer. Add `data-forge-app-layout-close` to any clickable item in the `navigation` slot to close the modal drawer when it's activated.

Set `use-mini-drawer` to collapse the drawer to an icon-only mini drawer, and add `mini-hover` to expand it while hovered.

The layout renders its own menu and close buttons on small screens. Use `menu-tooltip-text` and `close-aria-label` to customize or localize their labels.

### Current page

The navigation always shows which page the user is on. Set `selected` on that page's `forge-list-item` and `aria-current="page"` on its link. When the page changes, whether by a full page load, a router, or a script that swaps the view, move both to the new item. On a detail page with no navigation item of its own, keep the parent section's item selected and set `aria-current="true"` on its link instead.

```html
<nav slot="navigation" aria-label="Main">
  <forge-list navlist>
    <forge-list-item selected>
      <forge-icon slot="start" name="dashboard"></forge-icon>
      <a href="/dashboard" aria-current="page">Dashboard</a>
    </forge-list-item>
    <forge-list-item>
      <forge-icon slot="start" name="people"></forge-icon>
      <a href="/users">Users</a>
    </forge-list-item>
  </forge-list>
</nav>
```

## Rules

**Do**

- Use the app layout as the outermost structure for a full application page.
- Put navigation in the `navigation` slot so it adapts to screen size.
- Use a `forge-list` with the `navlist` attribute in the `navigation` slot.
- Put page content in a `<main slot="body">` element.
- Treat the app title as the page's h1 and start content headings at h2.

**Don't**

- Don't nest an app layout inside another app layout or a scaffold.
- Don't build a separate app bar and drawer by hand when the layout already provides them.
- Don't place primary page content in the side slots — those are for supplementary panels.
- Don't leave the navigation without a current item. Set `selected` on the current page's item and `aria-current="page"` on its link, and move both when the page changes.

## Basic layout

An app bar with a logo, title, and actions, a navigation list, and a body with a header toolbar and footer.

Example (A standard application shell.): `get_forge_blocks(blockId: "application-layout/basic/basic")`

## Accessibility

### Landmarks and headings

The built-in app bar renders as a `<header>` landmark, and its title is the page's `<h1>`, so start content headings at `<h2>`.

The layout doesn't add the other landmarks for you. Put page content in a `<main slot="body">` element, and wrap the navigation list in a `<nav slot="navigation">` so assistive technology exposes it as the navigation landmark. Give the `<nav>` an `aria-label` if the page has more than one.

```html
<forge-app-layout app-title="My Application">
  <nav slot="navigation" aria-label="Main">
    <forge-list navlist>...</forge-list>
  </nav>
  <main slot="body">...</main>
</forge-app-layout>
```

### Current page

`selected` only changes how the item looks. Screen readers announce the current page from `aria-current="page"`, so set it on the link inside the selected item, not on the `forge-list-item`, and move it along with `selected` whenever the page changes. Only one link in the navigation should have it.

### Navigation drawer on small screens

Below the breakpoint, the navigation opens in a modal dialog. The rest of the page is inert while it's open, and focus moves to its close button when it opens.

| Key           | Action                                                         |
| ------------- | -------------------------------------------------------------- |
| Enter / Space | On the menu button, opens the navigation drawer.               |
| Tab           | Moves focus between the close button and the navigation items. |
| Escape        | Closes the navigation drawer.                                  |

Add `data-forge-app-layout-close` to navigation items so the drawer closes when one is activated. Without it, the drawer stays open over the new page and users have to close it themselves.

### Labeling

The layout renders its own menu and close buttons on small screens. The menu button uses its tooltip, "Menu", as its accessible name, and the close button is labeled "Close navigation drawer". Set `menu-tooltip-text` and `close-aria-label` to change or translate them.

```html
<forge-app-layout app-title="Mi aplicación" menu-tooltip-text="Menú" close-aria-label="Cerrar el panel de navegación"> </forge-app-layout>
```

`menu-tooltip-text` and `close-aria-label` were added in Forge 3.30.0.

Buttons you slot into the app bar need their own names. See the [app bar accessibility guidance](./app-bar.md) for the menu, help, and notification buttons.
