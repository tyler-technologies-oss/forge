# Tyler Forge™ MCP Server

Access Tyler Forge™ web component documentation directly in AI clients. Discover components, generate framework-specific code, validate APIs, and use design tokens correctly.

## Features

- **Version-aware**: Detects your installed Tyler Forge version and provides matching documentation, falling back to the latest published version (fetched from npm) if Forge isn't installed yet, and to a bundled snapshot as a last resort
- **Forge Blocks**: Pre-built UI patterns showing components working together in context (forms, tables, layouts, dashboards)—the canonical source of Forge markup for both single components and larger patterns
- **API Quick Reference**: Component docs lead with exact events, properties, attributes, slots, and CSS custom properties
- **UI Plans**: Generate and validate a machine-checkable plan (scaffold, regions, typography roles, icons) before writing composition-scale markup
- **Component Validation**: Verify generated code against actual component APIs
- **Design Tokens**: Access colors, spacing, typography, and other design tokens
- **Framework Guides**: Setup instructions for Angular, React, Vue, Svelte, and Lit
- **Guardrails (plugin only)**: `PreToolUse`/`Stop` hooks block common anti-patterns (inline styles, hand-rolled layout, skipped validation) as code is written

## Setup

Full setup steps for every client are on the [Forge docs site](https://tylerforge.design/developing/mcp-server/).

### Hosted server (Recommended)

The recommended way to use Forge MCP is the hosted server. Point your client at this URL; no sign-in is required:

```
https://forge-mcp-6ea25f585a82.herokuapp.com/mcp
```

- **Nothing to install**: no Node.js, npm or `npx`, and no local process to start
- **Always up to date**: new tools, blocks, rules and fixes reach every client as soon as they're deployed
- **Faster to start**: the server is already running, with component data and guidance loaded
- **Works in every client**, including Claude.ai, which only connects to MCP servers by URL

The hosted server answers from the latest published `@tylertech/forge`, since it can't read your project's `node_modules`. If your project is on an older version, use the [local server](#local-server-stdio).

**Claude Code:**
```bash
claude mcp add --transport http -s [scope] forge https://forge-mcp-6ea25f585a82.herokuapp.com/mcp
```

> `[scope]` must be `user`, `project`, or `local`. See [Claude Code MCP docs](https://docs.claude.com/en/docs/claude-code/mcp).

**Claude.ai and Claude Desktop:** Customize → Connectors → Add → Add custom connector, paste the URL, and choose **No sign in**.

**VS Code** (`.vscode/mcp.json`):
```json
{
  "servers": {
    "forge": {
      "type": "http",
      "url": "https://forge-mcp-6ea25f585a82.herokuapp.com/mcp"
    }
  }
}
```

**Codex CLI:**
```bash
codex mcp add forge --url https://forge-mcp-6ea25f585a82.herokuapp.com/mcp
```

**Gemini CLI:**
```bash
gemini mcp add --transport http -s [scope] forge https://forge-mcp-6ea25f585a82.herokuapp.com/mcp
```

Any other client that supports Streamable HTTP can use the same URL.

### Claude Code Plugin

The plugin adds a `/forge-design` skill and enforcement hooks on top of the MCP server, so Claude Code can't write Forge markup before planning from blocks, or finish before validating it. Most people don't need it, because the server already sends Forge's rules and workflow to the client. The plugin runs its own local copy of the server with `npx`, so don't add the hosted server as well. See the [plugin docs](https://tylerforge.design/developing/claude-code-plugin/) for auto-update and troubleshooting.

**Install:**
```bash
/plugin marketplace add tyler-technologies-oss/forge
/plugin install forge@tyler-forge
```

**Verify installation:**
```bash
/skills
```

> You may need to restart Claude or run `/reload-skills` if the skill doesn't appear.

**Update the plugin:**
```bash
claude plugin marketplace update tyler-forge
```

If you installed the plugin before the move to the Forge monorepo and updates stop working, re-add the marketplace:
```bash
claude plugin marketplace remove tyler-forge
claude plugin marketplace add tyler-technologies-oss/forge
claude plugin install forge@tyler-forge
```

**For local development:**
```bash
claude --plugin-dir /path/to/forge/plugin
```

### Local server (stdio)

Run the server on your own machine when your project is on an older Forge version (it reads your `node_modules`), when you work offline, or for custom agents that only run local servers. Requires Node.js >=20.10.

**Claude Code:**
```bash
claude mcp add -t stdio -s [scope] forge -- npx -y @tylertech/forge-mcp@latest
```

**Codex CLI** (`~/.codex/config.toml`):

```toml
[mcp_servers.forge]
command = "npx"
args = ["-y", "@tylertech/forge-mcp@latest"]
```

**Gemini CLI:**
```bash
gemini mcp add -t stdio -s [scope] forge npx -y @tylertech/forge-mcp@latest
```

**VS Code** (`.vscode/mcp.json`), or Command Palette → `MCP: Add Server...` → `Command (stdio)` → enter `npx -y @tylertech/forge-mcp@latest`:

```json
{
  "servers": {
    "forge": {
      "command": "npx",
      "args": ["-y", "@tylertech/forge-mcp@latest"],
      "type": "stdio"
    }
  }
}
```

**Claude Desktop** (Settings → Developer → Edit Config, `claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "forge": {
      "command": "npx",
      "args": ["-y", "@tylertech/forge-mcp@latest"]
    }
  }
}
```

### Self-hosting (Streamable HTTP)

The hosted server above runs this entrypoint. To run your own instance that MCP clients reach by URL, build and start it:

```bash
pnpm run build
pnpm run start:http   # listens on PORT (default 3000), serving POST /mcp
```

Requests from a browser must come from an allowed `Origin`, to guard against DNS rebinding. Requests with no `Origin` (non-browser clients) and loopback origins such as the MCP Inspector are always allowed. Set `FORGE_MCP_ALLOWED_ORIGINS` to a comma-separated list to allow more, or `*` to allow any.

Each client may send 600 MCP requests a minute; past that it gets a `429` with `Retry-After`. Set `FORGE_MCP_RATE_LIMIT` to another number of requests per minute, or `0` to turn the limit off. The limit is held in memory per process, so each Heroku dyno counts separately. On Heroku (where `DYNO` is set) or with `FORGE_MCP_TRUST_PROXY=true`, the client is the last `X-Forwarded-For` address; otherwise it's the socket address.

To deploy to Heroku, build and push a small deploy artifact (`dist/`, `templates/`, runtime dependencies, and a `Procfile`) instead of the whole monorepo:

```bash
node scripts/deploy-heroku.js                        # build and assemble .heroku-deploy/ only
node scripts/deploy-heroku.js --push --app forge-mcp # also force-push it to the Heroku app
```

Pushing requires the Heroku CLI to be logged in with access to the app. The apps live in the `forge-mcp` pipeline on the `tyler-forge-prototyping` team: `forge-mcp-next` is staging, for testing a branch before release, and `forge-mcp` is production. Deploy a branch to staging with `--app forge-mcp-next`, then promote it with `heroku pipelines:promote -a forge-mcp-next` once it's tested and merged.

The server speaks MCP 2026-07-28 and the 2025-era protocols from the same URL. A 2026-07-28 client can start with `server/discover`; an older client opens with `initialize` as before. Either way the server is stateless (no session is issued, and a fresh server handles each request), so it scales horizontally with no session affinity required. `GET /healthz` returns `200 ok` for platform health checks. The stdio binary negotiates the protocol the same way.

The server publishes a [Server Card](https://modelcontextprotocol.io/seps/2127-mcp-server-cards) at `GET /mcp/server-card`. It's public metadata (name, version, endpoint URL and supported protocol versions) that clients and registries can read before connecting. The card advertises the URL the request came in on, or `FORGE_MCP_PUBLIC_URL` when that's set, for example after moving to a custom domain.

### MCP Registry

The server is listed in the [MCP Registry](https://registry.modelcontextprotocol.io) as `io.github.tyler-technologies-oss/forge-mcp`, from `server.json`. That file lists the npm package (stdio) and the production remote. The registry checks npm ownership through `mcpName` in `package.json`, so publish an npm release that includes `mcpName` first, then publish the entry from this folder as a member of the `tyler-technologies-oss` GitHub org:

```bash
mcp-publisher login github
mcp-publisher publish
```

`pnpm version-packages` copies the package version into `server.json` (`scripts/sync-server-json.mjs`), so the entry matches each release.

Once deployed, point any Streamable HTTP-capable client at `https://<your-deployed-url>/mcp`, e.g.:

```json
{
  "mcpServers": {
    "forge": {
      "type": "http",
      "url": "https://<your-deployed-url>/mcp"
    }
  }
}
```

> **Note**: Detection of your locally installed `@tylertech/forge` (see Features above) only works when the server runs on your own machine via stdio, since it inspects your project's `node_modules`. A remotely hosted instance has no access to your local filesystem, so it always falls through to the same latest-published-version fetch (from npm/unpkg) that stdio uses when Forge isn't installed locally yet. If that fetch fails too (e.g. npm/unpkg is unreachable), it falls back to the bundled documentation baked into the deployed build.

## Core Concepts

### Forge Blocks

Blocks are pre-built UI patterns that show Forge components working together in context. They demonstrate real-world scenarios like login forms, data tables, application layouts, and dashboards—complete with proper layout, typography, spacing, and component composition.

**Why use blocks?**
- See how multiple components work together in realistic scenarios
- Handcrafted examples following Forge design system best practices
- Prevent common mistakes and ensure consistent UI patterns

**How to use blocks:**

```
# Search for blocks by functionality
get_forge_blocks(query: "login form")
get_forge_blocks(query: "data table with sorting")

# Find blocks using a specific component
get_forge_blocks(component: "forge-card")
get_forge_blocks(component: "forge-table")

# Browse by category
get_forge_blocks(category: "forms")
get_forge_blocks(category: "application-layout")

# Get full code for a specific block
get_forge_blocks(blockId: "src/blocks/forms/login")
```

### Component Documentation

Access complete API documentation—led by an API Quick Reference showing exact events, properties, attributes, slots, and CSS custom properties—so generated code uses the real API instead of a remembered one.

```
# Full API documentation
get_component_docs(componentName: "forge-dialog")

# Summary overview
get_component_docs(componentName: "forge-dialog", format: "summary")
```

For HTML usage examples, use `get_forge_blocks(component: "forge-dialog")` instead—every component has a dedicated block demonstrating its usage.

### Planning a page

For a page or feature, call `plan_forge_ui` once with what you intend to build. The server searches the blocks, then returns the chosen blocks' code, the docs' do/don't rules for every component in them, verified icons and the imports. Then write the markup and check it once with `validate_markup`.

```
plan_forge_ui(scope: "app", layout: "sidenav with app bar", features: ["summary cards", "recent applications table"], icons: ["search"])

# Check every Forge tag, attribute, slot, event and icon, plus the design rules (inline styles, heading styles, Forge components over styled divs)
validate_markup(html: "<forge-app-layout>…")
```

See [ADR-0002](docs/adr/0002-plan-forge-ui-server-does-lookups.md) for why the server does the lookups.

## Capabilities

### Tools

| Tool | Description |
|------|-------------|
| `plan_forge_ui` | Blocks with code, component rules, verified icons and imports for a page or feature in one call (call first) |
| `get_forge_blocks` | Fetch one block by id, or search blocks by functionality, component or category |
| `validate_markup` | Check a whole page: component API (tags, attributes, slots, events, icons) and the Forge design rules |
| `preview_forge_ui` | Render plain HTML live in the chat, with light and dark themes and three widths, in clients that show MCP Apps (claude.ai, Claude Desktop, VS Code, Cursor). Also returns the `validate_markup` report |
| `find_components` | Search components by name or functionality, or list them all |
| `get_component_docs` | One component's API documentation (full or summary) |
| `find_icons` | Search icons and verify icon names |
| `get_forge_guidance` | Component, design and developer guidance from the docs site (no topic lists every page) |
| `get_design_tokens` | Design tokens (colors, spacing, typography, etc.) |
| `get_version_migration_guide` | Migration guides between Forge versions |

#### Legacy tools

`generate_ui_plan`, `validate_ui_plan`, `list_components`, `validate_component_api`, `get_usage_guide`, `setup_framework`, `setup_icons` and `setup_typography` are replaced by the tools above and `get_forge_guidance` topics. They're still registered so older Forge plugins keep working. Set `FORGE_MCP_LEGACY_TOOLS=false` to hide them; the current plugin does.

### Instructions and guidance

The server sends the Forge rules and workflow as MCP server `instructions`, so every client gets them when it connects. They, and the pages `get_forge_guidance` returns, are fetched from the docs site (`https://tylerforge.design/skill/forge-design`) and cached for five minutes, so a docs change reaches users without a server release. If the site is unreachable the rules and page index fall back to a copy bundled at build time.

Set `FORGE_GUIDANCE_URL` to serve guidance from somewhere else, such as a docs preview deploy, or `FORGE_GUIDANCE_SOURCE=bundled` to serve only the copy bundled at build time (used on staging to test a branch's guidance).

### Resources

| URI | Description |
|-----|-------------|
| `forge://components` | All components overview |
| `forge://component/{tag}` | Specific component documentation (template, with tag completion) |
| `forge://installation` | Installation guide, from the docs site |
| `forge://usage` | Usage guide, from the docs site |
| `forge://framework/{name}` | Framework guides: angular, react, vue, svelte and blazor from the docs site, plus a bundled lit guide (template, with completion) |
| `forge://design-tokens` | All design tokens |
| `forge://design-tokens/{category}` | Token categories: color, spacing, typography, animation, border, elevation, shape, layering (template, with completion) |
| `forge://icons` | Icons guide, from the docs site |
| `skill://forge/{name}/…` | The Forge skills' files, for clients that support skills over MCP |
| `ui://forge/preview.html` | The `preview_forge_ui` view, for clients that show MCP Apps |

### Prompts

| Prompt | Description |
|--------|-------------|
| `mode` | Sets baseline rules for Forge-specific tasks |
| `build`, `prototype`, `review`, `setup`, `migrate` | The Forge skills, for clients that can't load MCP skills. Hidden from clients that can. |

## Recommended Workflow

1. **Plan** — Call `plan_forge_ui` with the scope, features and icons (or `get_forge_blocks` for a single component)
2. **Write** — Adapt the returned blocks; check `get_component_docs` only for an API the blocks don't show
3. **Validate** — Call `validate_markup` once with the whole page and fix everything it reports in one edit

## Development

**Commands:**
```bash
pnpm run dev    # Watch mode
pnpm run debug  # Test with MCP inspector
pnpm run build  # Build for production
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines. Issues and PRs welcome.

## License

Apache-2.0 License - see [LICENSE](LICENSE) file for details.

---

> **Note**: Always validate AI output against [official documentation](https://forge.tylerdev.io).

**Part of the [Tyler Technologies](https://tylerforge.design) Open Source initiative**
