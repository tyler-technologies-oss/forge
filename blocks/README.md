# Forge Blocks

Pre-built HTML templates demonstrating Tyler Forge component patterns. Blocks are standalone, copy-paste-ready examples showcasing common UI patterns built with Forge web components.

## Quick Start

```bash
# Start dev server
pnpm dev

# Build blocks and generate screenshots
pnpm build
```

Visit `http://localhost:5173` to browse blocks during development.

## Commands

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start Vite dev server for local development |
| `pnpm build` | Build blocks, generate manifest, and capture screenshots |
| `pnpm generate-manifest` | Regenerate `manifest.json` from block metadata |
| `pnpm generate-screenshots` | Capture screenshots for blocks that changed |
| `pnpm check-responsive` | Check `@responsive` blocks for horizontal overflow at tablet and phone widths |

### Screenshot Generation Options

```bash
# Regenerate all screenshots (ignore cache)
pnpm generate-screenshots --force

# Only capture specific blocks
pnpm generate-screenshots --filter "login"

# Custom viewport size
pnpm generate-screenshots --width 1920 --height 1080
```

## Folder Structure

```
blocks/
├── src/
│   ├── blocks/              # Block categories
│   │   ├── application-layout/
│   │   ├── cards/
│   │   ├── components/
│   │   ├── data-display/
│   │   ├── dialogs/
│   │   ├── forms/
│   │   ├── lists/
│   │   ├── patterns/
│   │   ├── scaffold-examples/
│   │   ├── tables/
│   │   └── toolbars/
│   ├── includes/            # Base HTML template
│   │   └── base.html
│   ├── partials/            # Reusable HTML snippets (.hbs)
│   └── scripts/             # Build scripts
├── forge-register.ts        # Forge component registration
├── styles.css               # Shared styles
├── theme.scss               # Forge theme configuration
└── manifest.json            # Generated block index
```

Each block lives in its own folder: `src/blocks/<category>/<block-name>/`
- `<block-name>.html` - Block source
- `<block-name>.png` - Auto-generated screenshot
- `<block-name>.ts` - Optional TypeScript for interactivity

### Choosing a category

Blocks come in two tiers. Pick the tier first, then the folder:

| Tier | Folder | What goes there | Where it's shown |
|------|--------|-----------------|------------------|
| Component feature | `components/<component>/<feature>/` | One component, showing one feature or variant of its API (for example `components/table/sorting`). Other elements only appear in a supporting role. | As an example on that component's docs usage page. The `/blocks` gallery hides this category. |
| Pattern | A top-level use-case category (`tables/`, `cards/`, `forms/`, ...) | Several components composed into a reusable piece of a page (for example `tables/server-side`: a table, a paginator, search, and loading and empty states). | In the `/blocks` gallery. Usage pages can embed them too. |
| Template | `application-layout/` | A full page built on `forge-app-layout`, even when one component is the focus (for example `application-layout/table-with-filters`). | In the `/blocks` gallery. |

A top-level category named after a component, like `tables/` or `dialogs/`, holds patterns built around that component, not its features. If a block teaches an API, it belongs under `components/`. If it shows how to compose a section of a page, it belongs in a top-level category.

Moving a block changes its id and its published URL (`https://forge.tylerdev.io/blocks/v1/<category>/<name>/<name>.html`), so search the repo for the old path, including docs `blockUrl`s, before you move a block that's already deployed.

## Creating a Block

### 1. Create the block folder and HTML file

```
src/blocks/<category>/<block-name>/<block-name>.html
```

### 2. Add required metadata

Every block must start with metadata comments:

```html
<!--
  @block Block Display Name
  @description Brief description of the UI pattern
  @tags comma, separated, searchable, tags
-->
```

For overlays that only appear after a click (e.g. dialogs), add optional screenshot annotations so the generated screenshot shows the overlay open:

- `@screenshot-click <selector>` - element to click before capturing (e.g. `#open-dialog-btn`)
- `@screenshot-wait <selector>` - element to wait for after clicking (defaults to `forge-dialog[open], dialog[open]`)

If the click doesn't open anything, a warning is logged and a plain screenshot is captured instead.

Tag an `application-layout` block `page-pattern` when its body is a whole page (a detail page, a table with filters) rather than just the shell. The Forge MCP's `plan_forge_ui` offers these blocks for "page" or "view" requests in an existing app, and tells the model to keep the body and drop the shell.

Blocks verified to work at tablet (768px) and phone (375px) widths can add a bare `@responsive` flag (no value). It is written to the manifest as `responsive: true`, and the docs block viewer only shows its desktop/tablet/phone toggles for flagged blocks. Run `pnpm check-responsive` to check every flagged block for horizontal overflow at those widths (`--filter <name>` narrows it; `--all` checks unflagged blocks too, to find candidates), and confirm by eye that the layout is usable.

### 3. Add block content

Write your HTML using Forge components. The base template (`src/includes/base.html`) automatically provides:

- Document structure (`<!doctype>`, `<html>`, `<head>`)
- Tyler fonts (Roboto)
- Forge styles and Tailwind CSS
- Forge component registration
- Ready transition handling

```html
<!--
  @block Contact Form
  @description Simple contact form with validation
  @tags form, contact, input, validation
-->
<div class="p-large max-w-md mx-auto">
  <h2 class="forge-typography--heading4 mb-medium">Contact Us</h2>
  <form>
    <forge-text-field>
      <label slot="label">Name</label>
      <input type="text" required />
    </forge-text-field>
    <!-- ... -->
  </form>
</div>
```

### 4. Optional: Add body classes

Wrap content in a `<body>` tag to apply classes:

```html
<!--
  @block Full Page Layout
  @description Layout with custom background
  @tags layout
-->
<body class="bg-surface-container">
  <!-- content -->
</body>
```

### 5. Optional: Add interactivity

Create a TypeScript file with the same name for dynamic behavior:

```typescript
// src/blocks/tables/simple/simple.ts
import type { ITableComponent, IColumnConfiguration } from '@tylertech/forge';

const table = document.getElementById('my-table') as ITableComponent;

table.columnConfigurations = [
  { property: 'name', header: 'Name' },
  { property: 'status', header: 'Status' }
];

table.data = [
  { name: 'Item 1', status: 'Active' },
  { name: 'Item 2', status: 'Pending' }
];
```

Reference the script in your HTML:

```html
<script type="module" src="./simple.ts"></script>
```

### 6. Generate screenshot

Run `pnpm build` or `pnpm generate-screenshots` to capture the block screenshot.

## Using Partials

Partials are reusable HTML snippets for common patterns.

### Create a partial

Add a `.hbs` file in `src/partials/`:

```html
<!-- src/partials/status-badge.hbs -->
<forge-badge theme="success">Active</forge-badge>
```

### Use in a block

Reference with `{{> partial-name}}` syntax:

```html
<!--
  @block User Card
  @description Card with status badge
  @tags card, user, badge
-->
<forge-card>
  <h3>John Doe</h3>
  {{> status-badge}}
</forge-card>
```

## TypeScript Guidelines

When adding TypeScript to blocks:

- Import types from `@tylertech/forge` (main package)
- Define interfaces for data structures
- Use proper Forge component interfaces (`ITableComponent`, `IPaginatorComponent`, etc.)
- Type event handlers explicitly

```typescript
import type {
  ITableComponent,
  IColumnConfiguration,
  IPaginatorComponent
} from '@tylertech/forge';

interface IUserData {
  id: string;
  name: string;
  email: string;
}

const table = document.getElementById('users-table') as ITableComponent;
const paginator = document.getElementById('paginator') as IPaginatorComponent;

const columnConfigurations: IColumnConfiguration[] = [
  { property: 'name', header: 'Name' },
  { property: 'email', header: 'Email' }
];

table.columnConfigurations = columnConfigurations;

paginator.addEventListener('forge-paginator-change', () => {
  // Handle pagination
});
```

## Block Categories

| Category | Description |
|----------|-------------|
| `application-layout` | Full application shells with app bar, drawer, content areas |
| `cards` | Card-based layouts and patterns |
| `dialogs` | Modal dialogs and confirmation patterns |
| `forms` | Form layouts, validation patterns, input groups |
| `lists` | List views, management interfaces |
| `patterns` | Reusable UI patterns and compositions |
| `tables` | Data tables with sorting, pagination, filtering |
| `toolbar` | Toolbar configurations and action bars |

## How It Works

1. **Vite plugin** (`src/scripts/vite-plugin.ts`) transforms block HTML files at build time
2. **Block compiler** wraps content with the base template, processes partials
3. **Manifest generator** extracts metadata and creates `manifest.json`
4. **Screenshot generator** uses Playwright to capture rendered blocks

The base template includes a ready transition that waits for `forge-scaffold` to initialize before showing content, ensuring screenshots capture fully-rendered components.
