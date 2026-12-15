import { CEMComponentDeclaration, CustomElementsManifest } from '../types/cem.js';
import { getCEMLoader } from './cem-loader.js';
import { fetchForgeManifestForVersion, normalizeForgeVersion } from './forge-version-fetcher.js';
import { PackageManifestSource } from './package-discovery.js';

export interface ManifestSourceContext {
  packageName: string;
  version?: string;
  source: PackageManifestSource;
  isInstalled: boolean;
  isPinned: boolean;
}

export interface ComponentSource {
  getComponent(tagName: string): CEMComponentDeclaration | undefined;
  getTagNames(): string[];
  getAllComponents(): CEMComponentDeclaration[];
  getManifestSource(tagName: string): ManifestSourceContext | undefined;
}

const versionedSources = new Map<string, ComponentSource>();

function buildVersionedSource(manifest: CustomElementsManifest, version: string): ComponentSource {
  const components = new Map<string, CEMComponentDeclaration>();
  for (const module of manifest.modules) {
    for (const declaration of module.declarations) {
      if (declaration.kind === 'class' && declaration.customElement && declaration.tagName) {
        components.set(declaration.tagName, declaration);
      }
    }
  }
  const source: ManifestSourceContext = { packageName: '@tylertech/forge', version, source: 'latest', isInstalled: false, isPinned: true };
  return {
    getComponent: tagName => components.get(tagName),
    getTagNames: () => Array.from(components.keys()).sort(),
    getAllComponents: () => Array.from(components.values()),
    getManifestSource: () => source
  };
}

/**
 * Resolve where component metadata comes from: the version-pinned @tylertech/forge manifest when a version is
 * given, otherwise whatever the CEM loader found (installed, latest published, or bundled).
 * @throws Error if the requested version is malformed or its manifest cannot be fetched
 */
export async function getComponentSource(version?: string): Promise<ComponentSource> {
  if (version) {
    const exact = normalizeForgeVersion(version);
    if (!exact) {
      throw new Error(`Invalid version "${version}". Pass an exact @tylertech/forge version such as "3.24.0".`);
    }
    const cached = versionedSources.get(exact);
    if (cached) {
      return cached;
    }
    const manifest = await fetchForgeManifestForVersion(exact);
    if (!manifest) {
      throw new Error(`Could not fetch the @tylertech/forge@${exact} manifest. Check that the version exists, or omit "version" to use the default.`);
    }
    const source = buildVersionedSource(manifest.content as CustomElementsManifest, exact);
    versionedSources.set(exact, source);
    return source;
  }

  const loader = getCEMLoader();
  if (!loader.isLoaded()) {
    await loader.loadCEM();
  }
  return {
    getComponent: tagName => loader.getComponent(tagName),
    getTagNames: () => loader.getComponentTagNames(),
    getAllComponents: () => loader.getAllComponents(),
    getManifestSource: tagName => {
      const pkg = loader.getComponentPackage(tagName);
      return pkg
        ? { packageName: pkg.packageName, version: pkg.version, source: pkg.source, isInstalled: pkg.source === 'installed', isPinned: false }
        : undefined;
    }
  };
}
