import { describe, it, expect, afterEach, vi } from 'vitest';
import { IncomingMessage } from 'http';
import { DEFAULT_RATE_LIMIT_PER_MINUTE, getClientAddress, parseRateLimit, RateLimiter } from './http-rate-limit.js';

const requestFrom = (remoteAddress: string, forwardedFor?: string): IncomingMessage =>
  ({ headers: forwardedFor ? { 'x-forwarded-for': forwardedFor } : {}, socket: { remoteAddress } }) as unknown as IncomingMessage;

describe('parseRateLimit', () => {
  it('should use the default when the value is unset or invalid', () => {
    expect(parseRateLimit(undefined)).toBe(DEFAULT_RATE_LIMIT_PER_MINUTE);
    expect(parseRateLimit(' ')).toBe(DEFAULT_RATE_LIMIT_PER_MINUTE);
    expect(parseRateLimit('lots')).toBe(DEFAULT_RATE_LIMIT_PER_MINUTE);
    expect(parseRateLimit('-5')).toBe(DEFAULT_RATE_LIMIT_PER_MINUTE);
    expect(parseRateLimit('2.5')).toBe(DEFAULT_RATE_LIMIT_PER_MINUTE);
  });

  it('should read a whole number, where 0 turns limiting off', () => {
    expect(parseRateLimit('120')).toBe(120);
    expect(parseRateLimit('0')).toBe(0);
  });
});

describe('getClientAddress', () => {
  it('should use the socket address unless the proxy is trusted', () => {
    expect(getClientAddress(requestFrom('10.0.0.1', '203.0.113.9'), false)).toBe('10.0.0.1');
  });

  it('should use the last X-Forwarded-For entry behind a trusted proxy, ignoring forged earlier ones', () => {
    expect(getClientAddress(requestFrom('10.0.0.1', '198.51.100.1, 203.0.113.9'), true)).toBe('203.0.113.9');
  });

  it('should fall back to the socket address when a trusted proxy sends no X-Forwarded-For', () => {
    expect(getClientAddress(requestFrom('10.0.0.1'), true)).toBe('10.0.0.1');
  });
});

describe('RateLimiter', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should reject requests past the limit with the seconds left in the window', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const limiter = new RateLimiter(2);

    expect(limiter.check('a').allowed).toBe(true);
    vi.setSystemTime(Date.now() + 15_000);
    expect(limiter.check('a').allowed).toBe(true);

    expect(limiter.check('a')).toEqual({ allowed: false, retryAfterSeconds: 45 });
  });

  it('should count each client separately', () => {
    const limiter = new RateLimiter(1);

    expect(limiter.check('a').allowed).toBe(true);
    expect(limiter.check('b').allowed).toBe(true);
    expect(limiter.check('a').allowed).toBe(false);
  });

  it('should allow a client again once its window has passed', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const limiter = new RateLimiter(1);
    limiter.check('a');

    vi.setSystemTime(Date.now() + 60_000);

    expect(limiter.check('a').allowed).toBe(true);
  });

  it('should stop tracking clients whose windows have expired', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const limiter = new RateLimiter(5);
    limiter.check('a');
    limiter.check('b');

    vi.setSystemTime(Date.now() + 61_000);
    limiter.check('c');

    expect(limiter.size).toBe(1);
  });
});
