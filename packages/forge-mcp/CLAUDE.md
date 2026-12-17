# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with the `@tylertech/forge-mcp` package in the Forge monorepo. Root conventions (pnpm, turbo, conventional commits, changesets) apply; see the root CLAUDE.md.

## Commands

### Development Workflow

- `pnpm install` - Install dependencies (run from the monorepo root)
- `pnpm run build` - Compile TypeScript to dist/ and bundle manifests

### Code Quality

- `pnpm run lint` - Run ESLint to check code quality
- `pnpm run format` - Format code with Prettier
- `pnpm run format:check` - Check if code is properly formatted

### Testing

- `pnpm test` - Run all tests
- `pnpm test:watch` - Run tests in watch mode
- `pnpm test:coverage` - Run tests with coverage report

### Versioning & Release

Versioning is driven by changesets (`pnpm changeset` from the monorepo root). Releases are automated: merging to `main` opens a `chore: release (main)` PR, and merging that PR publishes to npm. Do not bump versions or publish by hand.

The Claude Code plugin (`plugin/`) that registers this server is versioned separately from forge-mcp; see `plugin/CLAUDE.md`. The plugin's `.mcp.json` runs `@tylertech/forge-mcp@latest`, so a forge-mcp release reaches plugin users without a plugin version bump.

### Data Flow

1. Server initialization loads CEM data from filesystem
2. **Resources** (`src/core/resources-handler.ts`): components, framework guides and design token categories are each served through a URI template with completion (`FORGE_RESOURCE_TEMPLATES`); the rest are fixed resources. Guides the docs cover (`docsPath` in `src/resources/static-resources.ts`) come live from the docs site; only content the docs lack (design tokens, the Lit guide) stays in `templates/`.
3. **Tool-Based Granular Access**: Tools provide filtered access to specific sections when needed
4. **Results for programs**: tools return the report the model reads as text content, and data for apps, CI and evals in the result's `_meta` (e.g. `design.tylerforge/markup-validation`), never in `structuredContent`. When `structuredContent` is present, Claude Code shows the model only that, which would hide the report.

### Key Patterns

- **Singleton Services**: All services (ResourceManager, CEMLoader, TemplateEngine) use singleton pattern
- **Async Initialization**: ResourceManager.initialize() must be called before use
- **URI Validation**: All resource URIs validated before processing

### TypeScript Configuration

- ES modules (`"type": "module"` in package.json)
- Compiled output goes to `dist/`
- Uses `.js` extensions in imports for ES module compatibility

### Resource Templates

Templates are located in the `/templates/` directory, and written in markdown with optional Handlebars syntax.

## Guidelines for Claude

When suggesting code changes or additions, please adhere to the following guidelines:

- DO NOT run the debug command to test changes, only run the build command.
- Always use pnpm to run commands. DO NOT use npm or pntml
- DO NOT generate fallback content for tools unless instructed otherwise.
- ALWAYS run pnpm format before finalizing changes to ensure consistent formatting.
- When renaming tools or resources, ensure all references are updated accordingly.
- Avoid introducing new dependencies unless absolutely necessary.
- Avoid rendering markdown directly in the code unless its small snippets. Prefer templates instead.

## Hosted deployment

- The server is on SDK v2 (`@modelcontextprotocol/server`) and serves MCP 2026-07-28 and the 2025-era protocols from one factory, `createForgeServer()` in `src/server.ts`: `createMcpHandler` for HTTP and `serveStdio` for the bin. Don't wire a transport with `server.connect()`, which only serves 2025-era clients and refuses `server/discover`, so clients would list no skills. Cache hints (`ttlMs`/`cacheScope`) are `CACHE_HINTS` in `src/server.ts`. `@modelcontextprotocol/sdk` (v1) is only a dev dependency, for the evals client.
- The Server Card (`GET /mcp/server-card`, `src/server-card.ts`) and `server.json` (the MCP Registry entry) share `REGISTRY_NAME` and `SERVER_DESCRIPTION`; `server-card.test.ts` checks they match `package.json` (`mcpName`, `version`). `pnpm version-packages` syncs the version into `server.json`. Publishing the registry entry is manual (`mcp-publisher`); never run it unasked.
- The hosted HTTP server (`dist/http.js`) runs on Heroku and is deployed manually with `node scripts/deploy-heroku.js --push --app <app>`. It builds the package and force-pushes a minimal artifact, not the monorepo. `src/http.ts` only primes caches and listens; request handling (Origin check, CORS, rate limiting, routing) is `createHttpServer()` in `src/http-server.ts`, tested over a real socket in `http-server.test.ts`.
- Heroku pipeline `forge-mcp` (team `tyler-forge-prototyping`): `forge-mcp-next` is staging, `forge-mcp` is production. Deploy branches to staging only; production gets what's on `main`.

## Tools and rules

- `plan_forge_ui` (`src/tools/plan/plan-forge-ui-tool.ts`) is the entry point for building UI: one call returns blocks with code, component rules, icons and imports. See `docs/adr/0002-plan-forge-ui-server-does-lookups.md`.
- `validate_markup` enforces the component API and the design rules. Design rules live in `src/services/markup-rules.ts`, one entry per rule id with its fix and guidance topic. Add a rule there (with a fixture in `markup-rules.test.ts`) rather than in the plugin hooks; the hooks only gate on tool calls.
- `block-catalog.test.ts` runs the validator over every block. `KNOWN_DRIFT` (API) and `KNOWN_RULE_DRIFT` (design rules) list blocks that still fail; remove an entry when its block is fixed.
- Tools throw on bad input or failed lookups; `ToolRegistry` (`src/tools/tool-registry.ts`) turns that into an `isError` result, validates arguments against `inputSchema`, adds the read-only annotations, and never caches error results. Don't return error text as a successful result. Only an unknown tool name is a protocol error (`-32602`).
- Server instructions (rules.md plus `templates/guidance/instructions.md`) must stay under 4,096 characters, where Claude Code truncates them. The docs build enforces `RULES_MD_MAX_CHARS`; `server-instructions.test.ts` checks the footer fits.
- Legacy tools (`LEGACY_TOOL_NAMES` in `src/tools/index.ts`) stay registered unless `FORGE_MCP_LEGACY_TOOLS=false`, which the current plugin's `.mcp.json` sets. Older plugins still call them.
- `evals/run-evals.mjs` measures tool calls, tokens and validator errors per prompt with `claude -p`; see `evals/README.md`.

## Guidance from the docs site

The server instructions, `get_forge_guidance`, the `mode` prompt, the skills (and their prompts), and the plan tool's subpath-only list come from the docs site at runtime (`src/services/guidance-service.ts`), published by `docs/scripts/build-forge-skill.mjs`. Change guidance in the docs, not here. `scripts/bundle-guidance.js` bundles `rules.md`, `rules.json` and `manifest.json` into `dist/bundled-guidance/` as the offline fallback. `FORGE_GUIDANCE_URL` overrides the base URL. Point hints at `get_forge_guidance(topic: "...")`, never at local `references/` paths.

The skills (`skill://forge/<name>/…`) are written in `docs/scripts/mcp-skills/` and published by `docs/scripts/build-mcp-skills.mjs` under `skills/`. `src/services/skills-service.ts` loads them into the SDK's skills catalog, which needs an `McpServer`, so `createForgeServer()` builds one. Keep skills procedural and point at tools for data: hosts bind a user's approval to each file's digest, so every byte change asks every user again.
