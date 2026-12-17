#!/usr/bin/env node
// Copies the package version into server.json (the MCP Registry entry) after `changeset version`, so a
// release publishes registry metadata that matches the npm package. Runs from the root `version-packages`.
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const { version, mcpName } = JSON.parse(await readFile(join(projectRoot, 'package.json'), 'utf8'));
const serverJsonPath = join(projectRoot, 'server.json');
const serverJson = JSON.parse(await readFile(serverJsonPath, 'utf8'));

if (serverJson.name !== mcpName) {
  throw new Error(`server.json name "${serverJson.name}" must match package.json mcpName "${mcpName}".`);
}

serverJson.version = version;
for (const pkg of serverJson.packages ?? []) {
  if (pkg.registryType === 'npm') {
    pkg.version = version;
  }
}

await writeFile(serverJsonPath, `${JSON.stringify(serverJson, null, 2)}\n`, 'utf8');
process.stdout.write(`server.json synced to ${version}\n`);
