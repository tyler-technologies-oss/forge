#!/usr/bin/env node

import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createForgeServer } from './server.js';

// serveStdio answers both a 2026-07-28 `server/discover` opening and a 2025-era `initialize` handshake.
serveStdio(createForgeServer, {
  onerror: error => console.error(`Forge MCP: ${error.message}`)
});
