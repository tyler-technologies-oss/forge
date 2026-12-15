/**
 * How long remote data (the blocks manifest, guidance pages, cached tool results) is served before
 * it's refreshed. The caches stack: a `get_forge_blocks` result is cached on top of the manifest it
 * was built from, so a block change can take up to twice this long to reach a client.
 */
export const REMOTE_CACHE_TTL_MS = 5 * 60 * 1000;

/** Timeout for fetching remote data (blocks, icons, guidance), so a hung CDN fails the tool call instead of hanging it. */
export const REMOTE_FETCH_TIMEOUT_MS = 10_000;
