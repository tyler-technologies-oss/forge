import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const fixtureDir = dirname(fileURLToPath(import.meta.url));
const ngBin = join(fixtureDir, '../../node_modules/.bin/ng');
const projects = process.argv.slice(2).length ? process.argv.slice(2) : ['reference', 'button', 'many'];
const KB = 1024;

const toKb = bytes => `${(bytes / KB).toFixed(1)} kB`;

const measure = project => {
  const outDir = join(fixtureDir, 'dist', project, 'browser');
  const files = readdirSync(outDir).filter(file => file.endsWith('.js'));
  return files.reduce(
    (totals, file) => {
      const contents = readFileSync(join(outDir, file));
      return { raw: totals.raw + contents.length, gzip: totals.gzip + gzipSync(contents).length };
    },
    { raw: 0, gzip: 0 }
  );
};

rmSync(join(fixtureDir, 'dist'), { recursive: true, force: true });

const results = projects.map(project => {
  execFileSync(ngBin, ['build', project], { cwd: fixtureDir, stdio: ['ignore', 'ignore', 'inherit'] });
  return { project, ...measure(project) };
});

console.table(results.map(({ project, raw, gzip }) => ({ project, raw: toKb(raw), gzip: toKb(gzip) })));
console.log(JSON.stringify(Object.fromEntries(results.map(({ project, raw, gzip }) => [project, { raw, gzip }]))));
