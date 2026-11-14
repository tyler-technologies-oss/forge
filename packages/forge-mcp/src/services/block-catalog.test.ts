import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MarkupValidationService } from './markup-validation-service.js';
import { ComponentSource } from './component-source.js';
import { CEMComponentDeclaration, CustomElementsManifest } from '../types/cem.js';

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const blocksRoot = join(packageRoot, '..', '..', 'blocks', 'src', 'blocks');
const manifestPath = join(packageRoot, '..', 'forge', 'custom-elements.json');
const canRun = existsSync(blocksRoot) && existsSync(manifestPath);

// Blocks that use APIs the components do not define. Fix the block (or the component), then remove its entry here.
const KNOWN_DRIFT = new Set([
  'cards/icon-card/icon-card.html',
  'components/button-toggle/outline/outline.html',
  'components/calendar/constraints/constraints.html',
  'components/chip-field/confirm-on-blur/confirm-on-blur.html',
  'components/chip-field/disabled/disabled.html',
  'components/chip-field/with-autocomplete/with-autocomplete.html',
  'components/chips/avatar/avatar.html',
  'components/radio/radio-group/demo/demo.html',
  'components/secret/css-only/css-only.html',
  'components/stepper/demo/demo.html',
  'components/stepper/vertical/vertical.html',
  'components/time-picker/demo/demo.html',
  'components/view-switcher/animation/animation.html',
  'components/view-switcher/basic-usage/basic-usage.html',
  'forms/add-illustration/add-illustration.html',
  'forms/complex-form-with-grouped-sections/complex-form-with-grouped-sections.html',
  'lists/list-management/list-management.html'
]);

const findBlocks = (directory: string): string[] =>
  readdirSync(directory).flatMap(entry => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) {
      return findBlocks(path);
    }
    return path.endsWith('.html') ? [path] : [];
  });

const loadSource = (): ComponentSource => {
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8')) as CustomElementsManifest;
  const components = new Map<string, CEMComponentDeclaration>();
  for (const module of manifest.modules) {
    for (const declaration of module.declarations) {
      if (declaration.customElement && declaration.tagName) {
        components.set(declaration.tagName, declaration);
      }
    }
  }
  return {
    getComponent: tag => components.get(tag),
    getTagNames: () => [...components.keys()],
    getAllComponents: () => [...components.values()],
    getManifestSource: () => undefined
  };
};

describe.skipIf(!canRun)('block catalog self-consistency', () => {
  it('should validate every block without errors beyond the known drift', async () => {
    const service = new MarkupValidationService();
    const source = loadSource();
    const failing = new Set<string>();

    for (const file of findBlocks(blocksRoot)) {
      const html = readFileSync(file, 'utf-8');
      const body = html.replace(/^[\s\S]*?<body[^>]*>/i, '').replace(/<\/body>[\s\S]*$/i, '');
      const { issues } = await service.validate({ html: body, source });
      if (issues.some(issue => issue.severity === 'error')) {
        failing.add(relative(blocksRoot, file));
      }
    }

    expect([...failing].filter(file => !KNOWN_DRIFT.has(file))).toEqual([]);
    expect([...KNOWN_DRIFT].filter(file => !failing.has(file))).toEqual([]);
  });
});
