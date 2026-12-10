/**
 * Vite plugin for Forge Blocks development server.
 * Handles on-the-fly block compilation with handlebars during development.
 * Production builds use a standalone build script (build-blocks.ts).
 *
 * ## Dev Server Features
 * - Compiles blocks with handlebars + base.html layout
 * - Serves dynamic manifest.json endpoint
 * - Rewrites /blocks/* URLs (block HTML and the images blocks reference) to /src/blocks/*
 * - Watches partials and triggers reloads
 */

import fs from 'node:fs';
import path from 'node:path';
import { compileBlock } from './block-compiler.js';
import { createPartialRegistry } from './partial-registry.js';
import { discoverBlocks } from './generate-manifest.js';
import { discoverCategories } from './utils.js';
import type { Plugin, ViteDevServer, IndexHtmlTransformContext } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { PartialRegistry } from './partial-registry.js';

export interface BlocksPluginOptions {
  blocksPath: string;
  layoutPath: string;
  partialsPath: string;
  indexPath: string;
}

/**
 * Creates the Vite plugin for serving and building Forge blocks.
 */
export function blocksPlugin(options: BlocksPluginOptions): Plugin {
  const { blocksPath, layoutPath, partialsPath, indexPath } = options;
  const resolvedBlocksPath = path.resolve(blocksPath) + path.sep;

  const partialRegistry: PartialRegistry = createPartialRegistry({ partialsPath });
  partialRegistry.load();

  return {
    name: 'forge-blocks',
    configureServer(server: ViteDevServer) {
      server.watcher.add(partialsPath);
      server.watcher.add(indexPath);
      server.watcher.add(layoutPath);
      server.watcher.add(blocksPath);
      server.watcher.on('change', (filePath: string): void => {
        if (filePath.includes('partials') && filePath.endsWith('.hbs')) {
          partialRegistry.load();
          server.ws.send({ type: 'full-reload' });
          return;
        }
        // Reload on any block source file (html/ts/css) or the shared layout — resolved-path
        // comparison, not a raw string match, so it holds up under symlinked workspace mounts.
        if (filePath === indexPath || filePath === layoutPath || path.resolve(filePath).startsWith(resolvedBlocksPath)) {
          server.ws.send({ type: 'full-reload' });
        }
      });

      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next: () => void): Promise<void> => {
        // Compare against the pathname only — the index page carries the active search/filter
        // state as a query string (e.g. `/?q=menu&type=component`) so that browser back/forward
        // restores it, and req.url includes that query string.
        const [pathname, search = ''] = (req.url || '').split('?');

        if (pathname === '/manifest.json') {
          const blocks = await discoverBlocks(blocksPath);
          const categories = discoverCategories(blocksPath);
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ blocks, categories }));
          return;
        }
        if (pathname === '/' || pathname === '/index.html') {
          const html = fs.readFileSync(indexPath, 'utf-8');
          const transformed = await server.transformIndexHtml(req.url!, html);
          res.setHeader('Content-Type', 'text/html');
          res.end(transformed);
          return;
        }
        // Dev server URL rewriting for block HTML files.
        // Pattern: /<category>/.../<name>.html -> /src/blocks/<category>/.../<name>.html
        // Any depth ≥ 3 segments is a block URL — the deepest component blocks nest
        // 5 levels (e.g. components/app-bar/help-button/demo/demo.html).
        const isBlockHtml = /^\/[^/@]+(?:\/[^/]+){2,}\.html$/.test(pathname);
        if (isBlockHtml && !pathname.includes('/src/blocks/')) {
          req.url = '/src/blocks' + pathname + (search ? `?${search}` : '');
        }
        // Image assets a block references relative to the base href (e.g.
        // components/landing-page-layout/with-background-image/snowboarding-bg.webp), matching
        // where build-blocks.ts copies them in dist.
        const isBlockImage = /^\/[^/@]+(?:\/[^/]+){2,}\.(?:webp|png)$/.test(pathname);
        if (isBlockImage && !pathname.includes('/src/blocks/') && fs.existsSync(path.join(blocksPath, pathname))) {
          req.url = '/src/blocks' + pathname;
        }
        next();
      });
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html: string, ctx: IndexHtmlTransformContext): string {
        // Only compile files that actually live under `src/blocks/` — comparing filenames
        // against an exclusion list is fragile to path normalization differences (e.g. a
        // symlinked workspace mount), which let index.html slip through and get treated as
        // a block template.
        if (!path.resolve(ctx.filename).startsWith(resolvedBlocksPath)) {
          return html;
        }

        partialRegistry.load();

        const scriptPath = ctx.filename.replace(/\.html$/, '.ts');
        const stylePath = ctx.filename.replace(/\.html$/, '.css');
        const blockScriptSrc = fs.existsSync(scriptPath)
          ? '/' + path.relative(process.cwd(), scriptPath).replace(/\\/g, '/')
          : undefined;
        const blockStyleSrc = fs.existsSync(stylePath)
          ? '/' + path.relative(process.cwd(), stylePath).replace(/\\/g, '/')
          : undefined;

        const result = compileBlock(html, {
          layoutPath,
          partialRegistry,
          baseHref: '/',
          blockScriptSrc,
          blockStyleSrc
        });

        if (!result.success && result.error) {
          console.warn(`Block compilation warning: ${result.error}`);
        }

        return result.html;
      }
    }
  };
}
