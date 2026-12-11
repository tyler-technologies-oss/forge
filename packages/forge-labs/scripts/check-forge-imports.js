import { existsSync, readdirSync, readFileSync, statSync } from 'fs';
import { createRequire } from 'module';
import { dirname, join, resolve } from 'path';

const FORGE_SPECIFIER = /^@tylertech\/forge(\/[^/]+)?$/;
const IMPORT_STATEMENT = /import\s*\{([^}]*)\}\s*from\s*'(@tylertech\/forge(?:\/[^']*)?)'/g;
const NAMED_REEXPORT = /export\s*\{([^}]*)\}(?:\s*from\s*'([^']+)')?/g;
const DECLARATION_EXPORT = /export\s+(?:declare\s+)?(?:abstract\s+)?(?:const|let|var|function\*?|class|enum)\s+([A-Za-z0-9_$]+)/g;
const STAR_REEXPORT = /export\s*\*\s*from\s*'([^']+)'/g;

/**
 * forge's built entries list their re-exports explicitly and drop a nested `export *`, so a name that the types
 * promise can be missing at runtime, where the import is a load error. Unit tests alias forge to its sources and
 * cannot see this, so check the built lab against the built forge.
 */
const forgeEsm = join(dirname(createRequire(import.meta.url).resolve('@tylertech/forge/package.json')), 'esm');
const exportCache = new Map();

function exportedNames(file, seen = new Set()) {
  if (seen.has(file)) {
    return new Set();
  }
  seen.add(file);
  if (exportCache.has(file)) {
    return exportCache.get(file);
  }
  const source = readFileSync(file, 'utf8');
  const names = new Set();
  for (const [, list] of source.matchAll(NAMED_REEXPORT)) {
    list
      .split(',')
      .map(item => item.trim())
      .filter(Boolean)
      .forEach(item => names.add(item.split(/\s+as\s+/).pop()));
  }
  for (const [, name] of source.matchAll(DECLARATION_EXPORT)) {
    names.add(name);
  }
  for (const [, target] of source.matchAll(STAR_REEXPORT)) {
    const targetFile = resolve(dirname(file), target);
    if (existsSync(targetFile)) {
      exportedNames(targetFile, seen).forEach(name => names.add(name));
    }
  }
  exportCache.set(file, names);
  return names;
}

function entryFor(specifier) {
  const subpath = specifier.replace('@tylertech/forge', '').replace(/^\//, '');
  return subpath ? join(forgeEsm, subpath, 'index.js') : join(forgeEsm, 'index.js');
}

function* jsFiles(directory) {
  for (const name of readdirSync(directory)) {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) {
      yield* jsFiles(path);
    } else if (name.endsWith('.js')) {
      yield path;
    }
  }
}

export function checkForgeImports() {
  const problems = [];
  for (const file of jsFiles('esm')) {
    for (const [, list, specifier] of readFileSync(file, 'utf8').matchAll(IMPORT_STATEMENT)) {
      if (!FORGE_SPECIFIER.test(specifier)) {
        problems.push(`${file}: unsupported forge import path ${specifier}`);
        continue;
      }
      const entry = entryFor(specifier);
      if (!existsSync(entry)) {
        problems.push(`${file}: ${specifier} has no built entry at ${entry}`);
        continue;
      }
      const available = exportedNames(entry);
      for (const item of list
        .split(',')
        .map(i => i.trim())
        .filter(Boolean)) {
        const name = item.split(/\s+as\s+/)[0];
        if (!available.has(name)) {
          problems.push(`${file}: "${name}" is not exported at runtime by ${specifier}`);
        }
      }
    }
  }

  if (problems.length) {
    console.error(`${problems.map(p => `  - ${p}`).join('\n')}`);
    throw new Error('The built lab imports names that built forge does not export');
  }
}
