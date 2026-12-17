---
'@tylertech/forge-mcp': minor
---

feat(forge-mcp): serve MCP 2026-07-28 alongside the 2025-era protocols

The server moves to SDK v2 (`@modelcontextprotocol/server`) and answers `server/discover` and per-request `_meta` from 2026-07-28 clients, while 2025-era clients keep using `initialize` at the same URL and over stdio. Cacheable results carry `ttlMs` and `cacheScope`, an unknown resource returns `-32602`, and `resources/templates/list` returns an empty list instead of an error.
