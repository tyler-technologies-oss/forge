---
'@tylertech/forge-plugin': minor
---

feat(plugin): build Forge UI with `plan_forge_ui` and leave rule checks to `validate_markup`

- The skill's workflow is now: scope, then `plan_forge_ui`, then write, then `validate_markup`. Rules that `validate_markup` enforces are summarised in one line, and the reference index is compact.
- The write hook only gates on tool calls. A `plan_forge_ui` call satisfies both the blocks gate and the plan gate, and a passing `validate_ui_plan` still counts. Content checks moved to `validate_markup`.
- The hooks find the start of the turn from the last prompt, not the last tool result, so earlier calls in a turn count.
- The MCP server runs with `FORGE_MCP_LEGACY_TOOLS=false`, so only the lean tool set loads.
- The docs gained setup details from the retired setup tools (Angular binding, icon naming, typography CSS) and fixes to two icon examples.
