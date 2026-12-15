import { fileURLToPath } from 'node:url';
import type { Alias } from 'vite';

const LABS_ESM = fileURLToPath(new URL('../../../forge-labs/esm/', import.meta.url));

/**
 * Resolves `@tylertech/forge-labs` for Storybook and the dev pages. forge cannot depend on the lab
 * package (lab depends on forge, and turbo rejects the cycle), so these point at lab's built `esm/`
 * output, the same way the rich text editor is wired. The tasks that use them depend on
 * `@tylertech/forge-labs#build` in `turbo.json`.
 */
export const FORGE_LABS_ALIASES: Alias[] = [
  { find: /^@tylertech\/forge-labs\/(.+)$/, replacement: `${LABS_ESM}$1/index.js` },
  { find: /^@tylertech\/forge-labs$/, replacement: `${LABS_ESM}index.js` }
];
