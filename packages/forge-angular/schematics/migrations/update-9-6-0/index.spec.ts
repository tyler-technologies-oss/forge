import { Tree } from '@angular-devkit/schematics';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';
import * as path from 'path';
import { describe, expect, it } from 'vitest';

const collectionPath = path.join(__dirname, '../../../dist/schematics/migrations/migration.json');
const MIGRATION = 'update-9-6-0';
const FILE = '/src/app/app.ts';

async function migrate(files: Record<string, string>): Promise<{ tree: Tree; warnings: string[] }> {
  const runner = new SchematicTestRunner('migrations', collectionPath);
  const warnings: string[] = [];
  runner.logger.subscribe(entry => {
    if (entry.level === 'warn') {
      warnings.push(entry.message);
    }
  });
  const startingTree = Tree.empty();
  Object.entries(files).forEach(([filePath, content]) => startingTree.create(filePath, content));
  const tree = await runner.runSchematic(MIGRATION, {}, startingTree);
  return { tree, warnings };
}

describe(MIGRATION, () => {
  it('should rewrite root imports to one import per subpath', async () => {
    const { tree } = await migrate({
      [FILE]: `import { IconRegistry, IColumnConfiguration, IIcon } from '@tylertech/forge';\n\nexport const registry = IconRegistry;\n`
    });

    expect(tree.readText(FILE)).toBe(
      `import { IconRegistry, IIcon } from '@tylertech/forge/icon';\nimport { IColumnConfiguration } from '@tylertech/forge/table';\n\nexport const registry = IconRegistry;\n`
    );
  });

  it('should keep type-only imports, inline type modifiers and aliases as they are', async () => {
    const { tree } = await migrate({
      [FILE]: [
        `import type { IColumnConfiguration } from '@tylertech/forge';`,
        `import { IconRegistry as Icons, type IIcon } from "@tylertech/forge";`,
        ''
      ].join('\n')
    });

    expect(tree.readText(FILE)).toBe(
      [
        `import type { IColumnConfiguration } from '@tylertech/forge/table';`,
        `import { IconRegistry as Icons, type IIcon } from "@tylertech/forge/icon";`,
        ''
      ].join('\n')
    );
  });

  it('should keep symbols that no subpath exports on the root import and report them', async () => {
    const { tree, warnings } = await migrate({
      [FILE]: `import { defineComponents, IconRegistry } from '@tylertech/forge';\n\ndefineComponents();\n`
    });

    expect(tree.readText(FILE)).toBe(
      `import { defineComponents } from '@tylertech/forge';\nimport { IconRegistry } from '@tylertech/forge/icon';\n\ndefineComponents();\n`
    );
    expect(warnings).toContainEqual(expect.stringContaining(`src/app/app.ts:1 — 'defineComponents' isn't exported from a '@tylertech/forge' subpath`));
    expect(warnings).toContainEqual(expect.stringContaining(`src/app/app.ts:3 — 'defineComponents()' registers every Forge component`));
  });

  it('should report side-effect, namespace and dynamic imports of the root without rewriting them', async () => {
    const content = [
      `import '@tylertech/forge';`,
      `import * as forge from '@tylertech/forge';`,
      `export const load = () => import('@tylertech/forge');`,
      ''
    ].join('\n');
    const { tree, warnings } = await migrate({ [FILE]: content });

    expect(tree.readText(FILE)).toBe(content);
    expect(warnings).toContainEqual(expect.stringContaining('src/app/app.ts:1 — side-effect import'));
    expect(warnings).toContainEqual(expect.stringContaining('src/app/app.ts:2 — default or namespace import'));
    expect(warnings).toContainEqual(expect.stringContaining('src/app/app.ts:3 — dynamic import'));
  });

  it('should report ForgeModule usage when it is imported from forge-angular', async () => {
    const content = `import { ForgeButtonModule, ForgeModule } from '@tylertech/forge-angular';\n`;
    const { tree, warnings } = await migrate({ [FILE]: content });

    expect(tree.readText(FILE)).toBe(content);
    expect(warnings).toContainEqual(expect.stringContaining(`src/app/app.ts:1 — 'ForgeModule' registers every Forge component`));
  });

  it('should report ForgeModule usage when it is imported from the forge-module entry point', async () => {
    const content = `import { ForgeModule } from '@tylertech/forge-angular/forge-module';\n`;
    const { tree, warnings } = await migrate({ [FILE]: content });

    expect(tree.readText(FILE)).toBe(content);
    expect(warnings).toContainEqual(expect.stringContaining(`src/app/app.ts:1 — 'ForgeModule' registers every Forge component`));
  });

  it('should report re-exports of the root without rewriting them', async () => {
    const content = `export { IconRegistry } from '@tylertech/forge';\n`;
    const { tree, warnings } = await migrate({ [FILE]: content });

    expect(tree.readText(FILE)).toBe(content);
    expect(warnings).toContainEqual(expect.stringContaining(`src/app/app.ts:1 — re-export from '@tylertech/forge'`));
  });

  it('should report a default import mixed with named imports without rewriting it', async () => {
    const content = `import forge, { IconRegistry } from '@tylertech/forge';\n`;
    const { tree, warnings } = await migrate({ [FILE]: content });

    expect(tree.readText(FILE)).toBe(content);
    expect(warnings).toContainEqual(expect.stringContaining('src/app/app.ts:1 — default or namespace import'));
  });

  it('should report defineDeprecatedComponents() calls', async () => {
    const { warnings } = await migrate({
      [FILE]: `import { defineDeprecatedComponents } from '@tylertech/forge';\n\ndefineDeprecatedComponents();\n`
    });

    expect(warnings).toContainEqual(expect.stringContaining(`src/app/app.ts:3 — 'defineDeprecatedComponents()' registers every Forge component`));
  });

  it('should not change files that already use subpath imports when run again', async () => {
    const { tree: firstRun } = await migrate({ [FILE]: `import { IconRegistry, IColumnConfiguration } from '@tylertech/forge';\n` });
    const migrated = firstRun.readText(FILE);
    const { tree: secondRun, warnings } = await migrate({ [FILE]: migrated });

    expect(secondRun.readText(FILE)).toBe(migrated);
    expect(warnings).toEqual([]);
  });

  it('should skip declaration files and node_modules', async () => {
    const content = `import { IconRegistry } from '@tylertech/forge';\n`;
    const { tree } = await migrate({ '/node_modules/some-lib/index.ts': content, '/src/types.d.ts': content });

    expect(tree.readText('/node_modules/some-lib/index.ts')).toBe(content);
    expect(tree.readText('/src/types.d.ts')).toBe(content);
  });
});
