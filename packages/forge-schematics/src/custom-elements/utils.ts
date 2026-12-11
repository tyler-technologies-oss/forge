import { FileDoesNotExistException, Tree } from '@angular-devkit/schematics';
import * as schema from 'custom-elements-manifest/schema';
import { posix } from 'path';
import { ICliOptions } from './options.interface';

export type CustomElementClassDeclaration = schema.CustomElement & schema.CustomElementDeclaration;
export type TaggedCustomElement = CustomElementClassDeclaration & { tagName: string };

/**
 * Returns a declaration matching the provided selector.
 * @param modules The array of modules from the manifest.
 * @param selector A selector to use to locate a declaration within any of the modules.
 * @returns The matching declaration if found, or undefined.
 */
export function getDeclaration(modules: schema.Module[], selector: (x: schema.Declaration) => boolean): schema.Declaration | undefined {
  const foundModule = modules.find(module => module.declarations?.some(selector));
  return foundModule?.declarations?.find(selector);
}

/**
 * Determine if a declared export of a module represents a custom element, accounting for inheritance.
 * @param declaration A declared export from the manifest.
 * @param modules The array of modules from the manifest.
 * @returns True if the declaration represents a custom element, false otherwise.
 */
export function isCustomElement(declaration: schema.Declaration | undefined, modules: schema.Module[]): declaration is CustomElementClassDeclaration {
  if (!declaration) {
    return false;
  }
  if ('customElement' in declaration && declaration.customElement) {
    return true;
  }
  if ('superclass' in declaration && declaration.superclass) {
    return isCustomElement(
      getDeclaration(modules, d => d.name === declaration.superclass?.name),
      modules
    );
  }
  return false;
}

/**
 * Processes schematic configuration to return the appropriate directory to output a generated custom element proxy.
 * @param cliOptions The schematic options
 * @param tagName The tag name of the custom element.
 * @param options.relative Whether to generate the path relative to the base configured outDir.
 * @returns The output directory to use for the custom element proxy.
 */
export function getOutDir(cliOptions: ICliOptions, tagName: string, options?: { relative?: boolean }): string {
  return `${options?.relative ? '' : (cliOptions.outDir ?? '.')}/${
    cliOptions.outDirExcludePrefix ? tagName.replace(new RegExp(`^${cliOptions.outDirExcludePrefix}`), '') : tagName
  }`;
}

/**
 * Resolves the module specifier to import a custom element's class and define function from.
 * @param cliOptions The schematic options
 * @param tagName The tag name of the custom element.
 * @param modulePath The path of the manifest module that declares the custom element.
 * @returns The `importPathOverrides` entry for the tag if present, otherwise a subpath derived from the module's
 * directory when `importPathFromManifest` is set, otherwise `importPath`.
 */
export function getImportPath(cliOptions: ICliOptions, tagName: string, modulePath: string): string {
  const override = cliOptions.importPathOverrides?.[tagName];
  if (override) {
    return override;
  }
  if (!cliOptions.importPathFromManifest) {
    return cliOptions.importPath;
  }

  const moduleRoot = cliOptions.manifestModuleRoot?.replace(/^\.?\/+|\/+$/g, '');
  const moduleDir = posix.dirname(modulePath.replace(/^\.?\/+/, ''));
  const subpath = moduleRoot && moduleDir.startsWith(`${moduleRoot}/`) ? moduleDir.slice(moduleRoot.length + 1) : moduleDir;
  return subpath === '.' || subpath === moduleRoot ? cliOptions.importPath : `${cliOptions.importPath}/${subpath}`;
}

/**
 * Resolves the module specifier a generated module uses to import a dependency's generated module.
 * @param cliOptions The schematic options
 * @param tagName The tag name of the dependency.
 * @param moduleFileName The dependency's module file name, without extension.
 * @returns The dependency's entry point (e.g. `@tylertech/forge-angular/icon`) when `entryPointPrefix` is set,
 * otherwise a path relative to the importing module.
 */
export function getDependencyPath(cliOptions: ICliOptions, tagName: string, moduleFileName: string): string {
  const relativeOutDir = getOutDir(cliOptions, tagName, { relative: true });
  return cliOptions.entryPointPrefix ? `${cliOptions.entryPointPrefix}${relativeOutDir}` : `..${relativeOutDir}/${moduleFileName}`;
}

/**
 * Strips off the 'Component' suffix from a class name.
 * @param className A component class name.
 * @returns The component name without the 'Component' suffix.
 */
export function toBaseName(className: string): string {
  return className.replace(/Component$/, '');
}

/**
 * Checks if a non-generated module exists in the target directory.
 * @param tree The filesystem tree context the schematic is being run in.
 * @param targetDir The directory to look in.
 * @returns True if a `.module.ts` file exists in the target directory without the header comment, false otherwise
 */
export function moduleExists(tree: Tree, targetDir: string): boolean {
  return tree.getDir('/' + targetDir).subfiles.some(p => {
    const exists = p.endsWith('.module.ts');
    const isGenerated = readText(tree, `/${targetDir}/${p}`)?.includes(
      '// This code was generated by the angular-custom-elements-schematic.  Any changes will be overwritten next time it runs.'
    );
    return exists && !isGenerated;
  });
}

// Can use tree.readText in Angular 15
function readText(tree: Tree, path: string): string {
  const data = tree.read(path);
  if (data === null) {
    throw new FileDoesNotExistException(path);
  }

  const decoder = new TextDecoder('utf-8', { fatal: true });

  try {
    // With the `fatal` option enabled, invalid data will throw a TypeError
    return decoder.decode(data);
  } catch (e) {
    if (e instanceof TypeError) {
      throw new Error(`Failed to decode "${path}" as UTF-8 text.`);
    }
    throw e;
  }
}

/**
 * Converts a description string into a JSDoc block comment.
 * @param description The description string, which can be multi-line.
 * @param indentLevel Optional level of indentation, defaults to zero.
 * @return The description formatted as a JSDoc block comment.
 */
export function toJsDocBlock(description: string, indentLevel: number = 0): string {
  const indent = '\t'.repeat(indentLevel);
  if (!description.includes('\n')) {
    return `${indent}/** ${description} */`;
  }

  const body = description
    .split('\n')
    .map(line => `${indent} * ${line}`)
    .join('\n');
  return `${indent}/**\n${body}\n${indent} */`;
}
