import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Lab is versioned `0.<core major>.x`, so its minor number names the `@tylertech/forge` major it pairs
 * with. A `minor` or `major` changeset would claim the next core major (0.3.x to 0.4.0, or to 1.0.0),
 * so lab changesets must be `patch` until the core major actually changes. Set
 * `FORGE_LABS_CORE_MAJOR_TRANSITION=true` for the one release that moves lab to the next core major.
 */
const CHANGESET_DIR = fileURLToPath(new URL('../../../.changeset/', import.meta.url));
const LAB_BUMP = /^\s*['"]@tylertech\/forge-labs['"]\s*:\s*(major|minor)\s*$/m;

if (process.env.FORGE_LABS_CORE_MAJOR_TRANSITION === 'true') {
  process.exit(0);
}

const offenders = readdirSync(CHANGESET_DIR)
  .filter(file => file.endsWith('.md') && file !== 'README.md')
  .map(file => ({ file, bump: LAB_BUMP.exec(readFileSync(`${CHANGESET_DIR}${file}`, 'utf8'))?.[1] }))
  .filter(({ bump }) => bump);

if (offenders.length) {
  const list = offenders.map(({ file, bump }) => `  - .changeset/${file}: ${bump}`).join('\n');
  console.error(
    `@tylertech/forge-labs changesets must be "patch". Its minor number pairs it with a @tylertech/forge major, so a minor or major bump would claim the next core major:\n${list}`
  );
  process.exit(1);
}
