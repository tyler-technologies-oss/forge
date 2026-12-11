import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { API_ISSUE_RULES, MarkupIssue, MarkupValidationService } from './markup-validation-service.js';
import { ComponentSource } from './component-source.js';
import { CEMComponentDeclaration, CustomElementsManifest } from '../types/cem.js';

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const blocksRoot = join(packageRoot, '..', '..', 'blocks', 'src', 'blocks');
const manifestPath = join(packageRoot, '..', 'forge', 'custom-elements.json');
const tableManifestPath = join(packageRoot, '..', 'forge-table', 'custom-elements.json');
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
  // forge-mcp loads only the @tylertech/forge manifest, so rich text editor tags are unknown to it (FORGE-411).
  'components/rich-text-editor/character-limits/character-limits.html',
  'components/rich-text-editor/composed-toolbar/composed-toolbar.html',
  'components/rich-text-editor/demo/demo.html',
  'components/rich-text-editor/disabled/disabled.html',
  'components/rich-text-editor/form-integration/form-integration.html',
  'components/rich-text-editor/links/links.html',
  'components/rich-text-editor/output-formats/output-formats.html',
  'components/rich-text-editor/read-only/read-only.html',
  'components/rich-text-editor/renderer/renderer.html',
  'components/secret/css-only/css-only.html',
  'components/stepper/demo/demo.html',
  'components/stepper/vertical/vertical.html',
  'components/time-picker/demo/demo.html',
  'components/view-switcher/animation/animation.html',
  'components/view-switcher/basic-usage/basic-usage.html',
  'forms/add-illustration/add-illustration.html',
  'forms/complex-form-with-grouped-sections/complex-form-with-grouped-sections.html',
  'lists/list-management/list-management.html',
  // These data table blocks use features that are not released yet, so the forge-table manifest does not list them.
  'data-table/cell-selection/cell-selection.html',
  'data-table/cell-spanning/cell-spanning.html',
  'data-table/columns/columns.html',
  'data-table/grouping/grouping.html',
  'data-table/grouping-single-column/grouping-single-column.html',
  'data-table/toolbar-and-tools/toolbar-and-tools.html',
  'data-table/virtualization-columns/virtualization-columns.html'
]);

// Blocks that break the design rules in markup-rules.ts (mostly inline styles). Models copy blocks, so these produce
// validate_markup errors in generated UI. Fix the block, then remove its entry here.
const KNOWN_RULE_DRIFT = new Set([
  'application-layout/compact-context-switcher/compact-context-switcher.html',
  'application-layout/detailed-context-switcher/detailed-context-switcher.html',
  'cards/cohort-status-card/cohort-status-card.html',
  'cards/icon-card/icon-card.html',
  'components/backdrop/demo/demo.html',
  'components/badge/strong/strong.html',
  'components/badge/themed/themed.html',
  'components/banner/themed/themed.html',
  'components/card/styled/styled.html',
  'components/checkbox/css-only/css-only.html',
  'components/dialog/css-only/css-only.html',
  'components/drawer/demo/demo.html',
  'components/drawer/mini-drawer/demo/demo.html',
  'components/drawer/mini-drawer/hover/hover.html',
  'components/focus-indicator/demo/demo.html',
  'components/focus-indicator/with-card/with-card.html',
  'components/icon-button/with-label/with-label.html',
  'components/icon/custom-svg/custom-svg.html',
  'components/inline-message/themed/themed.html',
  'components/key/demo/demo.html',
  'components/keyboard-shortcut/demo/demo.html',
  'components/meter/grouped/grouped.html',
  'components/meter/tickmarks/tickmarks.html',
  'components/popover/demo/demo.html',
  'components/popover/non-modal/non-modal.html',
  'components/radio/css-only/css-only.html',
  'components/responsive-toolbar/demo/demo.html',
  'components/skeleton/buttons/buttons.html',
  'components/skeleton/chips/chips.html',
  'components/skeleton/form-field/form-field.html',
  'components/skeleton/list/list.html',
  'components/skeleton/profile/profile.html',
  'components/split-button/demo/demo.html',
  'components/split-view/demo/demo.html',
  'components/state-layer/css-only/css-only.html',
  'components/state-layer/demo/demo.html',
  'components/state-layer/with-card/with-card.html',
  'components/structured-card/scrollable-body-content/scrollable-body-content.html',
  'components/switch/css-only/css-only.html',
  'components/tabs/scrolling/scrolling.html',
  'components/tabs/vertical/vertical.html'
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
  const manifestPaths = [manifestPath, ...(existsSync(tableManifestPath) ? [tableManifestPath] : [])];
  const components = new Map<string, CEMComponentDeclaration>();
  for (const path of manifestPaths) {
    const manifest = JSON.parse(readFileSync(path, 'utf-8')) as CustomElementsManifest;
    for (const module of manifest.modules) {
      for (const declaration of module.declarations) {
        if (declaration.customElement && declaration.tagName) {
          components.set(declaration.tagName, declaration);
        }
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
  const service = new MarkupValidationService();
  const source = canRun ? loadSource() : undefined;
  const failingBlocks = async (isCounted: (issue: MarkupIssue) => boolean): Promise<Set<string>> => {
    const failing = new Set<string>();
    for (const file of findBlocks(blocksRoot)) {
      const html = readFileSync(file, 'utf-8');
      const body = html.replace(/^[\s\S]*?<body[^>]*>/i, '').replace(/<\/body>[\s\S]*$/i, '');
      const { issues } = await service.validate({ html: body, source: source! });
      if (issues.some(issue => issue.severity === 'error' && isCounted(issue))) {
        failing.add(relative(blocksRoot, file));
      }
    }
    return failing;
  };

  it('should validate every block against the component API without errors beyond the known drift', async () => {
    const failing = await failingBlocks(issue => API_ISSUE_RULES.has(issue.rule));

    expect([...failing].filter(file => !KNOWN_DRIFT.has(file))).toEqual([]);
    expect([...KNOWN_DRIFT].filter(file => !failing.has(file))).toEqual([]);
  });

  it('should validate every block against the design rules without errors beyond the known drift', async () => {
    const failing = await failingBlocks(issue => !API_ISSUE_RULES.has(issue.rule));

    expect([...failing].filter(file => !KNOWN_RULE_DRIFT.has(file))).toEqual([]);
    expect([...KNOWN_RULE_DRIFT].filter(file => !failing.has(file))).toEqual([]);
  });
});
