# Landing Page Layout

The landing page layout arranges a themed header, one to three body columns, and a page footer into a responsive starting point for citizen-facing landing pages.

## Overview

The landing page layout is the front door of a citizen-facing application. It opens with a bold header (a title, calls to action, and an optional announcement on a gradient or photo background), follows it with one, two, or three columns of content, and closes with a dark page footer. The layout handles the header background, the column grid, and the tablet and phone breakpoints, so teams only supply the content.

Fill the columns with [cards](./card.md) and [structured cards](./structured-card.md). Use it on its own for a public site, or in the `body` slot of an [app layout](./app-layout.md) when the page also needs an app bar and navigation.

## Usage

`forge-landing-page-layout` places content through named slots: `secondary-title`, `main-title`, `action`, and `announcements` in the header; `top`, `left`, `center`, `right`, and `body-footer` in the body; and `footer` for the page footer. Set `mode` to `two-third` (the default), `equal`, `three`, or `single` to choose the body columns, `alignment` to `center` (the default) or `left` for the header text, and `size` to `normal` (1040px, the default) or `wide` (1280px) for the content width. Set `image-url-large` and `image-url-small` to replace the gradient with a photo. Use it for a landing or home page that introduces an application; for the inner pages of an app, use an [app layout](./app-layout.md) with page content in its body instead.

The landing page layout isn't included in the root `@tylertech/forge` import, so register it with its own side-effect import:

```javascript
import '@tylertech/forge/landing-page-layout';
```

## Slot locations

The header is built from `secondary-title`, `main-title`, `action`, and `announcements`, over a gradient (or the `image` slot). The body holds `top`, then the `left`, `center`, and `right` columns, then `body-footer`. The page `footer` sits below everything on a dark surface.

## Rules

**Do**

- Use the landing page layout for the landing or home page of a citizen-facing application.
- Keep the header short: a secondary title, one main title, and no more than two actions.
- Put time-sensitive news, like outages or holiday hours, in the `announcements` slot.
- Fill the body columns with cards and structured cards, and title cards with `text-heading3`.
- Add the `on-image` class to buttons in the `action` slot when the header has a background image.
- Set the page's main heading in `main-title`, and keep the heading levels in order below it.

**Don't**

- Don't use the landing page layout for the inner pages of an application. Use an app layout.
- Don't style the slotted titles with typography classes. The layout already styles them.
- Don't put content in the `center` slot unless `mode` is `three`. It's hidden in every other mode.
- Don't use a background image that's busy behind the title. Keep the header text legible.

## Basic usage

The default layout: a centered header with announcements, and a body with a two-thirds `left` column and a one-third `right` column.

Example (Every region of the landing page layout outlined and labeled by slot name.): `get_forge_blocks(blockId: "components/landing-page-layout/demo/demo")`

## Three column

Set `mode="three"` to add the `center` column between `left` and `right`. The columns stack into one at tablet widths and below.

Example (A centered header over three equal body columns.): `get_forge_blocks(blockId: "components/landing-page-layout/three-column/three-column")`

`mode="equal"` gives `left` and `right` half the width each, and `two-third` (the default) gives `left` two thirds.

## Single column

Set `mode="single"` to render only the `left` column at full width. Pair it with `alignment="left"` for content-focused pages, like an article or long-form details.

Example (A start-aligned header over one full-width body column.): `get_forge_blocks(blockId: "components/landing-page-layout/single-column/single-column")`

## With top content

Use the `top` slot for full-width content above the columns, like a row of highlights. When `top` is empty, the columns sit flush against the header; when it has content, the layout adds space between them. `body-footer` works the same way below the columns.

Example (A row of highlight cards in the top slot, above the two-thirds body columns.): `get_forge_blocks(blockId: "components/landing-page-layout/with-top-content/with-top-content")`

## With background image

Set `image-url-large` and `image-url-small` to show a photo behind the header. The layout renders a responsive picture that swaps sources at 768px, and darkens it with an overlay so the header text stays legible. For full control, slot your own `<img>` or `<picture>` into the `image` slot instead.

The default button colors don't have enough contrast on a photo. Add the `on-image` class to buttons in the `action` slot: text and outlined buttons turn white, and filled buttons turn white with a dark label.

Example (A photo header with on-image actions and an announcement, a conditions row, trail and activity cards, and a multi-column page footer.): `get_forge_blocks(blockId: "components/landing-page-layout/with-background-image/with-background-image")`

## In an app layout

Put the landing page layout in the `body` slot of an app layout when the page also needs an app bar and navigation. The app title is then the page's top heading, so the main title moves one level down.

Example (A landing page inside an application shell with an app bar and navigation drawer.): `get_forge_blocks(blockId: "application-layout/landing-page/landing-page")`

## Header alignment

The header text is centered by default. Set `alignment="left"` to align it, and the body columns, to the start of the page. When `announcements` has content, the header splits into two columns with the announcements at the end; when it's empty, the title and actions span the full width.

## Width

Set `size="wide"` to widen the header and body content from 1040px to 1280px. Override `--forge-landing-page-layout-content-width` or `--forge-landing-page-layout-content-width-wide` for another maximum width.

## Customizing the header

The header defaults to white text on a blue-800 to indigo-900 gradient in every theme. Change it with CSS custom properties on the layout:

- `--forge-landing-page-layout-header-gradient-start` and `--forge-landing-page-layout-header-gradient-end` set the gradient colors.
- `--forge-landing-page-layout-header-color` sets the title text color.
- `--forge-landing-page-layout-header-overlay-start` and `--forge-landing-page-layout-header-overlay-end` set the top and bottom of the overlay on a background image.
- `--forge-landing-page-layout-action-filled-background` and `--forge-landing-page-layout-action-filled-color` set the background and label colors of filled `on-image` buttons.

```css
forge-landing-page-layout {
  --forge-landing-page-layout-header-gradient-start: var(--forge-theme-primary);
  --forge-landing-page-layout-header-gradient-end: var(--forge-theme-tertiary);
}
```

## Responsive behavior

The layout responds to the viewport width without any configuration:

- **Tablet (900px and narrower):** the body switches to a four-column grid, and `three` mode stacks its columns.
- **Phone (768px and narrower):** the header stacks and centers, actions stack vertically, and every body column stacks into one.

## Accessibility

### Landmarks

The landing page layout is a visual layout. It doesn't add landmark roles, so give the page its structure through the elements you slot in:

- Use a `<footer slot="footer">` element so the page footer is exposed as the `contentinfo` landmark, and wrap each group of footer links in a `<nav>` with an accessible name.
- When the layout fills the whole page, wrap it in a `<main>` element. In an app layout, put it in the app layout's `body` slot, which is already the main content.

### Heading structure

The layout styles the `secondary-title` and `main-title` slots but doesn't set their roles or levels. Slot the page's main heading into `main-title` and keep the levels in order below it: card titles in the announcements and body columns sit one level below the main title. In an app layout, the app title is the page's top heading, so the main title moves one level down. Keep `secondary-title` as plain text, not a heading, so it doesn't add an extra level to the outline.

### Reading and tab order

Content is read and focused in the layout's order, not the order you write the slots in: the header titles, actions, and announcements, then `top`, `left`, `center`, `right`, `body-footer`, and finally `footer`. The same order applies when the columns stack on tablets and phones.

| Key         | Action                                                         |
| ----------- | -------------------------------------------------------------- |
| Tab         | Moves focus to the next interactive element in the layout.     |
| Shift + Tab | Moves focus to the previous interactive element in the layout. |

### Background image

The header background is hidden from assistive technology, and the image the layout renders from `image-url-large` and `image-url-small` has empty `alt` text, so it's treated as decoration. If the photo carries meaning, describe it in the page content instead. An image slotted into the `image` slot is hidden too.

### Color and contrast

The default header pairs white text with a dark gradient, and darkens background images with an overlay, so the title meets contrast requirements in every theme. When you change `--forge-landing-page-layout-header-gradient-start`, `--forge-landing-page-layout-header-gradient-end`, `--forge-landing-page-layout-header-color`, or the overlay colors, check that the header text and actions still meet a 4.5:1 contrast ratio. Add the `on-image` class to buttons in the `action` slot when the header has a background image, since the default button colors don't contrast with a photo.

In forced colors mode, such as Windows High Contrast, the layout hides the background image and overlay, draws the header on the system background color, and adds a border under the header so the header text stays legible.
