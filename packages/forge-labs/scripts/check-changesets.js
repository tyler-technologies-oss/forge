import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Lab is versioned `0.<core major>.x`, so its minor number names the `@tylertech/forge` major it pairs
 * with. A `minor` or `major` changeset would claim the next core major (0.3.x to 0.4.0, or to 1.0.0),
 * so lab changesets must be `patch` until the core major actually changes. Set
 * `FORGE_LABS_CORE_MAJOR_TRANSITION=true` for the one release that moves lab to the next core major.
 */
const CHANGESET_DIR = fileURLToPath(new URL('../../../.changeset/', import.meta.url));
const FORGE_PKG_PATH = fileURLToPath(new URL('../../forge/package.json', import.meta.url));
const LABS_PKG_PATH = fileURLToPath(new URL('../package.json', import.meta.url));
const PRE_JSON_PATH = `${CHANGESET_DIR}pre.json`;
const LAB_BUMP = /^\s*['"]@tylertech\/forge-labs['"]\s*:\s*(major|minor)\s*$/m;

if (process.env.FORGE_LABS_CORE_MAJOR_TRANSITION === 'true') {
  process.exit(0);
}

const forgeMajor = Number(JSON.parse(readFileSync(FORGE_PKG_PATH, 'utf8')).version.split('.')[0]);
const labMinor = Number(JSON.parse(readFileSync(LABS_PKG_PATH, 'utf8')).version.split('.')[1]);
const needsCoreMajorTransition = labMinor < forgeMajor;

let appliedPreChangesets = new Set();
if (existsSync(PRE_JSON_PATH)) {
  const pre = JSON.parse(readFileSync(PRE_JSON_PATH, 'utf8'));
  if (pre.mode === 'pre') {
    appliedPreChangesets = new Set(pre.changesets ?? []);
  }
}

const offenders = readdirSync(CHANGESET_DIR)
  .filter(file => file.endsWith('.md') && file !== 'README.md')
  .filter(file => !appliedPreChangesets.has(file.slice(0, -3)))
  .map(file => ({ file, bump: LAB_BUMP.exec(readFileSync(`${CHANGESET_DIR}${file}`, 'utf8'))?.[1] }))
  .filter(({ bump }) => bump && !(bump === 'minor' && needsCoreMajorTransition));

if (offenders.length) {
  const list = offenders.map(({ file, bump }) => `  - .changeset/${file}: ${bump}`).join('\n');
  console.error(
    `@tylertech/forge-labs changesets must be "patch". Its minor number pairs it with a @tylertech/forge major, so a minor or major bump would claim the next core major:\n${list}`
  );
  process.exit(1);
}
