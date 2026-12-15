---
name: forge-blocks-authoring
description: This skill should be used when the user asks to "create a block for X", "turn the storybook demo into a block", "make blocks for the migrated component", or otherwise discusses adding an entry to the `blocks/` package (the pre-built HTML/CSS/TS gallery of Forge component patterns) based on a component's Storybook stories.
---

# Forge Blocks Authoring

Convert a component's Storybook story into a standalone, copy-paste-ready block in the root-level `blocks/` package. Read `blocks/README.md` first — it documents the folder structure and build pipeline; this skill covers the parts that aren't obvious from reading it alone.

## Locating source material

- Each component has only one story in this repo: the primary `Demo` at `packages/forge/src/stories/components/<name>/<Name>.stories.ts` (it backs the docs site's Playground tab). Read its `render` + `args` for the `demo` block. Other variants come from the docs page, git history (the extra stories and MDX were removed once the docs site replaced Storybook docs), or the source story in `forge-extended` for a migrated component.
- Check the component's `-constants.ts` for real accepted attribute/property values before copying a story's `args`. Stories carried over from `forge-extended` sometimes have stale arg values that don't match the current type union (e.g. an arg using a mode value that was renamed during migration) — trust the type definition, not the story.

## Where a block goes

`blocks/src/blocks/<category>/<block-name>/<block-name>.html`, optionally with a sibling `.ts` (interactivity) and/or `.css` (extra styles) of the exact same base name.

- A single component's usage examples go under `components/<component-name>/<variant>/`. `<variant>` is `demo` for the primary/default story, otherwise a short kebab-case name matching the story's purpose (e.g. `inline`, `css-only`, `dismissible`).
- Compositions of several components (a table with a paginator, search and loading/empty states; a card layout; a toolbar pattern) are patterns. They go in a top-level use-case category (`tables/`, `cards/`, `forms/`, ...), not under `components/`, even when one component is the focus. A top-level category named after a component holds patterns built around it, never its features. Usage pages can still embed these blocks.
- Full-page shells (app bar + drawer + content, etc.) go under `application-layout/` instead, as standalone named templates — they don't nest under a `components/app-layout/` folder and don't need to map 1:1 to stories. This includes page layouts built around one component, like `application-layout/table-with-filters`.
- The test: if the block teaches one component's API, it's `components/<name>/<feature>`. If it shows how to compose a section of a page, it's a top-level category. See "Choosing a category" in `blocks/README.md`.
- Moving a block changes its id and published URL, so grep the repo for the old path (docs `blockUrl`s included) before moving one that's already deployed.
- Before creating anything, check whether the category/component folder already has blocks (`ls blocks/src/blocks/components/<component-name>`) — don't duplicate existing coverage.

## Required metadata header

Every block HTML file starts with a comment; `pnpm generate-manifest` (run from `blocks/`) parses it and warns on anything missing:

```html
<!--
  @block Component — Variant
  @type component
  @description One sentence describing the pattern, written for someone scanning a gallery.
  @tags comma, separated, lowercase, searchable, terms
-->
```

- `@type` is one of `component`, `pattern`, `template` (default `pattern` if omitted — always set it explicitly). Simple single-component usage examples under `components/` are `component`. Full-page shells under `application-layout/` are `template`. Multi-component compositions (a toolbar pattern, a card layout) are `pattern`.
- Name format for component variants: `"<Component Display Name> — <Variant Display Name>"` (em dash, e.g. `Busy Indicator — Inline`).
- Tags convention for simple component blocks: `<component-name>, <variant>, storybook, component-example`.
- Overlay blocks whose main content only appears after a click (dialogs, etc.) add `@screenshot-click <selector>` (usually the trigger's `#id`). The screenshot script clicks it with reduced motion enabled, waits for `forge-dialog[open], dialog[open]` (or `@screenshot-wait <selector>` for other overlays), then captures. Never hardcode `open` in the markup just for the screenshot.
- `@responsive` (a bare flag, no value: not `@responsive true`) opts a block into the docs viewer's desktop/tablet/phone toggles. Blocks without it render at full width with no toggles. Add it only to blocks that genuinely work at 768px and 375px (typically `application-layout` templates, forms, and card grids), never to simple `components/` examples. See "Verifying a responsive block" below before adding it.

## Converting story markup to block markup

- Strip all Lit template syntax: `.property=${args.x}` bindings become plain attributes with a representative static value; `@event=${handler}` bindings are dropped unless you're wiring real interactivity (see below).
- Drop Storybook-only scaffolding: `argTypes`, `decorators`, `action()` calls, `storyStyles`.
- Keep the actual component markup and slot structure faithful to the story — don't invent a different composition than what's documented.

## Make interactive components actually work

Read `blocks/src/scripts/vite-plugin.ts` for how this works: if `<block-name>.ts` exists next to `<block-name>.html`, the build **auto-injects it as a module script** — do not add a `<script>` tag yourself.

Some existing blocks in this package only render a trigger button next to a closed/inert component (e.g. some `dialog`/`popover` variants) — that's a shortcut, not the standard to copy. **Default to wiring real behavior** whenever a block's whole point is an interaction (open/close, toggle, expand): query the trigger and the target element, add a real `addEventListener('click', ...)`, and mutate the actual property the component exposes (`.open = true`, not a class toggle, unless the component is genuinely CSS-driven). Example (`components/busy-indicator/demo/demo.ts`):

```ts
import type { IBusyIndicatorComponent } from '@tylertech/forge/busy-indicator';

const showButton = document.querySelector<HTMLElement>('forge-button');
const busyIndicator = document.querySelector<IBusyIndicatorComponent>('forge-busy-indicator');

showButton?.addEventListener('click', () => {
  if (!busyIndicator) {
    return;
  }
  busyIndicator.open = true;
  setTimeout(() => {
    busyIndicator.open = false;
  }, 3000);
});
```

Import the component's public interface type (`I<Name>Component`) from its package subpath (`@tylertech/forge/<name>`) for typed `querySelector` casts. If icons need registration, `IconRegistry.define([...])` from `@tylertech/forge/icon` (see existing `demo.ts` files under `components/dialog/`, `components/popover/` for the pattern) — but only register icons actually rendered without the `external` attribute.

## Styling: use Tailwind utility classes, not inline `style=`

`forge-tailwind` maps Forge design tokens onto Tailwind's utility scale — reach for a class before reaching for `style="..."`. Only fall back to inline styles for a one-off value with no token/utility equivalent.

Common mappings seen throughout `blocks/src/blocks/`:

| Need | Utility |
|---|---|
| spacing (padding/margin/gap) | `p-medium`, `gap-small`, `mt-small`, `mb-small` (scale: `xsmall`, `small`, `medium`, `large`, `xlarge`, ...) |
| flex/grid layout | `flex items-center gap-xsmall`, `grid grid-cols-1 lg:grid-cols-2 gap-medium` |
| surface/background color | `bg-surface`, `bg-surface-dim`, `bg-surface-container` |
| border color | `border-outline`, `border-outline-low`, `border-outline-high` (pair with plain Tailwind `border`) |
| border radius | `rounded-lg` / `rounded-xl` / `rounded-full` (mapped to Forge shape tokens) |
| positioning | plain Tailwind (`relative`, `absolute`, `z-10`) |
| arbitrary one-off size | Tailwind bracket syntax, e.g. `h-[300px]`, over a hand-written `style` attribute |

Example — a bounded demo container:

```html
<div class="relative h-[300px] rounded-lg border border-outline">
  <forge-busy-indicator open mode="inline" ...></forge-busy-indicator>
</div>
```

## Build and verify

Run everything from `blocks/`:

```bash
pnpm generate-manifest                                   # regenerates manifest.json, warns on missing/invalid metadata
pnpm generate-screenshots --filter "<component-name>" --force   # captures .webp for the new block(s)
```

`--filter` is a case-insensitive substring match against block `id`/`name` — it is **not** a regex, so `--filter "a|b"` will not match either; run it once per component name if creating blocks for multiple components in one session.

Then:

- Read the generated `.webp` back (`Read` tool supports images) and visually confirm it matches intent. Overlay blocks should show the overlay open; if you see only the trigger, add or fix `@screenshot-click` (the run logs a `⚠` warning when the click doesn't open anything).
- `npx prettier --check blocks/src/blocks/components/<component-name>` from repo root (blocks HTML/TS files are covered by the root Prettier config; there is no separate lint script for `blocks/`).
- Spot-check `blocks/manifest.json` for the new entries: correct `category`, `componentsUsed` list, `screenshot` path, and `responsive` value.

### Verifying a responsive block

Before adding `@responsive`, or after changing a block that has it:

```bash
pnpm check-responsive --filter "<block-name>"         # @responsive blocks only; fails on horizontal overflow at 768px and 375px
pnpm check-responsive --all --filter "<category>"     # any block, flagged or not, to find candidates
```

The check flags visible content that spills past the viewport edge, and allows content inside a horizontal scroll container that itself fits (e.g. a wide table). Passing it is necessary but not sufficient: it can't tell that a layout is cramped. Also capture the block at 375px with Playwright, `Read` the image, and confirm it is actually usable. Panels that stay side by side and crush the main content, titles wrapping one word per line, and truncated app bar actions all mean the block is not responsive, even when the check passes.
