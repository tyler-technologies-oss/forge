#!/usr/bin/env node

import { getCEMLoader } from './services/cem-loader.js';
import { getGuidanceRulesMd } from './services/guidance-service.js';
import { parseAllowedOrigins } from './http-origin.js';
import { parseRateLimit } from './http-rate-limit.js';
import { createHttpServer } from './http-server.js';

const httpServer = createHttpServer({
  allowedOrigins: parseAllowedOrigins(process.env.FORGE_MCP_ALLOWED_ORIGINS),
  rateLimitPerMinute: parseRateLimit(process.env.FORGE_MCP_RATE_LIMIT),
  // Heroku sets DYNO, and its router appends the client's address to X-Forwarded-For.
  trustProxy: Boolean(process.env.DYNO) || process.env.FORGE_MCP_TRUST_PROXY === 'true',
  publicUrl: process.env.FORGE_MCP_PUBLIC_URL?.trim() || undefined
});

async function primeCEMData(): Promise<void> {
  try {
    await getCEMLoader().loadCEM();
    for (const pkg of getCEMLoader().getLoadedPackages()) {
      console.warn(`Forge MCP: loaded ${pkg.packageName} from ${pkg.manifestPath}`);
    }
  } catch (error) {
    // Don't block startup - each request re-attempts loadCEM() via
    // ResourcesHandler.initialize() until it succeeds.
    console.warn(`Forge MCP: failed to preload CEM data (will retry per-request): ${error instanceof Error ? error.message : error}`);
  }
}

// Warms the guidance cache so the first request doesn't wait on the docs site; later requests refresh it in the background.
async function primeGuidance(): Promise<void> {
  try {
    await getGuidanceRulesMd();
  } catch (error) {
    console.warn(`Forge MCP: failed to preload Forge guidance (will retry per-request): ${error instanceof Error ? error.message : error}`);
  }
}

const port = Number(process.env.PORT) || 3000;
Promise.all([primeCEMData(), primeGuidance()]).then(() => {
  httpServer.listen(port, () => {
    console.warn(`Forge MCP Streamable HTTP server listening on port ${port}`);
  });
});
