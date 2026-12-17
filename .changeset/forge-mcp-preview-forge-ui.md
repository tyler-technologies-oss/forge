---
'@tylertech/forge-mcp': minor
---

feat(forge-mcp): add `preview_forge_ui`, a live preview through MCP Apps

The new tool renders a page's HTML in the chat in clients that show MCP Apps, such as claude.ai, Claude Desktop, VS Code and Cursor. It loads the blocks' own runtime, so a page renders exactly like the blocks, and the preview has light and dark themes and desktop, tablet and phone widths. It names any `forge-*` tag that isn't a Forge component, and returns the same report as `validate_markup`, so clients without MCP Apps still get the validation.
