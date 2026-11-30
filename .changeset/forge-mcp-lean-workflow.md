---
'@tylertech/forge-mcp': minor
---

feat(forge-mcp): plan a page in one call and enforce the design rules in `validate_markup`

- Adds `plan_forge_ui`. Pass the scope, features, layout and icons, and it returns the matching blocks with their code, the docs' do/don't rules for every component in them, verified icons, and the imports, in one response. It replaces `generate_ui_plan` and `validate_ui_plan` (see ADR-0002).
- `validate_markup` also enforces the Forge design rules. It flags inline styles, card titles styled above `text-heading3`, typography classes used as headings, styled divs and native tables in place of Forge components, unknown typography styles, icon subpath imports, and missing subpath-only imports. It reports every problem at once, grouped by rule with the fix and a `get_forge_guidance` topic.
- `FORGE_MCP_LEGACY_TOOLS=false` hides the tools the new flow replaces (`generate_ui_plan`, `validate_ui_plan`, `list_components`, `validate_component_api`, `get_usage_guide`, and the `setup_*` tools). They stay registered by default for older plugins.
- Shorter tool descriptions: the default tool list is about 25% smaller in bytes, and the lean set about half.
- `FORGE_GUIDANCE_SOURCE=bundled` serves only the guidance bundled at build time. `build:staging` bundles a local docs build.
