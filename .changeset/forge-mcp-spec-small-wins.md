---
'@tylertech/forge-mcp': minor
---

feat(forge-mcp): report tool errors the way the MCP spec expects and harden the hosted server

- Tool failures come back as `isError` results the model can read and correct, instead of `-32603` protocol errors. Arguments are validated against each tool's `inputSchema`, so `get_forge_blocks(limit: "abc")` is now an error, and the error shows how to call the tool. An unknown tool name is `-32602`.
- Every tool has a `title` and `readOnlyHint`, `idempotentHint` and `openWorldHint: false` annotations (the tools that fetch only reach Forge's own docs, CDN and npm packages). `validate_markup` no longer accepts `markup` as an alias for `html`. Legacy tools say "Deprecated: use …" in their description.
- The tool result cache is bounded (LRU, 5-minute TTL), skips `validate_markup`, and never caches error results.
- Concurrent icon lookups share one catalog request, so a failed load no longer reports real icons as missing. Blocks and icon fetches time out after 10s, and the blocks manifest refreshes every 5 minutes, serving the last good copy if a refresh fails.
- The server instructions fit under Claude Code's 4,096-character limit, which was cutting off their last line.
- HTTP: requests from a browser `Origin` that isn't loopback or listed in `FORGE_MCP_ALLOWED_ORIGINS` get a 403. CORS echoes the allowed origin and allows the `Authorization`, `Mcp-Method`, `Mcp-Name` and `Last-Event-ID` headers.
