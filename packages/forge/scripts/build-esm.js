import { rollup } from 'rollup';
import typescript from '@rollup/plugin-typescript';
import { readFileSync } from 'fs';
import * as sass from 'sass';
import { getExternalDeps, LICENSE_HEADER } from './build-utils.js';

/**
 * Components that are intentionally excluded from the `src/lib/index.ts` barrel (to avoid
 * duplicate custom-element registration with `@tylertech/forge-extended`) but must still be
 * bundled so their `@tylertech/forge/<name>` subpath export resolves.
 */
const SUBPATH_ONLY_ENTRIES = [
  'app-launcher',
  'app-layout',
  'busy-indicator',
  'confirmation-dialog',
  'content-scaffold',
  'count-card',
  'footer',
  'landing-page-layout',
  'multi-select-header',
  'quantity-field',
  'responsive-toolbar',
  'structured-card',
  'theme-toggle',
  'user-profile'
];

/**
 * Entries for first-party Forge packages only, kept out of the `src/lib/index.ts` barrel because they
 * are not public API.
 */
const INTERNAL_ENTRIES = ['internal'];

const htmlPlugin = () => ({
  name: 'html',
  transform(_code, id) {
    if (!id.endsWith('.html')) {
      return null;
    }
    const contents = readFileSync(id, 'utf-8');
    return {
      code: `export default ${JSON.stringify(contents)};`,
      map: null
    };
  }
});

const scssPlugin = () => ({
  name: 'scss',
  transform(_code, id) {
    if (!id.endsWith('.scss')) {
      return null;
    }
    const result = sass.compile(id, { style: 'compressed', loadPaths: ['node_modules'] });
    return {
      code: `export default ${JSON.stringify(result.css)};`,
      map: null
    };
  }
});

/**
 * Builds the ESM distribution of the Forge library.
 */
export async function buildEsm({ outdir = 'esm' } = {}) {
  const external = getExternalDeps();

  const bundle = await rollup({
    input: ['src/lib/index.ts', ...[...SUBPATH_ONLY_ENTRIES, ...INTERNAL_ENTRIES].map(name => `src/lib/${name}/index.ts`)],
    external: id => external.some(dep => id === dep || id.startsWith(dep + '/')),
    treeshake: false,
    onwarn(warning, warn) {
      if (warning.code === 'CIRCULAR_DEPENDENCY') {
        return; // Ignore circular dependency warnings
      }
      warn(warning);
    },
    plugins: [
      htmlPlugin(),
      scssPlugin(),
      typescript({
        tsconfig: 'src/lib/tsconfig-build.json',
        declaration: false,
        sourceMap: false
      })
    ]
  });

  await bundle.write({
    dir: outdir,
    format: 'esm',
    preserveModules: true,
    preserveModulesRoot: 'src/lib',
    banner: LICENSE_HEADER
  });

  await bundle.close();
}
