# Forge design checklist

What a clean, professional Tyler Forge screen gets right. Each section names the guidance topic with the full rules; read it with `get_forge_guidance(topic: "…")` when you need the detail.

## Layout (`design/layout`)

- The app starts from `forge-app-layout`, with one navigation style for the whole app. Screens don't redesign the app bar or navigation.
- The body background is the dim surface, and content sits on cards. Don't nest a card in a card of the same surface.
- The page title and the primary page action live in the body header toolbar, not inside a card.
- Forms and reading content have a max width: about 672px for short forms and 768px for long ones. Wide screens get more columns, not wider fields.
- Side panels hold filters and supplementary detail, never the primary content.

## Containers

- Cards, dialogs and drawers use `forge-scaffold` with `forge-toolbar` header and footer, not custom CSS. On a card, set `no-padding` so the toolbars reach its edges.
- A table inside a card runs edge to edge (no card padding), and pagination sits in the card footer.

## Typography (`design/typography`)

- Page and dialog titles use `heading4`. Card and drawer titles use `heading3`. Section headings inside a surface use `heading2`.
- The `h1`–`h6` element follows the page outline. The app bar title is the `h1`, so content headings start at `h2`.
- Body text is `body2`; dense or secondary text is `body1`.
- Emphasis comes from text color (`text-high`, `text-medium`, `text-low`), never a custom size, weight or font.

## Spacing (`design/spacing`)

- Every gap and padding is a spacing token. `--forge-spacing-medium` (16px) is the default; off-scale values like 10px or 18px are wrong.
- Spacing follows relationship: closely related things get smaller gaps, and distinct sections get `--forge-spacing-xlarge`.
- Groups are spaced with `gap` on the container, not margins on the children. No space is added inside components.

## Color (`design/color`)

- Color comes from theme tokens, so light and dark themes both work. No hex values, custom gradients or shadows.
- Status uses the semantic colors with an icon or text, never color alone.

## Actions

- Actions live in toolbars: the body header for page actions, a container footer for container actions.
- One primary action per container, last (rightmost), as the `filled` button. The secondary action sits to its left as `tonal`.
- Icon-only buttons have an accessible name and a tooltip.

## States

- Every list, table and card that loads data has loading, empty and error states.
- An empty state says what's missing and how to add it, with the action to do so.
- Form errors appear in the field's support text, next to the field.

## Accessibility (`development/accessibility`)

- Every field has a visible label, and required fields are marked.
- Everything works with the keyboard, focus is always visible, and dialogs trap and return focus.
- Icons and images that carry meaning have a text alternative.
