import { describe, it, expect } from 'vitest';
import { readFile } from 'fs/promises';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { buildServerCard, REGISTRY_NAME, SERVER_CARD_SCHEMA, SERVER_DESCRIPTION } from './server-card.js';

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = async (file: string): Promise<Record<string, any>> => JSON.parse(await readFile(join(projectRoot, file), 'utf-8'));

// Constraints from the Server Card schema (experimental-ext-server-card schema.ts).
const NAME_PATTERN = /^[a-zA-Z0-9.-]+\/[a-zA-Z0-9._-]+$/;
const MAX_DESCRIPTION_LENGTH = 100;

describe('buildServerCard', () => {
  const card = buildServerCard('https://forge.example/mcp');

  it('should describe the remote endpoint and every protocol version it serves', () => {
    expect(card.$schema).toBe(SERVER_CARD_SCHEMA);
    expect(card.remotes).toEqual([
      { type: 'streamable-http', url: 'https://forge.example/mcp', supportedProtocolVersions: expect.arrayContaining(['2026-07-28', '2025-11-25']) }
    ]);
  });

  it('should satisfy the Server Card name and description rules', () => {
    expect(card.name).toMatch(NAME_PATTERN);
    expect(card.description.length).toBeLessThanOrEqual(MAX_DESCRIPTION_LENGTH);
  });

  it('should not list tools, resources or capabilities, which clients get from the live connection', () => {
    expect(Object.keys(card)).not.toEqual(expect.arrayContaining(['tools', 'resources', 'prompts', 'capabilities']));
  });
});

describe('MCP Registry metadata', () => {
  it('should use one name in the Server Card, package.json mcpName and server.json', async () => {
    const [pkg, serverJson] = await Promise.all([readJson('package.json'), readJson('server.json')]);

    expect(pkg.mcpName).toBe(REGISTRY_NAME);
    expect(serverJson.name).toBe(REGISTRY_NAME);
    expect(serverJson.description).toBe(SERVER_DESCRIPTION);
  });

  it('should keep server.json on the package version', async () => {
    const [pkg, serverJson] = await Promise.all([readJson('package.json'), readJson('server.json')]);

    expect(serverJson.version).toBe(pkg.version);
    expect(serverJson.packages).toEqual([expect.objectContaining({ registryType: 'npm', identifier: pkg.name, version: pkg.version })]);
  });
});
