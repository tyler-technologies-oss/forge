---
'@tylertech/forge-mcp': minor
---

feat(forge-mcp): publish a Server Card and MCP Registry metadata

The hosted server serves a Server Card at `GET /mcp/server-card`, with its name, version, endpoint and supported protocol versions, for clients and registries to read before connecting. The package gains `mcpName` and a `server.json` so it can be listed in the MCP Registry as `io.github.tyler-technologies-oss/forge-mcp`.
