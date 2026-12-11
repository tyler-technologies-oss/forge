import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import type { StorybookConfig } from '@storybook/web-components-vite';
import remarkGfm from 'remark-gfm';
import tailwindcss from '@tailwindcss/vite';
import ViteInlineForgeHtml from '../plugins/vite/vite-inline-forge-html.ts';
import ViteTransformForgeInlineStyleImports from '../plugins/vite/vite-inline-forge-style-import.ts';
import { FORGE_LABS_ALIASES } from '../plugins/vite/forge-labs-aliases.ts';

const config: StorybookConfig = {
  stories: ['../src/stories/**/*.mdx', '../src/stories/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: [
    getAbsolutePath('@storybook/addon-links'),
    getAbsolutePath('@storybook/addon-a11y'),
    getAbsolutePath('@storybook/addon-themes'),
    getAbsolutePath('@vueless/storybook-dark-mode'),
    {
      name: getAbsolutePath('@storybook/addon-docs'),
      options: {
        mdxPluginOptions: {
          mdxCompileOptions: {
            remarkPlugins: [remarkGfm]
          }
        }
      }
    },
    getAbsolutePath('storybook-addon-tag-badges'),
    getAbsolutePath('./addons/google-analytics/register.js')
  ],
  staticDirs: ['../src/stories/assets', './static'],
  framework: {
    name: getAbsolutePath('@storybook/web-components-vite'),
    options: {}
  },
  core: {
    disableTelemetry: true
  },
  async viteFinal(configuration) {
    const { mergeConfig } = await import('vite');
    return mergeConfig(configuration, {
      plugins: [tailwindcss(), ViteInlineForgeHtml, ViteTransformForgeInlineStyleImports],
      css: {
        // Lightning CSS (Vite 8's default CSS minifier) errors on a few invalid selectors in our SCSS, which browsers
        // already discard, such as `::slotted(...)::-moz-focus-inner` and `::before::after`.
        lightningcss: { errorRecovery: true }
      },
      resolve: {
        tsconfigPaths: true,
        alias: [
          // The rich text editor ships as its own package. forge cannot take a dependency on it -
          // that package depends on forge, and turbo rejects the resulting cycle - so its stories
          // resolve through an alias instead. They point at the built `esm/` output rather than
          // source so rollup has already inlined the component SCSS, which otherwise needs the
          // custom `@tylertech/forge/sass/*` importer that package's own vitest config provides.
          // The `storybook` turbo tasks depend on that package's build for this reason.
          {
            find: '@tylertech/forge-rich-text-editor/features',
            replacement: fileURLToPath(new URL('../../forge-rich-text-editor/esm/features/index.js', import.meta.url))
          },
          {
            find: '@tylertech/forge-rich-text-editor',
            replacement: fileURLToPath(new URL('../../forge-rich-text-editor/esm/index.js', import.meta.url))
          },
          // The built `esm/` of the packages below imports `@tylertech/forge`, which outside this package's tsconfig resolves to forge's
          // built output in a production build. The stories import forge from source, so the page would load two copies of every
          // forge element and fail with "Cannot define multiple custom elements with the same tag name". Resolve every importer to source.
          {
            find: /^@tylertech\/forge$/,
            replacement: fileURLToPath(new URL('../src/lib/index.ts', import.meta.url))
          },
          {
            find: /^@tylertech\/forge\/(?!sass\/|dist\/|esm\/|custom-elements|design-tokens|package\.json)(.+)$/,
            replacement: `${fileURLToPath(new URL('../src/lib/', import.meta.url))}$1`
          },
          // The data table ships as its own package for the same reason, and resolves to its built `esm/` output too.
          // Entry points that are not released are mapped to `null` in the package exports, so the stories reach them through the build output.
          {
            find: /^@tylertech\/forge-table\/features\/(.+)$/,
            replacement: `${fileURLToPath(new URL('../../forge-table/esm/features/', import.meta.url))}$1/index.js`
          },
          {
            find: '@tylertech/forge-table/features',
            replacement: fileURLToPath(new URL('../../forge-table/esm/features/index.js', import.meta.url))
          },
          {
            find: '@tylertech/forge-table',
            replacement: fileURLToPath(new URL('../../forge-table/esm/index.js', import.meta.url))
          },
          ...FORGE_LABS_ALIASES
        ]
      }
    });
  }
};
export default config;

function getAbsolutePath(value: string): any {
  return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}
