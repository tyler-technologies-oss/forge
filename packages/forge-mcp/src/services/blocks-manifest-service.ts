import { REMOTE_CACHE_TTL_MS, REMOTE_FETCH_TIMEOUT_MS } from './remote-data-settings.js';

// Remote catalog of Forge UI blocks — pre-built HTML patterns demonstrating
// correct Forge component usage.
const BLOCKS_BASE_URL = 'https://forge.tylerdev.io/blocks/v1';

export interface BlockInfo {
  id: string;
  name: string;
  description: string;
  tags: string[];
  file: string;
  category?: string;
  componentsUsed?: string[];
  hasScript?: boolean;
}

export interface BlocksManifest {
  blocks: BlockInfo[];
  categories: Array<{ name: string }>;
  generatedAt: string;
}

let _cachedManifest: { manifest: BlocksManifest; fetchedAt: number } | null = null;
let _inFlight: Promise<BlocksManifest> | null = null;

async function fetchManifest(): Promise<BlocksManifest> {
  const response = await fetch(`${BLOCKS_BASE_URL}/manifest.json`, { signal: AbortSignal.timeout(REMOTE_FETCH_TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`Failed to fetch blocks manifest: ${response.status} ${response.statusText}`);
  }
  return (await response.json()) as BlocksManifest;
}

function refreshManifest(): Promise<BlocksManifest> {
  _inFlight ??= fetchManifest()
    .then(manifest => {
      _cachedManifest = { manifest, fetchedAt: Date.now() };
      return manifest;
    })
    .finally(() => (_inFlight = null));
  return _inFlight;
}

/**
 * Fetch the Forge blocks manifest. A cached copy is returned immediately; once it is older than
 * the TTL a background refresh replaces it, so an outage keeps serving the last good copy.
 * @throws Error if the manifest cannot be fetched and nothing is cached
 */
export async function getBlocksManifest(): Promise<BlocksManifest> {
  if (!_cachedManifest) {
    return refreshManifest();
  }
  if (Date.now() - _cachedManifest.fetchedAt > REMOTE_CACHE_TTL_MS) {
    refreshManifest().catch(() => undefined);
  }
  return _cachedManifest.manifest;
}

/** Test-only hook to clear the cache between test cases. */
export function _resetBlocksManifestCacheForTests(): void {
  _cachedManifest = null;
  _inFlight = null;
}

/**
 * Fetch the raw HTML content for a specific block file.
 * @throws Error if the block content cannot be fetched
 */
export async function getBlockContent(file: string): Promise<string> {
  const response = await fetch(`${BLOCKS_BASE_URL}/${file}`, { signal: AbortSignal.timeout(REMOTE_FETCH_TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`Failed to fetch block content: ${response.status} ${response.statusText}`);
  }
  return response.text();
}

/**
 * Fetch a block's script as readable JS: its TypeScript source with only the types stripped and its
 * imports intact. The bundled `.js` the block page loads has its imports rewritten to hashed chunks.
 * @throws Error if the script cannot be fetched
 */
export async function getBlockScript(file: string): Promise<string> {
  return (await getBlockContent(file.replace(/\.html$/, '.source.js'))).trim();
}

export interface BlockCode {
  markup: string;
  script?: string;
}

/**
 * Fetch a block's component markup and, for blocks configured in JS (such as `forge-table` columns), its script.
 * @throws Error if the markup or script cannot be fetched
 */
export async function getBlockCode(block: BlockInfo): Promise<BlockCode> {
  const [html, script] = await Promise.all([getBlockContent(block.file), block.hasScript ? getBlockScript(block.file) : undefined]);
  return { markup: extractBlockFragment(html), script };
}

const BODY_PATTERN = /<body\b[^>]*>([\s\S]*?)<\/body>/i;
const LEADING_COMMENT_PATTERN = /^\s*<!--[\s\S]*?-->\s*/;
const EXTERNAL_SCRIPT_PATTERN = /^[ \t]*<script\b[^>]*\bsrc=[^>]*><\/script>[ \t]*\n?/gim;

function dedent(text: string): string {
  const lines = text.split('\n');
  const indents = lines.filter(line => line.trim()).map(line => line.match(/^\s*/)![0].length);
  const indent = indents.length ? Math.min(...indents) : 0;
  return lines.map(line => line.slice(indent)).join('\n');
}

/**
 * Reduce a block's full HTML document to just the component markup: the contents of <body> without the
 * document shell, harness scripts, stylesheets, the block's own script tag (its code comes from getBlockScript),
 * or the leading @block metadata comment.
 */
export function extractBlockFragment(html: string): string {
  const body = BODY_PATTERN.exec(html)?.[1] ?? html.replace(LEADING_COMMENT_PATTERN, '');
  return dedent(
    body
      .replace(EXTERNAL_SCRIPT_PATTERN, '')
      .replace(/^\s*\n/, '')
      .trimEnd()
  ).trim();
}

export interface ScoredBlock {
  block: BlockInfo;
  score: number;
}

/** Results scoring below this share of the top score are dropped as weak matches. */
const RELEVANCE_CUTOFF_RATIO = 0.75;
const STOP_WORDS = new Set(['a', 'an', 'and', 'the', 'of', 'for', 'with', 'to', 'in', 'on', 'or', 'by', 'that', 'from', 'my', 'our', 'page', 'ui']);
const FUNCTIONAL_KEYWORDS = new Set([
  'form',
  'table',
  'list',
  'card',
  'modal',
  'dialog',
  'menu',
  'nav',
  'search',
  'filter',
  'sort',
  'edit',
  'delete',
  'create',
  'add',
  'upload',
  'download',
  'export',
  'import',
  'login',
  'auth',
  'submit',
  'validate',
  'input',
  'select',
  'checkbox',
  'radio',
  'toggle',
  'pagination',
  'grid',
  'layout',
  'header',
  'footer',
  'sidebar',
  'panel',
  'tab',
  'accordion',
  'dropdown',
  'button',
  'icon',
  'notification',
  'alert',
  'toast',
  'badge',
  'avatar',
  'profile',
  'settings',
  'dashboard',
  'chart',
  'graph',
  'data',
  'display',
  'empty',
  'loading',
  'error',
  'success',
  'warning',
  'info'
]);

const normalizeCategory = (category: string): string => category.toLowerCase().replace(/[\s_-]+/g, '-');

/** Blocks in a category, matched case- and separator-insensitively ("application-layout" matches "Application Layout"). */
export function filterBlocksByCategory(blocks: BlockInfo[], category: string): BlockInfo[] {
  const wanted = normalizeCategory(category);
  return blocks.filter(block => block.category && normalizeCategory(block.category) === wanted);
}

/** Plural search terms also match their singular ("cards" finds "card"). */
const singular = (term: string): string => (term.length > 3 && term.endsWith('s') && !term.endsWith('ss') ? term.slice(0, -1) : term);

function tokenize(query: string): string[] {
  return [
    ...new Set(
      query
        .toLowerCase()
        .split(/[\s\-_,./]+/)
        .filter(term => term.length > 1 && !STOP_WORDS.has(term))
        .map(singular)
    )
  ];
}

/**
 * Scores a block against search terms. Description matches weigh most, since that's where a block's
 * functionality is described; name and tag matches help direct lookups.
 */
function scoreBlock(block: BlockInfo, terms: string[]): number {
  const name = block.name.toLowerCase();
  const description = block.description.toLowerCase();
  const tags = block.tags.map(tag => tag.toLowerCase());
  const nameWords = name.split(/[\s\-_]+/);
  const descriptionWords = description.split(/[\s,.\-_()]+/).filter(word => word.length > 2);
  let score = 0;

  for (const term of terms) {
    if (name.includes(term)) {
      score += nameWords.includes(term) ? 15 : 10;
    }
    if (description.includes(term)) {
      score += 25 + (descriptionWords.includes(term) ? 15 : 0) + (FUNCTIONAL_KEYWORDS.has(term) ? 10 : 0);
    }
    for (const tag of tags) {
      if (tag.includes(term)) {
        score += tag === term ? 25 : 15;
      }
    }
  }

  const matched = terms.filter(term => name.includes(term) || description.includes(term) || tags.some(tag => tag.includes(term)));
  if (matched.length > 1) {
    score += matched.length * 8;
  }
  const coverage = matched.length / terms.length;
  if (coverage >= 0.75) {
    score += 20;
  } else if (coverage >= 0.5) {
    score += 10;
  }
  return score;
}

/** Relevance search over blocks: matches ranked best first, without the ones far below the top match. */
export function searchBlocks(blocks: BlockInfo[], query: string): ScoredBlock[] {
  const terms = tokenize(query);
  if (terms.length === 0) {
    return [];
  }
  const scored = blocks
    .map(block => ({ block, score: scoreBlock(block, terms) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);
  const cutoff = (scored[0]?.score ?? 0) * RELEVANCE_CUTOFF_RATIO;
  return scored.filter(({ score }) => score >= cutoff);
}
