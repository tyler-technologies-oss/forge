import { describe, it, expect } from 'vitest';
import { MarkupValidationService } from './markup-validation-service.js';
import { ComponentSource } from './component-source.js';
import { CEMComponentDeclaration } from '../types/cem.js';

const tags = [
  'forge-list',
  'forge-list-item',
  'forge-icon',
  'forge-badge',
  'forge-card',
  'forge-scaffold',
  'forge-toolbar',
  'forge-dialog',
  'forge-drawer',
  'forge-table',
  'forge-button',
  'forge-app-layout',
  'forge-count-card'
];
const components: CEMComponentDeclaration[] = tags.map(tagName => ({ kind: 'class', name: tagName, tagName, customElement: true }));
const source: ComponentSource = {
  getComponent: tag => components.find(c => c.tagName === tag),
  getTagNames: () => tags,
  getAllComponents: () => components,
  getManifestSource: () => undefined
};
const subpathOnlyComponents = ['forge-app-layout', 'forge-count-card'];

describe('markup design rules', () => {
  const service = new MarkupValidationService();
  const rulesFor = async (html: string): Promise<string[]> => {
    const { issues } = await service.validate({ html, source, subpathOnlyComponents });
    return issues.filter(issue => issue.kind === 'rule').map(issue => issue.rule);
  };

  describe('parity with the plugin write hook', () => {
    it('should reject icon imports from subpaths that do not exist', async () => {
      expect(await rulesFor(`<script type="module">import { tylIconHome } from '@tylertech/tyler-icons/standard';</script>`)).toEqual(['icon-import-path']);
      expect(await rulesFor(`<script type="module">import { tylIconHome } from '@tylertech/tyler-icons';</script>`)).toEqual([]);
    });

    it('should require the side-effect import for subpath-only components when the page imports Forge', async () => {
      const markup = '<forge-app-layout></forge-app-layout><forge-count-card></forge-count-card>';

      expect(await rulesFor(`<script type="module">import '@tylertech/forge';</script>${markup}`)).toEqual([
        'subpath-side-effect-import',
        'subpath-side-effect-import'
      ]);
      expect(
        await rulesFor(
          `<script type="module">import '@tylertech/forge'; import '@tylertech/forge/app-layout'; import '@tylertech/forge/count-card';</script>${markup}`
        )
      ).toEqual([]);
      expect(await rulesFor(markup)).toEqual([]);
    });

    it('should read the CDN script tags when the page loads Forge from the CDN', async () => {
      const cdn = (path: string): string => `<script type="module" src="https://cdn.forge.tylertech.com/v1/libs/@tylertech/forge@3.26.0/${path}"></script>`;

      expect(await rulesFor(`${cdn('index.js')}<forge-app-layout></forge-app-layout>`)).toEqual(['subpath-side-effect-import']);
      expect(await rulesFor(`${cdn('index.js')}${cdn('app-layout/index.js')}<forge-app-layout></forge-app-layout>`)).toEqual([]);
    });

    it('should reject card titles styled above text-heading3', async () => {
      const card = (title: string): string => `<forge-card><forge-scaffold><forge-toolbar slot="header">${title}</forge-toolbar></forge-scaffold></forge-card>`;

      expect(await rulesFor(card('<h2 slot="start" class="text-heading4">Recent</h2>'))).toEqual(['card-title-style']);
      expect(await rulesFor(card('<h2 slot="start" class="forge-typography--heading6">Recent</h2>'))).toEqual(['card-title-style']);
      expect(await rulesFor(card('<h2 slot="start" class="text-heading3">Recent</h2>'))).toEqual([]);
    });

    it('should allow a dialog title style inside a dialog opened from a card', async () => {
      const html = '<forge-card><forge-dialog><forge-toolbar><h1 slot="start" class="text-heading4">Delete</h1></forge-toolbar></forge-dialog></forge-card>';

      expect(await rulesFor(html)).toEqual([]);
    });

    it('should reject typography classes used as a heading inside a card', async () => {
      const html = '<forge-card><div class="text-label2">Open permits</div><div class="text-body1">There are 12 open permits.</div></forge-card>';

      expect(await rulesFor(html)).toEqual(['typography-as-heading']);
    });

    it('should reject a div with role dialog', async () => {
      expect(await rulesFor('<div role="dialog" aria-modal="true"></div>')).toEqual(['use-forge-component']);
      expect(await rulesFor('<dialog class="forge-dialog"></dialog><div class="forge-dialog" role="dialog"></div>')).toEqual([]);
    });

    it('should reject a div styled as a card, modal or drawer', async () => {
      expect(await rulesFor('<div class="summary-card">12</div>')).toEqual(['use-forge-component']);
      expect(await rulesFor('<div class="modal">x</div>')).toEqual(['use-forge-component']);
      expect(await rulesFor('<div class="forge-card">CSS-only card</div><div class="card-grid"></div>')).toEqual([]);
      expect(await rulesFor('<div class="summary-card"><forge-card>12</forge-card></div>')).toEqual([]);
    });

    it('should reject every inline style but the documented body app-shell styles', async () => {
      const html =
        '<body style="margin: 0; height: 100vh"><div style="padding: 16px"></div><forge-button style="--forge-button-background: red"></forge-button></body>';

      expect(await rulesFor(html)).toEqual(['no-inline-style', 'no-inline-style']);
      expect(await rulesFor('<svg><stop style="stop-color: var(--forge-theme-primary)"></stop></svg>')).toEqual([]);
    });

    it('should reject internal component classes on a Forge host', async () => {
      expect(await rulesFor('<forge-button class="forge-button--raised"></forge-button>')).toEqual(['no-internal-class-on-host']);
      expect(await rulesFor('<forge-button class="action"></forge-button>')).toEqual([]);
    });
  });

  describe('composition rules from validate_ui_plan', () => {
    it('should reject a page-level heading inside a card', async () => {
      expect(await rulesFor('<forge-card><h1 class="text-heading5">Dashboard</h1></forge-card>')).toEqual(['card-title-style']);
    });

    it('should reject hand-rolled tables but accept forge-table and the CSS-only table', async () => {
      expect(await rulesFor('<table><tr><td>1</td></tr></table>')).toEqual(['no-native-table']);
      expect(await rulesFor('<table class="forge-data-table"></table><forge-table></forge-table>')).toEqual([]);
    });

    it('should reject typography classes that are not Forge styles', async () => {
      expect(await rulesFor('<h2 class="text-heading9">A</h2><span class="forge-typography--caption">B</span>')).toEqual([
        'typography-role',
        'typography-role'
      ]);
      expect(await rulesFor('<h2 class="text-heading4 text-center text-sm">A</h2><span class="text-label3">B</span>')).toEqual([]);
    });
  });

  describe('list item height', () => {
    const stacked = `<div class="flex flex-col"><div><span>INC-2047</span></div><span>Replication lag</span><span>Details</span></div>`;

    it('should reject a list item that stacks content without two-line, three-line or wrap', async () => {
      expect(await rulesFor(`<forge-list><forge-list-item>${stacked}</forge-list-item></forge-list>`)).toEqual(['list-item-multi-line']);
    });

    it('should accept the same content when the item or its list sets a height', async () => {
      expect(await rulesFor(`<forge-list><forge-list-item three-line>${stacked}</forge-list-item></forge-list>`)).toEqual([]);
      expect(await rulesFor(`<forge-list wrap><forge-list-item>${stacked}</forge-list-item></forge-list>`)).toEqual([]);
      expect(await rulesFor(`<forge-list><forge-list-item [attr.two-line]="true">${stacked}</forge-list-item></forge-list>`)).toEqual([]);
    });

    it('should accept single-line items and items that use the text slots', async () => {
      expect(
        await rulesFor(
          '<forge-list><forge-list-item><forge-icon slot="start" name="home"></forge-icon><span>Home</span><forge-badge slot="end">New</forge-badge></forge-list-item></forge-list>'
        )
      ).toEqual([]);
      expect(
        await rulesFor('<forge-list><forge-list-item two-line><span>Title</span><span slot="secondary-text">Details</span></forge-list-item></forge-list>')
      ).toEqual([]);
    });
  });

  it('should attach the fix and a guidance topic to every rule issue', async () => {
    const { issues } = await service.validate({ html: '<div style="padding: 4px"></div>', source });

    expect(issues[0]).toMatchObject({ rule: 'no-inline-style', severity: 'error', line: 1, col: 6, topic: 'design/spacing' });
    expect(issues[0].fix).toMatch(/--forge-spacing/);
  });
});
