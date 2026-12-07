import { describe, it, expect } from 'vitest';
import { isOriginAllowed, parseAllowedOrigins } from './http-origin.js';

describe('isOriginAllowed', () => {
  it('should allow a request with no Origin, as non-browser clients send', () => {
    expect(isOriginAllowed(undefined, [])).toBe(true);
  });

  it('should allow loopback origins on any port', () => {
    expect(isOriginAllowed('http://localhost:6274', [])).toBe(true);
    expect(isOriginAllowed('http://127.0.0.1:3000', [])).toBe(true);
    expect(isOriginAllowed('http://[::1]:8080', [])).toBe(true);
  });

  it('should reject other origins unless they are configured', () => {
    expect(isOriginAllowed('https://evil.example', [])).toBe(false);
    expect(isOriginAllowed('https://tylerforge.design', ['https://tylerforge.design'])).toBe(true);
    expect(isOriginAllowed('null', [])).toBe(false);
  });

  it('should allow every origin when the list has a wildcard', () => {
    expect(isOriginAllowed('https://anything.example', ['*'])).toBe(true);
  });
});

describe('parseAllowedOrigins', () => {
  it('should split, trim and drop trailing slashes when given a comma-separated list', () => {
    expect(parseAllowedOrigins(' https://a.example/, https://b.example ,')).toEqual(['https://a.example', 'https://b.example']);
    expect(parseAllowedOrigins(undefined)).toEqual([]);
  });
});
