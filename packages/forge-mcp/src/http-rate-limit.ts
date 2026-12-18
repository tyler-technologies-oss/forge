import { IncomingMessage } from 'http';

export const DEFAULT_RATE_LIMIT_PER_MINUTE = 600;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;

export interface RateLimitDecision {
  allowed: boolean;
  /** Whole seconds until the client's window resets; 0 when allowed. */
  retryAfterSeconds: number;
}

interface ClientWindow {
  count: number;
  startedAt: number;
}

/**
 * Requests per minute from `FORGE_MCP_RATE_LIMIT`. Unset or invalid means the default, and `0`
 * turns rate limiting off.
 */
export function parseRateLimit(value: string | undefined): number {
  if (!value?.trim()) {
    return DEFAULT_RATE_LIMIT_PER_MINUTE;
  }
  const limit = Number(value);
  return Number.isInteger(limit) && limit >= 0 ? limit : DEFAULT_RATE_LIMIT_PER_MINUTE;
}

/**
 * The client's IP address. Behind a proxy such as the Heroku router it's the last
 * `X-Forwarded-For` entry, the one the proxy appended; clients can forge the earlier ones.
 */
export function getClientAddress(req: IncomingMessage, trustProxy: boolean): string {
  const forwardedFor = req.headers['x-forwarded-for'];
  const forwarded = Array.isArray(forwardedFor) ? forwardedFor.at(-1) : forwardedFor;
  const proxied = trustProxy ? forwarded?.split(',').at(-1)?.trim() : undefined;
  return proxied || req.socket.remoteAddress || 'unknown';
}

/** A fixed one-minute window per client, held in memory, so each dyno limits on its own. */
export class RateLimiter {
  private readonly _windows = new Map<string, ClientWindow>();
  private _lastSweepAt = Date.now();

  constructor(private readonly _limitPerMinute: number) {}

  public check(client: string): RateLimitDecision {
    const now = Date.now();
    this._sweep(now);

    let window = this._windows.get(client);
    if (!window || now - window.startedAt >= RATE_LIMIT_WINDOW_MS) {
      window = { count: 0, startedAt: now };
      this._windows.set(client, window);
    }

    if (window.count >= this._limitPerMinute) {
      return { allowed: false, retryAfterSeconds: Math.ceil((window.startedAt + RATE_LIMIT_WINDOW_MS - now) / 1000) };
    }
    window.count++;
    return { allowed: true, retryAfterSeconds: 0 };
  }

  /** How many clients are being tracked. */
  public get size(): number {
    return this._windows.size;
  }

  private _sweep(now: number): void {
    if (now - this._lastSweepAt < RATE_LIMIT_WINDOW_MS) {
      return;
    }
    this._lastSweepAt = now;
    for (const [client, { startedAt }] of this._windows) {
      if (now - startedAt >= RATE_LIMIT_WINDOW_MS) {
        this._windows.delete(client);
      }
    }
  }
}
