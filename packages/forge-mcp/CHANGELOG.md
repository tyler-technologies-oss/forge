# @tylertech/forge-mcp

## 1.6.0

### Features

- a7cc076: **forge-mcp**: `validate_markup` now flags a `forge-list-item` that stacks several lines of content without `two-line`, `three-line` or `wrap`, since the row stays one line tall and the content overlaps its neighbors
- e544152: **forge-mcp**: `plan_forge_ui` with `scope: "feature"` now ranks page-pattern blocks (detail page, table with filters, table with detail sidesheet) for phrases that ask for a page or view, and says to keep the body and drop the app shell
- d2617c0: **forge-mcp**: `plan_forge_ui` now includes the `forge-list` do and don't rules when a feature describes list-like content (lists, feeds, incidents, alerts, notifications, activity), even when the matched block doesn't use a list

### Bug Fixes

- e544152: **forge-mcp**: include the readable script of JS-configured blocks (table columns, cell templates, data) in `get_forge_blocks` and `plan_forge_ui`, instead of a `<script src>` tag the model can't read

### Documentation

- 4380d78: **forge-angular**: deprecate the `forgePopover` directive, `ForgePopoverModule`, and `PopoverService` in favor of a declarative `<forge-popover anchor>` placed after its trigger (removal in 4.x), and update the v3 migration guide

### Other Changes

- 2b5a888: Add easing tokens named for what they're for, and retune the defaults so interface motion starts fast and settles gently.
  - New `easing-move` (`cubic-bezier(0.77, 0, 0.175, 1)`) for things that move, resize or rotate while on screen.
  - New `easing-drawer` (`cubic-bezier(0.32, 0.72, 0, 1)`) for drawers and sheets sliding in from an edge.
  - New `easing-gentle` (`cubic-bezier(0.25, 0.1, 0.25, 1)`) for color, hover and other soft changes.
  - `easing-standard` is now `cubic-bezier(0.23, 1, 0.32, 1)` (was `cubic-bezier(0.2, 0, 0, 1)`), the default for anything entering or leaving.
  - `easing-decelerate` now matches `easing-standard`. Its old curve (`cubic-bezier(0, 0, 0, 1)`) jumped most of the way in the first few frames and then stalled.
  - `easing-decelerate`, `easing-accelerate`, `easing-emphasized`, `easing-emphasized-accelerate` and `easing-emphasized-decelerate` are deprecated and will be removed in the next major version. Use `easing-standard` in place of the first four, and `easing-drawer` in place of `easing-emphasized-decelerate`. They still work until then.
  - Every easing token now has a description, which shows on the docs site.

  Components now use the token that fits each motion: `standard` for enter and exit (popover, dialog, tooltip, backdrop, toast, badge, radio and the checkbox mark); `move` for on-screen movement (open icon, switch handle, expansion panel, view switcher, mini drawer, meter, dialog dragging, avatar size, table sort icon, color picker handle and the CSS-only field label); `drawer` for drawers, sheet dialogs, the bottom sheet and split view panels; and `gentle` for color and hover changes (buttons, icon buttons, FAB, button toggle, chips, field surface, checkbox background, step icons, table rows, progress theme changes and the secret reveal).

## 1.5.1

### Features

- b48ce29: **forge-mcp**: suggest "detail page" as a `plan_forge_ui` layout, matching the new detail page block

## 1.5.0

### Features

- fa30f2f: **forge-mcp**: cut the number of tool calls and the size of responses needed to build a page
  - Adds `validate_markup`, which checks every `<forge-*>` tag, attribute, slot, event, component CSS custom property, and `<forge-icon name>` in a markup fragment in one call, with line and column and suggested fixes. Supports Angular, React, Vue, Svelte, and Lit template syntax.
  - `validate_component_api` and `validate_markup` accept a `version` so results can be checked against a specific `@tylertech/forge` release, and say which version they checked.
  - Fixes false positives in API validation: attributes that are declared as Lit properties but missing from the manifest (for example `forge-badge` `theme` and `strong`), `default` as an alias for the unnamed slot, and `name`/`form` on form-associated components.
  - `validate_ui_plan` only rejects a page-title heading that is assigned inside a card, reports every problem in one response, and supports a `page_header` region. `generate_ui_plan` returns only a `main` region for `single-feature` pages.
  - `get_forge_blocks` returns just the component markup by default (`format: "full"` restores the document), drops weak search matches, and returns the best match's code in the same call with `include_code`.
  - `find_icons` accepts `queries` and `verify`, and only returns import snippets with `include_usage`.
  - Passing validation responses are one line.
- fa30f2f: **forge-mcp**: plan a page in one call and enforce the design rules in `validate_markup`
  - Adds `plan_forge_ui`. Pass the scope, features, layout and icons, and it returns the matching blocks with their code, the docs' do/don't rules for every component in them, verified icons, and the imports, in one response. It replaces `generate_ui_plan` and `validate_ui_plan` (see ADR-0002).
  - `validate_markup` also enforces the Forge design rules. It flags inline styles, card titles styled above `text-heading3`, typography classes used as headings, styled divs and native tables in place of Forge components, unknown typography styles, icon subpath imports, and missing subpath-only imports. It reports every problem at once, grouped by rule with the fix and a `get_forge_guidance` topic.
  - `FORGE_MCP_LEGACY_TOOLS=false` hides the tools the new flow replaces (`generate_ui_plan`, `validate_ui_plan`, `list_components`, `validate_component_api`, `get_usage_guide`, and the `setup_*` tools). They stay registered by default for older plugins.
  - Shorter tool descriptions: the default tool list is about 25% smaller in bytes, and the lean set about half.
  - `FORGE_GUIDANCE_SOURCE=bundled` serves only the guidance bundled at build time. `build:staging` bundles a local docs build.
- fa30f2f: **forge-mcp**: serve Forge rules and guidance live from the docs site

  The server now sends the Forge rules and workflow as MCP `instructions`, and the new `get_forge_guidance` tool returns component, design, and developer guidance pages, all fetched from tylerforge.design so docs changes reach users without a release. The `forge_mode` prompt includes the rules, and `generate_ui_plan` reads the subpath-only component list from the docs site.

- d6af4c4: **forge-mcp**: rate limit the hosted HTTP server

  Each client may send 600 MCP requests a minute to the Streamable HTTP server (`dist/http.js`); past that it gets a `429` with `Retry-After`. Set `FORGE_MCP_RATE_LIMIT` to change the limit, or `0` to turn it off. On Heroku the client is read from `X-Forwarded-For`. The stdio server is unchanged.

- 973ab56: **forge-mcp**: report tool errors the way the MCP spec expects and harden the hosted server
  - Tool failures come back as `isError` results the model can read and correct, instead of `-32603` protocol errors. Arguments are validated against each tool's `inputSchema`, so `get_forge_blocks(limit: "abc")` is now an error, and the error shows how to call the tool. An unknown tool name is `-32602`.
  - Every tool has a `title` and `readOnlyHint`, `idempotentHint` and `openWorldHint: false` annotations (the tools that fetch only reach Forge's own docs, CDN and npm packages). `validate_markup` no longer accepts `markup` as an alias for `html`. Legacy tools say "Deprecated: use …" in their description.
  - The tool result cache is bounded (LRU, 5-minute TTL), skips `validate_markup`, and never caches error results.
  - Concurrent icon lookups share one catalog request, so a failed load no longer reports real icons as missing. Blocks and icon fetches time out after 10s, and the blocks manifest refreshes every 5 minutes, serving the last good copy if a refresh fails.
  - The server instructions fit under Claude Code's 4,096-character limit, which was cutting off their last line.
  - HTTP: requests from a browser `Origin` that isn't loopback or listed in `FORGE_MCP_ALLOWED_ORIGINS` get a 403. CORS echoes the allowed origin and allows the `Authorization`, `Mcp-Method`, `Mcp-Name` and `Last-Event-ID` headers.

## 1.4.0

### Features

- a4d4c99: **forge-mcp**: show which `@tylertech/forge` version `validate_component_api` checked against

  Validation results now name the package version and whether it came from the project's install, the latest published release, or the bundled snapshot. When an API is unmatched against an installed version, the response notes that it may have been added in a newer release, rather than presenting it as a typo.

### Bug Fixes

- a4d4c99: **forge-mcp**: default the `generate_ui_plan` template's `page_title` to `text-heading4`, matching the forge-design skill
- a4d4c99: **forge-mcp**: tailor `generate_ui_plan` import guidance to the framework, so Angular projects are told to import `ForgeXModule` from `@tylertech/forge-angular` instead of side-effect imports

## 1.3.2

### Bug Fixes

- 275a834: **forge-mcp**: point `validate_ui_plan` hints at the generated forge-design skill references (`references/design/typography.md`, `references/components/table.md`)

## 1.3.1

### Bug Fixes

- 61e5142: **forge-mcp**: recommend per-component side-effect imports instead of definition functions, and align installation CSS guidance with the Forge docs

## 1.3.0

### Minor Changes

- 201bee2: feat: require Node.js >=20.10 (Node 18 is no longer supported)

  fix: report the package version as the MCP server version instead of a hardcoded `0.1.0`

## 1.2.0

### Minor Changes

- 42986f7: Treat former `@tylertech/forge-extended` components as core Forge components. The bundled manifest and package discovery now only use `@tylertech/forge` (>=3.17.0), and side-effect imports point to `@tylertech/forge/<component>`.

## 1.1.0

### Minor Changes

- 7c38800: Block-first redesign of the Forge MCP server and `forge-design` skill:
  - Add `get_forge_blocks` tool for fetching and listing ready-made Forge UI code blocks, now the canonical source of Forge markup for both single components and larger patterns.
  - Rework `get_component_docs` to surface an API Quick Reference (events, properties, attributes, slots, CSS custom properties) instead of prose usage examples; remove the `usage-examples` resource and redundant reference stubs.
  - Add `generate_ui_plan` and `validate_ui_plan` tools for planning and validating UI composition before code is written.
  - Add a PreToolUse hook and anti-patterns reference that catch common Forge misuse (inline styles, wrong layout components, etc.).
  - Rework the `forge-design` skill around block-first routing with scope detection, consolidated dialog skills, and expanded references.
  - Add caching for Forge tool calls and fix `BLOCKS_BASE_URL`, icon import paths, and block-by-category lookup.

## 1.0.1

### Patch Changes

- 0a8b91d: update forge mode with rules for using forge vs forge-extended
- e847a70: Allow using bundled manifest if package is not installed
- 0a8b91d: fix usage examples for forge extended

## 1.0.0

### Major Changes

- b5eb80a: Initial release

### Minor Changes

- b840f3c: Added a new component API validation tool
- 600d627: Update dependencies
- b840f3c: Added new `validate_component_api` tool
- a15170f: Add support for MCP prompts and added initial `forge_mode` prompt
- 9e79b36: Expose CSS-only classes in component docs and update select usage example
