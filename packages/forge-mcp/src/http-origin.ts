const LOOPBACK_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]']);

/** Origins from `FORGE_MCP_ALLOWED_ORIGINS`, comma-separated; `*` allows every origin. */
export const parseAllowedOrigins = (value: string | undefined): string[] =>
  (value ?? '')
    .split(',')
    .map(origin => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

/**
 * Whether a request's `Origin` may reach the MCP endpoint, which guards against DNS rebinding.
 * Requests without an Origin come from non-browser clients and are allowed, as are loopback
 * origins (local tools like the MCP Inspector) and the configured ones.
 */
export function isOriginAllowed(origin: string | undefined, allowedOrigins: readonly string[]): boolean {
  if (!origin) {
    return true;
  }
  if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
    return true;
  }
  try {
    return LOOPBACK_HOSTNAMES.has(new URL(origin).hostname);
  } catch {
    return false;
  }
}
