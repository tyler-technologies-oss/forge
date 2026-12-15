import * as sass from 'sass';
import { readFileSync, readdirSync } from 'fs';
import { writeFile } from 'fs/promises';
import { join, resolve } from 'path';
import { describeCategory, describeToken } from './token-descriptions.js';

const TOKENS_ENTRY = 'src/lib/forge-tokens.scss';
const STYLES_PATH = 'src/lib/core/styles';
const NODE_MODULES_PATH = 'node_modules';
const SCHEMA_VERSION = '1.3.0';
const TOKEN_SOURCES_PATH = `${NODE_MODULES_PATH}/@tylertech/forge-tokens/tokens`;
const CUSTOM_PROPERTY_PATTERN = /(--forge-([a-z0-9]+)-[a-z0-9-]+):\s*([^;]+);/g;

const CATEGORY_BY_PREFIX = {
  animation: 'animation',
  border: 'border',
  color: 'color',
  elevation: 'elevation',
  shape: 'shape',
  spacing: 'spacing',
  z: 'layering'
};

const THEME_TOKEN_PREFIX = '--forge-theme-';
const THEME_LIGHT_SOURCE = `@use '@tylertech/forge-tokens/sass/theme'; :root { @include theme.properties; }`;
const THEME_DARK_SOURCE = `@use '@tylertech/forge-tokens/sass/theme'; :root { @include theme.properties-dark; }`;
const THEME_ROLES = ['brand', 'primary', 'secondary', 'tertiary', 'surface', 'text', 'success', 'error', 'warning', 'info', 'outline'];

/**
 * Derives the theme category from a theme token name, treating `on-<role>` tokens as part of the `<role>` category.
 *
 * @param {string} name The full custom property name, such as `--forge-theme-on-primary-container`.
 * @returns {string | undefined} The category (such as `primary`), or `undefined` when the token has no known role.
 */
export function getThemeCategory(name) {
  const [first, second] = name.slice(THEME_TOKEN_PREFIX.length).split('-');
  const role = first === 'on' ? second : first;
  return THEME_ROLES.includes(role) ? role : undefined;
}

function parseCustomProperties(css) {
  return [...css.matchAll(CUSTOM_PROPERTY_PATTERN)].map(([, name, prefix, value]) => ({ name, prefix, value: value.trim() }));
}

function compileCustomProperties(entry) {
  return parseCustomProperties(sass.compile(resolve(entry), { style: 'expanded', loadPaths: [resolve(NODE_MODULES_PATH)], quietDeps: true }).css);
}

function compileThemeCustomProperties(source) {
  const { css } = sass.compileString(source, { loadPaths: [resolve(STYLES_PATH), resolve(NODE_MODULES_PATH)], style: 'expanded', quietDeps: true });
  return parseCustomProperties(css);
}

/**
 * Compiles the light and dark themes and extracts each `--forge-theme-*` custom property with both resolved values.
 *
 * @returns {{ category: string; name: string; value: string; values: { light: string; dark: string } }[]} The tokens, in declaration order.
 */
export function extractThemeTokens() {
  const darkValues = new Map(compileThemeCustomProperties(THEME_DARK_SOURCE).map(({ name, value }) => [name, value]));
  const tokens = [];

  for (const { name, prefix, value } of compileThemeCustomProperties(THEME_LIGHT_SOURCE)) {
    const category = prefix === 'theme' ? getThemeCategory(name) : undefined;
    if (category) {
      tokens.push({ category, name, value, values: { light: value, dark: darkValues.get(name) ?? value } });
    }
  }

  return tokens;
}

/**
 * Compiles the global token stylesheet and extracts each `--forge-*` custom property with its resolved value.
 *
 * @param {string} [entry] The Sass entry point that emits the global tokens.
 * @returns {{ category: string; name: string; value: string }[]} The tokens, in declaration order.
 */
export function extractDesignTokens(entry = TOKENS_ENTRY) {
  return compileCustomProperties(entry).flatMap(({ name, prefix, value }) => {
    const category = CATEGORY_BY_PREFIX[prefix];
    return category ? [{ category, name, value }] : [];
  });
}

/**
 * Reads the `$deprecated` messages from the forge-tokens JSON sources, keyed by the custom property each token emits.
 *
 * @param {string} [dir] The directory holding the token JSON files.
 * @returns {Map<string, string>} The deprecation message for each deprecated token, such as `--forge-animation-easing-accelerate`.
 */
export function readDeprecations(dir = TOKEN_SOURCES_PATH) {
  const deprecations = new Map();
  const files = readdirSync(resolve(dir), { recursive: true }).filter(file => file.endsWith('.json'));

  for (const file of files) {
    collectDeprecations(JSON.parse(readFileSync(join(resolve(dir), file), 'utf-8')), [], deprecations);
  }

  return deprecations;
}

function collectDeprecations(node, path, deprecations) {
  if (typeof node.$deprecated === 'string' && '$value' in node) {
    deprecations.set(`--forge-${path.join('-')}`, node.$deprecated);
  }

  for (const [key, child] of Object.entries(node)) {
    if (!key.startsWith('$') && child && typeof child === 'object') {
      collectDeprecations(child, [...path, key], deprecations);
    }
  }
}

/**
 * Groups tokens by category, preserving the order in which categories first appear, and attaches descriptions and deprecations when known.
 *
 * @param {{ category: string; name: string; value: string; values?: { light: string; dark: string } }[]} tokens The flat list of extracted tokens.
 * @param {Map<string, string>} [deprecations] The deprecation message for each deprecated token.
 * @returns {{ name: string; description?: string; tokens: { name: string; value: string; values?: { light: string; dark: string }; description?: string; deprecated?: string }[] }[]} One entry per category.
 */
export function groupTokensByCategory(tokens, deprecations = new Map()) {
  const categories = new Map();

  for (const { category, name, value, values } of tokens) {
    const description = describeToken(name);
    const group = categories.get(category) ?? { name: category, ...optional('description', describeCategory(category)), tokens: [] };
    group.tokens.push({ name, value, ...(values && { values }), ...optional('description', description), ...optional('deprecated', deprecations.get(name)) });
    categories.set(category, group);
  }

  return [...categories.values()];
}

function optional(key, value) {
  return value === undefined ? {} : { [key]: value };
}

/**
 * Finds categories and tokens that have no description.
 *
 * @param {{ name: string; description?: string; tokens: { name: string; description?: string }[] }[]} categories The grouped categories.
 * @returns {string[]} The names of the categories and tokens missing a description.
 */
export function findMissingDescriptions(categories) {
  return categories.flatMap(({ name, description, tokens }) => [
    ...(description ? [] : [`category "${name}"`]),
    ...tokens.filter(token => !token.description).map(token => token.name)
  ]);
}

/**
 * Builds the design tokens manifest (`design-tokens.json`) containing the global Forge tokens.
 */
export async function buildTokens({ entry = TOKENS_ENTRY, outfile = 'design-tokens.json' } = {}) {
  const tokens = [...extractDesignTokens(entry), ...extractThemeTokens()];
  const categories = groupTokensByCategory(tokens, readDeprecations());
  const missing = findMissingDescriptions(categories);
  if (missing.length) {
    throw new Error(`Missing design token descriptions. Add them to scripts/token-descriptions.js:\n${missing.join('\n')}`);
  }

  const manifest = { schemaVersion: SCHEMA_VERSION, categories };
  await writeFile(outfile, `${JSON.stringify(manifest, null, 2)}\n`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await buildTokens();
}
