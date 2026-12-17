#!/usr/bin/env node
/* eslint-disable no-console */

// Bundles the published Forge guidance (rules and index) into dist/ so the server still has the
// rules when the docs site is unreachable. Prefers the live site, then a local docs build.
// With --local, copies the whole local docs build (references included) instead, so a server run
// with FORGE_GUIDANCE_SOURCE=bundled serves this branch's guidance without the site.
import { readFile, writeFile, mkdir, cp, access } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const outputDir = join(projectRoot, 'dist', 'bundled-guidance');
const localDocsDir = join(projectRoot, '..', '..', 'docs', 'dist', 'skill', 'forge-design');
const SITE_URL = 'https://tylerforge.design/skill/forge-design';
const FILES = ['rules.md', 'rules.json', 'manifest.json'];
const FETCH_TIMEOUT_MS = 10_000;

async function fetchGuidanceFile(file) {
  const response = await fetch(`${SITE_URL}/${file}`, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }
  return response.text();
}

async function readGuidanceFile(file) {
  try {
    return { content: await fetchGuidanceFile(file), source: SITE_URL };
  } catch (error) {
    const local = await readFile(join(localDocsDir, file), 'utf-8').catch(() => null);
    if (local === null) {
      throw error;
    }
    return { content: local, source: 'local docs build' };
  }
}

async function bundleGuidance() {
  await mkdir(outputDir, { recursive: true });
  for (const file of FILES) {
    try {
      const { content, source } = await readGuidanceFile(file);
      if (file.endsWith('.json')) {
        JSON.parse(content);
      }
      await writeFile(join(outputDir, file), content, 'utf-8');
      console.log(`✓ Bundled guidance ${file} from ${source}`);
    } catch (error) {
      console.warn(`Warning: could not bundle guidance ${file} (${error.message}); the server will rely on the live site.`);
    }
  }
}

// The MCP skills: skills/index.json and every file it lists. Skills are optional, so a failure only warns.
async function bundleSkills() {
  try {
    const { content: indexJson, source } = await readGuidanceFile('skills/index.json');
    const index = JSON.parse(indexJson);
    const files = [];
    for (const { name, files: skillFiles } of index.skills) {
      for (const file of skillFiles) {
        const path = `skills/${name}/${file}`;
        const { content } = await readGuidanceFile(path);
        files.push([path, content]);
      }
    }
    for (const [path, content] of [['skills/index.json', indexJson], ...files]) {
      await mkdir(dirname(join(outputDir, path)), { recursive: true });
      await writeFile(join(outputDir, path), content, 'utf-8');
    }
    console.log(`✓ Bundled ${index.skills.length} MCP skill(s) from ${source}`);
  } catch (error) {
    console.warn(`Warning: could not bundle MCP skills (${error.message}); the server will rely on the live site.`);
  }
}

async function bundleLocalGuidance() {
  await access(join(localDocsDir, 'rules.md')).catch(() => {
    throw new Error(`No local docs build at ${localDocsDir}. Run: mkdir -p docs/dist && (cd docs && node scripts/build-forge-skill.mjs --site)`);
  });
  await cp(localDocsDir, outputDir, { recursive: true });
  console.log(`✓ Bundled the whole guidance tree from the local docs build (${localDocsDir})`);
}

(process.argv.includes('--local') ? bundleLocalGuidance() : bundleGuidance().then(bundleSkills)).catch(error => {
  console.error('Bundle guidance script failed:', error);
  process.exit(1);
});
