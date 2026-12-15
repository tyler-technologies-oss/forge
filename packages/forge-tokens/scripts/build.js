import { cp, rm } from 'fs/promises';
import { buildSass } from './build-sass.js';

const SASS_SOURCE_DIR = 'src/sass';
const DEFAULT_SASS_OUTPUT_DIR = 'sass';

/**
 * Builds the Sass output directory (`sass/` by default) by copying the hand-written Sass modules and generating the token Sass from the JSON in `tokens/`.
 */
export async function build(outputDir = DEFAULT_SASS_OUTPUT_DIR) {
  await rm(outputDir, { recursive: true, force: true });
  await cp(SASS_SOURCE_DIR, outputDir, { recursive: true });
  await buildSass(outputDir);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await build();
}
