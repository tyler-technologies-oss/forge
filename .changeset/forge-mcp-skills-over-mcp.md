---
'@tylertech/forge-mcp': minor
---

feat(forge-mcp): serve the Forge skills over MCP

The server now serves five Agent Skills through the MCP Skills extension: `build`, `prototype`, `review`, `setup` and `migrate`. Clients that support it, such as Claude Code, list them as `/forge:build` and so on. The skills come from the docs site, like the rest of the guidance, with a bundled fallback. Clients without skills support get each one as a prompt of the same name instead, such as `/mcp__forge__build` in Claude Code, and the server instructions name the skills.
