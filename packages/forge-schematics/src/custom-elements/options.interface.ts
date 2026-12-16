export interface IConfigOptions {
  config?: string;
}

export interface ICliOptions {
  componentDependencies?: Record<string, string[]>;
  /** Dictionary keyed by tag name, overriding `importPath` for elements that aren't exported from it (e.g. subpath-only components). */
  importPathOverrides?: Record<string, string>;
  /** Import each element from `<importPath>/<module directory>`, using the element's module path in the manifest. */
  importPathFromManifest?: boolean;
  /** Path prefix stripped from manifest module paths when `importPathFromManifest` is set (e.g. `src/lib`). */
  manifestModuleRoot?: string;
  /** Package name that generated folders are published under as ng-packagr secondary entry points (e.g. `@tylertech/forge-angular`). */
  entryPointPrefix?: string;
  manifest: string;
  importPath: string;
  outDir: string;
  outDirExcludePrefix: string;
  exclude: string;
  modulePrefix: string;
  useDefineFunction: boolean;
}
export type IOptions = IConfigOptions | ICliOptions;
