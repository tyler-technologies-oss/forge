import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getComponentSource } from './component-source.js';

vi.mock('./cem-loader.js', () => ({
  getCEMLoader: vi.fn(() => ({
    isLoaded: vi.fn(() => true),
    loadCEM: vi.fn().mockResolvedValue(undefined),
    getComponent: vi.fn(() => undefined),
    getComponentTagNames: vi.fn(() => []),
    getAllComponents: vi.fn(() => []),
    getComponentPackage: vi.fn(() => undefined)
  }))
}));

const manifestFor = (tagName: string): unknown => ({
  schemaVersion: '1.0.0',
  modules: [{ kind: 'javascript-module', path: 'x.js', exports: [], declarations: [{ kind: 'class', name: 'X', tagName, customElement: true }] }]
});

describe('getComponentSource', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('should load the manifest for the requested version and report it as pinned', async () => {
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue({ ok: true, json: () => Promise.resolve(manifestFor('forge-pinned')) } as Response);

    const source = await getComponentSource('^3.24.0');

    expect(fetchSpy).toHaveBeenCalledWith(expect.stringContaining('@tylertech/forge@3.24.0/custom-elements.json'), expect.anything());
    expect(source.getComponent('forge-pinned')).toBeDefined();
    expect(source.getManifestSource('forge-pinned')).toMatchObject({ version: '3.24.0', isPinned: true });
  });

  it('should reuse the loaded manifest for repeat requests of the same version', async () => {
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue({ ok: true, json: () => Promise.resolve(manifestFor('forge-cached')) } as Response);

    await getComponentSource('3.20.0');
    await getComponentSource('3.20.0');

    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('should reject versions that are not exact versions', async () => {
    await expect(getComponentSource('latest')).rejects.toThrow('Invalid version');
  });

  it('should explain when the requested version cannot be fetched', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({ ok: false, status: 404 } as Response);

    await expect(getComponentSource('9.9.9')).rejects.toThrow('Could not fetch the @tylertech/forge@9.9.9 manifest');
  });
});
