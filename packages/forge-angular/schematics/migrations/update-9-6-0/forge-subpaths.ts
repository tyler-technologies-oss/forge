import { realpathSync } from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

export type ForgeSubpathResolver = (exportName: string) => string | undefined;

/**
 * Maps every export of the `@tylertech/forge` root entry to the most specific subpath that also exports it.
 *
 * Starting from the directory of the file that declares the symbol, walks up to the nearest `index.d.ts` that
 * exports the same name. That directory is the subpath (`esm/tabs/tab-bar/index.d.ts` → `tabs/tab-bar`), so the
 * app imports only that component instead of the whole library.
 * @param forgePackageDir The directory of the installed `@tylertech/forge` package.
 * @returns A function returning the subpath for a root export name, or `undefined` when no subpath exports it.
 */
export function createForgeSubpathResolver(forgePackageDir: string): ForgeSubpathResolver {
  // TypeScript reports declaration files by their real path, so a symlinked install (pnpm) must be resolved first.
  const esmDir = path.join(realpathSync(forgePackageDir), 'esm');
  const rootIndex = path.join(esmDir, 'index.d.ts');
  const program = ts.createProgram([rootIndex], {
    noEmit: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler
  });
  const checker = program.getTypeChecker();
  const indexExportsCache = new Map<string, Set<string>>();

  const exportsOf = (fileName: string): Set<string> => {
    const cached = indexExportsCache.get(fileName);
    if (cached) {
      return cached;
    }
    const sourceFile = program.getSourceFile(fileName) ?? program.getSourceFile(fileName.replace(/\\/g, '/'));
    const moduleSymbol = sourceFile ? checker.getSymbolAtLocation(sourceFile) : undefined;
    const names = new Set(moduleSymbol ? checker.getExportsOfModule(moduleSymbol).map(symbol => symbol.name) : []);
    indexExportsCache.set(fileName, names);
    return names;
  };

  const rootSourceFile = program.getSourceFile(rootIndex);
  const rootSymbol = rootSourceFile ? checker.getSymbolAtLocation(rootSourceFile) : undefined;
  if (!rootSymbol) {
    throw new Error(`Could not read the exports of ${rootIndex}.`);
  }

  const subpaths = new Map<string, string>();
  for (const exported of checker.getExportsOfModule(rootSymbol)) {
    // eslint-disable-next-line no-bitwise -- SymbolFlags is a bit field
    const target = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    const declarationFile = target.declarations?.[0]?.getSourceFile().fileName;
    if (!declarationFile) {
      continue;
    }

    let dir = path.dirname(path.resolve(declarationFile));
    while (dir.startsWith(esmDir) && dir !== esmDir) {
      const indexFile = path.join(dir, 'index.d.ts');
      // Forge emits `index.d.ts` for every barrel but `index.js` only for importable subpaths.
      const isImportable = ts.sys.fileExists(indexFile) && ts.sys.fileExists(path.join(dir, 'index.js'));
      if (isImportable && exportsOf(indexFile).has(exported.name)) {
        subpaths.set(exported.name, path.relative(esmDir, dir).split(path.sep).join('/'));
        break;
      }
      dir = path.dirname(dir);
    }
  }

  return exportName => subpaths.get(exportName);
}
