/**
 * Standalone block build script.
 * Compiles all blocks with Handlebars and outputs to dist directory.
 */

import fs from 'node:fs';
import path from 'node:path';
import { glob } from 'glob';
import { transformWithEsbuild } from 'vite';
import { compileBlock } from './block-compiler.js';
import { createPartialRegistry } from './partial-registry.js';
import { generateManifest } from './generate-manifest.js';
import { UNRELEASED_BLOCK_IGNORE } from './unreleased.js';

const BLOCKS_PATH = 'src/blocks';
const LAYOUT_PATH = 'src/includes/base.html';
const PARTIALS_PATH = 'src/partials';
const DIST_DIR = 'dist';
/** Path prefix for emitted asset/script URLs, e.g. "/forge-blocks/" when deployed under a subpath. */
const BASE_HREF = process.env.BASE_HREF || '/';

async function buildBlocks(): Promise<void> {
  console.log('Building blocks...');
  console.log(`Base HREF: ${BASE_HREF}`);

  const partialRegistry = createPartialRegistry({ partialsPath: PARTIALS_PATH });
  partialRegistry.load();

  const blockFiles = await glob(`${BLOCKS_PATH}/**/*.html`, { nodir: true, ignore: UNRELEASED_BLOCK_IGNORE });

  for (const blockFile of blockFiles) {
    const blockHtml = fs.readFileSync(blockFile, 'utf-8');
    const scriptFile = blockFile.replace(/\.html$/, '.ts');
    const styleFile = blockFile.replace(/\.html$/, '.css');
    const blockScriptSrc = fs.existsSync(scriptFile)
      ? `${BASE_HREF}${path.relative(BLOCKS_PATH, scriptFile).replace(/\\/g, '/').replace(/\.ts$/, '.js')}`
      : undefined;
    const blockStyleSrc = fs.existsSync(styleFile)
      ? `${BASE_HREF}${path.relative(BLOCKS_PATH, styleFile).replace(/\\/g, '/')}`
      : undefined;

    const result = compileBlock(blockHtml, {
      layoutPath: LAYOUT_PATH,
      partialRegistry,
      baseHref: BASE_HREF,
      blockScriptSrc,
      blockStyleSrc
    });

    if (!result.success) {
      console.error(`Failed to compile ${blockFile}: ${result.error}`);
      continue;
    }

    const relativePath = path.relative(BLOCKS_PATH, blockFile);
    const outputPath = path.join(DIST_DIR, relativePath);
    const outputDir = path.dirname(outputPath);

    fs.mkdirSync(outputDir, { recursive: true });
    fs.writeFileSync(outputPath, result.html);

    if (blockScriptSrc) {
      const tsSource = fs.readFileSync(scriptFile, 'utf-8');
      const { code } = await transformWithEsbuild(tsSource, scriptFile, { minify: false });
      const readableScriptPath = outputPath.replace(/\.html$/, '.source.js');
      fs.writeFileSync(readableScriptPath, code);
    }

    console.log(`Built: ${relativePath}`);
  }

  const staticAssets = await glob(`${BLOCKS_PATH}/**/*.{webp,png,css}`, { nodir: true, ignore: UNRELEASED_BLOCK_IGNORE });
  for (const asset of staticAssets) {
    const relativePath = path.relative(BLOCKS_PATH, asset);
    const destPath = path.join(DIST_DIR, relativePath);
    const destDir = path.dirname(destPath);
    fs.mkdirSync(destDir, { recursive: true });
    fs.copyFileSync(asset, destPath);
  }

  await generateManifest({
    blocksPath: BLOCKS_PATH,
    outputPath: `${DIST_DIR}/manifest.json`,
    silent: false
  });

  console.log('Build complete!');
}

buildBlocks().catch(console.error);
