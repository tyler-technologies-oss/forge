---
'@tylertech/forge-mcp': minor
---

feat(forge-mcp): rate limit the hosted HTTP server

Each client may send 600 MCP requests a minute to the Streamable HTTP server (`dist/http.js`); past that it gets a `429` with `Retry-After`. Set `FORGE_MCP_RATE_LIMIT` to change the limit, or `0` to turn it off. On Heroku the client is read from `X-Forwarded-For`. The stdio server is unchanged.
