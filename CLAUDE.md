# Tyler Forge Monorepo

## Stack

- **Package manager**: pnpm 10.28.2+ (workspaces in `packages/*`)
- **Task runner**: Turbo
- **Node**: 22.12+

## Commands

Run from root via turbo:

```bash
pnpm build        # Build all packages
pnpm lint         # ESLint
pnpm format       # Prettier
pnpm test         # Run all tests
```

## Code Style

- ESLint 9 flat config (`eslint.config.js`)
- Prettier (config in root `.prettierrc`)
- Stylelint for SCSS

DO NOT add comments unless code is complex. Defer to configs.

### Syntax Preferences

- MUST use modern ESM (.js) extensions for all imports/exports
- Use `const` by default, only use `let` if reassignment is needed
- Use arrow functions for callbacks and methods where appropriate
- Use template literals for string concatenation
- Use object and array destructuring for cleaner code
- Use optional chaining and nullish coalescing for safer property access
- Use async/await for asynchronous code instead of promises
- Use default parameters and rest/spread syntax for cleaner function signatures
- Use concise object literal syntax when property names match variable names
- Use ternary operators for simple conditional expressions
- Use early returns to reduce nesting and improve readability
- Use JSDoc comments for complex functions and public APIs
- Always use visibility modifiers (public/private/protected) in TypeScript classes
- Use consistent naming conventions (camelCase for variables/functions, PascalCase for classes/types)
- Avoid using `any` in TypeScript unless necessary, prefer specific types or generics
- Use `readonly` for properties that should not be reassigned
- Always use braces for control structures, even for single statements
- Use consistent indentation (2 spaces) and line breaks for readability
- Avoid using magic numbers, use constants or enums instead
- Use descriptive variable and function names that clearly communicate their purpose
- Avoid deep nesting of code, refactor into smaller functions if necessary

## Testing

- Avoid accessing and/or testing internal implementation details, focus on behavior and user interactions, and test through public APIs and events.
- DO NOT access private properties or methods in tests, use public APIs to verify behavior.
  - If you find yourself needing to access private members, consider if the class design can be improved to expose necessary functionality through public methods.
- Use descriptive test names that clearly communicate the behavior being tested, following the pattern `should do something when condition`.

## Commits

- Conventional commits REQUIRED (commitlint enforced)
- Changesets for versioning - run `pnpm changeset` for changes
- Dependabot PRs for dev dependencies and lockfile-only updates need no changeset. Add a patch changeset when a published package's `dependencies` change, since Dependabot does not add one.

## Packages

- `packages/forge` - Web components library (see its CLAUDE.md)
- `packages/forge-tokens` - Global design tokens (JSON) and Sass utilities, built with Style Dictionary (see its CLAUDE.md)
- `packages/forge-react` - React adapter library (see its CLAUDE.md)
- `packages/forge-angular` - Angular adapter library (see its CLAUDE.md)
- `packages/forge-schematics` - Angular Schematics for generating custom element proxies (see its CLAUDE.md)
- `packages/forge-rich-text-editor` - Rich text editor Web Components, built on Tiptap (see its CLAUDE.md)
- `packages/forge-labs` - Experimental components (the lab tier), never stable; reaches forge internals through `@tylertech/forge/internal` (see its CLAUDE.md)
- `packages/forge-rich-text-editor-react` - React adapter for the rich text editor (see its CLAUDE.md)
- `packages/forge-rich-text-editor-angular` - Angular adapter for the rich text editor (see its CLAUDE.md)
- `packages/forge-ai` - AI chat interface presentational Web Components, built with Lit (see its CLAUDE.md)
- `packages/forge-adapter-codegen` - Shared adapter code generation, private to this repo (see its CLAUDE.md)
- `packages/forge-mcp` - MCP server for Forge (see its CLAUDE.md)
- `packages/forge-upgrade` - CLI that automates Forge upgrades via find/replace and codemods (see its CLAUDE.md)

Outside `packages/` (private, not published to npm):

- `blocks` - Pre-built HTML block templates (see Blocks below)
- `plugin` - Claude Code plugin for Forge: skills, hooks, and MCP registration (see its CLAUDE.md)
- `docs` - Astro documentation site, `forge-docs` (see its CLAUDE.md)

## Blocks

Blocks are pre-built HTML templates demonstrating Forge component patterns. Use the Forge MCP server to discover and retrieve blocks.

### Finding Blocks

- Use the `get_forge_blocks` MCP tool (`mcp__plugin_forge_forge__get_forge_blocks` when installed via the plugin) to work with blocks:
  - Call with no parameters to list all available blocks organized by category
  - Use the `query` parameter to search blocks by name, description, or tags
  - Use the `category` parameter to filter blocks by category
  - Use the `blockId` parameter to retrieve a specific block's HTML content (e.g., `blockId: "src/blocks/forms/login"`)
- ALWAYS use this MCP tool to find and reference blocks instead of browsing the local file system

### Block Guidelines

- ALL Forge apps typically start with the `forge-app-layout` component. It scaffolds an entire app structure—header, sidenav, content area, and footer—with built-in responsiveness. Use the "application-layout" category blocks as primary references for app structure.
- When creating new blocks with AI, ALWAYS review existing blocks first (via MCP tools) for references, code patterns, and conventions. This ensures consistency across all blocks.
- NEVER use placeholder attributes on form fields unless specifically asked to do so.
- Use `forge-file-picker` component for file uploads, not `<input type="file">`.
- When using `forge-app-layout` or `forge-app-bar`, the page title is the h1, so content headings should start at h2.
- `forge-select` uses a `label` attribute for its label, not a slotted `<label>` element (unlike `forge-text-field`).
- When creating forms, reference blocks from the "forms" and "application-layout" categories for typography, spacing, and layout patterns.
- When creating cards that require a header, body, and footer, use `forge-card` with a `forge-scaffold` (header and footer `forge-toolbar`s). `forge-structured-card` (`import '@tylertech/forge/structured-card'`, in `@tylertech/forge`) is an alternative, not the default.
