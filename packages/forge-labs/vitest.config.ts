import { defineConfig, Plugin } from 'vitest/config';
import { resolve, dirname, isAbsolute } from 'path';
import { pathToFileURL } from 'url';
import { readFileSync } from 'fs';
import { playwright } from '@vitest/browser-playwright';
import { compileString, FileImporter } from 'sass';

const SCSS_VIRTUAL_PREFIX = '\0virtual-css-string:';
const HTML_VIRTUAL_PREFIX = '\0virtual-html-string:';
const FORGE_SASS_PREFIX = '@tylertech/forge/sass/';

// Date-only values are a day off on one side of UTC when parsed as UTC midnight, and CI runs in UTC,
// so tests always run with the browser west of UTC and the BDD scenarios run again east of it.
const WEST_OF_UTC = 'America/Los_Angeles';
const EAST_OF_UTC = 'Asia/Tokyo';
const FEATURE_FILES = 'src/lib/**/*.feature.test.ts';

/**
 * Resolves `@tylertech/forge/sass/*` against forge's SCSS sources rather than its build output.
 *
 * `@tylertech/forge`'s published `sass/` directory is a verbatim copy of `src/lib/**\/*.scss`, but
 * it only exists once forge has been built - and it is gitignored. Without this, running these
 * tests on a fresh clone, or after a turbo build filtered to this package, fails with a bare
 * "Can't find stylesheet to import" that says nothing about forge needing a build first.
 */
const forgeSassImporter: FileImporter = {
  findFileUrl(url) {
    if (!url.startsWith(FORGE_SASS_PREFIX)) {
      return null;
    }
    return pathToFileURL(resolve(__dirname, '../forge/src/lib', url.slice(FORGE_SASS_PREFIX.length)));
  }
};

function inlineScss(): Plugin {
  return {
    name: 'inline-scss',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source.endsWith('.scss') && importer) {
        const resolved = isAbsolute(source) ? source : resolve(dirname(importer), source);
        return SCSS_VIRTUAL_PREFIX + resolved.replace(/\.scss$/, '.js');
      }
    },
    load(id) {
      if (id.startsWith(SCSS_VIRTUAL_PREFIX)) {
        const realPath = id.slice(SCSS_VIRTUAL_PREFIX.length).replace(/\.js$/, '.scss');
        const code = readFileSync(realPath, 'utf-8');
        const loadPaths = [dirname(realPath), 'node_modules/'];
        const result = compileString(code, { loadPaths, importers: [forgeSassImporter] });
        return `export default ${JSON.stringify(result.css)};`;
      }
    }
  };
}

function inlineHtml(): Plugin {
  return {
    name: 'inline-html',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source.endsWith('.html') && importer) {
        const resolved = isAbsolute(source) ? source : resolve(dirname(importer), source);
        return HTML_VIRTUAL_PREFIX + resolved.replace(/\.html$/, '.js');
      }
    },
    load(id) {
      if (id.startsWith(HTML_VIRTUAL_PREFIX)) {
        const realPath = id.slice(HTML_VIRTUAL_PREFIX.length).replace(/\.js$/, '.html');
        return `export default ${JSON.stringify(readFileSync(realPath, 'utf-8'))};`;
      }
    }
  };
}

export default defineConfig({
  plugins: [inlineScss(), inlineHtml()],
  resolve: {
    alias: {
      '@tylertech/forge-labs': resolve(__dirname, 'src/lib'),
      '@tylertech/forge/internal': resolve(__dirname, '../forge/src/lib/internal/index.ts'),
      '@tylertech/forge': resolve(__dirname, '../forge/src/lib')
    }
  },
  test: {
    browser: {
      enabled: true,
      instances: [
        { browser: 'chromium', name: WEST_OF_UTC, provider: playwright({ contextOptions: { timezoneId: WEST_OF_UTC } }) },
        {
          browser: 'chromium',
          name: EAST_OF_UTC,
          provider: playwright({ contextOptions: { timezoneId: EAST_OF_UTC } }),
          include: [FEATURE_FILES]
        }
      ],
      screenshotFailures: false
    },
    include: ['src/lib/**/*.test.ts'],
    setupFiles: ['vitest.setup.ts'],
    onConsoleLog(log) {
      if (log.includes('Lit is in dev mode')) {
        return false;
      }
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      reportsDirectory: '.vitest-coverage',
      include: ['src/lib/**/*.ts'],
      exclude: ['**/*.test.ts', '**/index.ts', '**/*.scss']
    }
  }
});
