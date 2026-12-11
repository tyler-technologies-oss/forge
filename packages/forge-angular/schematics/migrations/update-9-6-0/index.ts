import { DirEntry, Rule, SchematicContext, Tree } from '@angular-devkit/schematics';
import * as path from 'path';
import * as ts from 'typescript';
import { createForgeSubpathResolver, ForgeSubpathResolver } from './forge-subpaths';

const FORGE = '@tylertech/forge';
const FORGE_ANGULAR = '@tylertech/forge-angular';
const FORGE_MODULE_SPECIFIERS = new Set([FORGE_ANGULAR, `${FORGE_ANGULAR}/forge-module`]);
const REGISTER_ALL_FUNCTIONS = new Set(['defineComponents', 'defineDeprecatedComponents']);
const SKIPPED_DIRS = new Set(['node_modules', 'dist', 'out-tsc', 'coverage', '.angular', '.git', '.nx']);

interface Finding {
  file: string;
  line: number;
  message: string;
}

interface Replacement {
  start: number;
  end: number;
  text: string;
}

interface FileResult {
  replacements: Replacement[];
  findings: Finding[];
}

/**
 * Migration for @tylertech/forge-angular v9.6.
 *
 * forge-angular now imports Forge from per-component subpaths, so apps only bundle the components they use. Any
 * `import { … } from '@tylertech/forge'` left in the app still pulls in every Forge component, so this migration
 * rewrites those imports to subpath imports (`@tylertech/forge/icon`), one per subpath. Type-only imports and
 * aliases are kept as they are.
 *
 * Usages that can't be rewritten safely are reported with their file and line instead: bare, namespace and
 * default imports of the root, re-exports, dynamic imports, `defineComponents()` calls, `ForgeModule` and
 * symbols that no subpath exports.
 */
export default function (): Rule {
  return (tree: Tree, context: SchematicContext) => {
    const forgePackageDir = findForgePackageDir();
    if (!forgePackageDir) {
      context.logger.warn(`[forge-angular] Could not find '${FORGE}' in node_modules. Skipping the subpath import migration.`);
      return;
    }

    const resolveSubpath = createForgeSubpathResolver(forgePackageDir);
    const findings: Finding[] = [];
    let rewrittenFiles = 0;

    visitTypeScriptFiles(tree.getDir('/'), filePath => {
      const text = tree.readText(filePath);
      if (!text.includes(FORGE)) {
        return;
      }

      const sourceFile = ts.createSourceFile(filePath, text, ts.ScriptTarget.Latest, true);
      const result = migrateSourceFile(sourceFile, resolveSubpath);
      findings.push(...result.findings);
      if (result.replacements.length === 0) {
        return;
      }

      const recorder = tree.beginUpdate(filePath);
      for (const { start, end, text: replacement } of result.replacements) {
        recorder.remove(start, end - start);
        recorder.insertRight(start, replacement);
      }
      tree.commitUpdate(recorder);
      rewrittenFiles++;
    });

    context.logger.info(
      rewrittenFiles > 0
        ? `[forge-angular] Rewrote '${FORGE}' imports to subpath imports in ${rewrittenFiles} file(s).`
        : `[forge-angular] No '${FORGE}' root imports to rewrite.`
    );

    if (findings.length > 0) {
      context.logger.warn(`[forge-angular] ${findings.length} usage(s) still pull in all of '${FORGE}' and need a manual change to benefit from tree-shaking:`);
      for (const { file, line, message } of findings) {
        context.logger.warn(`  - ${file}:${line} — ${message}`);
      }
    }
  };
}

function findForgePackageDir(): string | undefined {
  try {
    return path.dirname(require.resolve(`${FORGE}/package.json`, { paths: [process.cwd()] }));
  } catch {
    return undefined;
  }
}

function visitTypeScriptFiles(dir: DirEntry, visitor: (filePath: string) => void): void {
  for (const fileName of dir.subfiles) {
    if (fileName.endsWith('.ts') && !fileName.endsWith('.d.ts')) {
      visitor(`${dir.path === '/' ? '' : dir.path}/${fileName}`);
    }
  }
  for (const subdirName of dir.subdirs) {
    if (!SKIPPED_DIRS.has(subdirName)) {
      visitTypeScriptFiles(dir.dir(subdirName), visitor);
    }
  }
}

function migrateSourceFile(sourceFile: ts.SourceFile, resolveSubpath: ForgeSubpathResolver): FileResult {
  const replacements: Replacement[] = [];
  const findings: Finding[] = [];
  const report = (node: ts.Node, message: string): void => {
    const { line } = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
    findings.push({ file: sourceFile.fileName.replace(/^\//, ''), line: line + 1, message });
  };

  for (const statement of sourceFile.statements) {
    if (ts.isImportDeclaration(statement) && isStringLiteral(statement.moduleSpecifier, FORGE)) {
      const replacement = rewriteRootImport(statement, sourceFile, resolveSubpath, report);
      if (replacement) {
        replacements.push(replacement);
      }
    } else if (ts.isExportDeclaration(statement) && statement.moduleSpecifier && isStringLiteral(statement.moduleSpecifier, FORGE)) {
      report(statement, `re-export from '${FORGE}' (re-export from the subpaths instead)`);
    } else if (ts.isImportDeclaration(statement) && isForgeModuleImport(statement)) {
      report(statement, `'ForgeModule' registers every Forge component (import the component modules you use instead)`);
    }
  }

  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node)) {
      if (node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments[0] && isStringLiteral(node.arguments[0], FORGE)) {
        report(node, `dynamic import of '${FORGE}' (import a subpath instead)`);
      } else if (ts.isIdentifier(node.expression) && REGISTER_ALL_FUNCTIONS.has(node.expression.text)) {
        report(node, `'${node.expression.text}()' registers every Forge component (define only the components you use)`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);

  return { replacements, findings };
}

function rewriteRootImport(
  declaration: ts.ImportDeclaration,
  sourceFile: ts.SourceFile,
  resolveSubpath: ForgeSubpathResolver,
  report: (node: ts.Node, message: string) => void
): Replacement | undefined {
  const clause = declaration.importClause;
  if (!clause) {
    report(declaration, `side-effect import of '${FORGE}' (import the subpaths of the components you use instead)`);
    return undefined;
  }
  if (clause.name || !clause.namedBindings || ts.isNamespaceImport(clause.namedBindings)) {
    report(declaration, `default or namespace import of '${FORGE}' (switch to named imports from subpaths)`);
    return undefined;
  }

  const groups = new Map<string, string[]>();
  for (const element of clause.namedBindings.elements) {
    const exportName = (element.propertyName ?? element.name).text;
    const subpath = resolveSubpath(exportName);
    if (!subpath) {
      report(element, `'${exportName}' isn't exported from a '${FORGE}' subpath, so it was left on the root import`);
    }
    const specifier = subpath ? `${FORGE}/${subpath}` : FORGE;
    groups.set(specifier, [...(groups.get(specifier) ?? []), element.getText(sourceFile)]);
  }

  if (groups.size === 1 && groups.has(FORGE)) {
    return undefined;
  }

  const quote = declaration.moduleSpecifier.getText(sourceFile).startsWith('"') ? '"' : "'";
  const typePrefix = clause.isTypeOnly ? 'type ' : '';
  const text = [...groups].map(([specifier, elements]) => `import ${typePrefix}{ ${elements.join(', ')} } from ${quote}${specifier}${quote};`).join('\n');
  return { start: declaration.getStart(sourceFile), end: declaration.getEnd(), text };
}

function isForgeModuleImport(declaration: ts.ImportDeclaration): boolean {
  const bindings = declaration.importClause?.namedBindings;
  if (!ts.isStringLiteral(declaration.moduleSpecifier) || !FORGE_MODULE_SPECIFIERS.has(declaration.moduleSpecifier.text)) {
    return false;
  }
  return !!bindings && ts.isNamedImports(bindings) && bindings.elements.some(element => (element.propertyName ?? element.name).text === 'ForgeModule');
}

function isStringLiteral(node: ts.Node, value: string): boolean {
  return ts.isStringLiteral(node) && node.text === value;
}
