import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MAX_PLAN_CODE_CHARS, PlanForgeUITool } from './plan-forge-ui-tool.js';
import { _resetBlocksManifestCacheForTests } from '../../services/blocks-manifest-service.js';
import { _resetIconSearchServiceForTests } from '../../services/icon-search-service.js';
import { _resetGuidanceCacheForTests } from '../../services/guidance-service.js';

const block = (id: string, name: string, description: string, tags: string[], category: string, extra: object = {}): object => ({
  id,
  name,
  description,
  tags,
  category,
  file: `${id}.html`,
  ...extra
});

const manifest = {
  blocks: [
    block(
      'application-layout/basic/basic',
      'Basic Application Layout',
      'App shell with app bar, navigation drawer and footer',
      ['layout', 'navigation'],
      'Application Layout'
    ),
    block('application-layout/mini-nav/mini-nav', 'Mini Nav Layout', 'App shell with a mini navigation drawer', ['layout', 'navigation'], 'Application Layout'),
    block(
      'application-layout/detail-page/detail-page',
      'Detail Page',
      'Application shell for a single record detail page',
      ['layout', 'detail', 'page-pattern'],
      'Application Layout'
    ),
    block('dialogs/quick-view/quick-view', 'Quick View Dialog', 'A dialog that shows a record in a quick view', ['dialog', 'detail'], 'Dialogs'),
    block('cards/basic-card/basic-card', 'Basic Card', 'A summary card with a title and content', ['card', 'summary'], 'Cards'),
    block('tables/paginated/paginated', 'Paginated Table', 'A data table with pagination', ['table', 'pagination'], 'Tables'),
    block('forms/login/login', 'Login Form', 'A login form with username and password', ['form', 'login'], 'Forms'),
    block('forms/huge/huge', 'Huge Form', 'A huge registration form', ['form', 'registration'], 'Forms'),
    block('tables/row-actions/row-actions', 'Row Actions', 'Order rows that end with a row actions button', ['row-actions'], 'Tables', { hasScript: true }),
    block(
      'components/page-state/demo/demo',
      'Page State — Demo',
      'Demo usage example for the forge-page-state component.',
      ['page-state', 'demo'],
      'Components'
    )
  ],
  categories: [],
  generatedAt: '2026-11-30T00:00:00Z'
};

const page = (body: string): string => `<!doctype html><html><head></head><body>\n${body}\n</body></html>`;
const blockCode: Record<string, string> = {
  'application-layout/basic/basic.html': page('<forge-app-layout><forge-icon slot="app-bar-logo" name="home"></forge-icon></forge-app-layout>'),
  'application-layout/mini-nav/mini-nav.html': page('<forge-app-layout></forge-app-layout>'),
  'application-layout/detail-page/detail-page.html': page(
    '<forge-app-layout><div slot="body-header"><forge-breadcrumb></forge-breadcrumb></div></forge-app-layout>'
  ),
  'dialogs/quick-view/quick-view.html': page('<forge-dialog></forge-dialog>'),
  'tables/row-actions/row-actions.html': page(
    '<forge-table id="orders"></forge-table>\n<script type="module" src="/blocks/v1/tables/row-actions/row-actions.js"></script>'
  ),
  'tables/row-actions/row-actions.source.js': "const button = document.createElement('forge-icon-button');\nbutton.setAttribute('aria-label', 'View details');",
  'cards/basic-card/basic-card.html': page(
    '<forge-card><forge-scaffold><forge-toolbar slot="header"><h2 slot="start" class="text-heading3">Title</h2></forge-toolbar></forge-scaffold></forge-card>'
  ),
  'tables/paginated/paginated.html': page('<forge-table></forge-table><forge-paginator></forge-paginator>'),
  'forms/login/login.html': page('<forge-text-field><input id="u" /></forge-text-field><forge-button variant="raised">Sign in</forge-button>'),
  'components/page-state/demo/demo.html': page('<forge-page-state></forge-page-state>'),
  'forms/huge/huge.html': page(`<forge-text-field>${'x'.repeat(MAX_PLAN_CODE_CHARS)}</forge-text-field>`)
};

const icons = [
  { name: 'home', data: '', keywords: [] },
  { name: 'search', data: '', keywords: ['find'] },
  { name: 'settings', data: '', keywords: ['gear', 'preferences'] }
];

const rules = {
  schemaVersion: 1,
  subpathOnlyComponents: ['forge-app-layout'],
  componentRules: {
    'forge-card': { do: ['Keep one topic per card.'], dont: ['Nest cards.'] },
    'forge-table': { do: ['Use a paginator for long tables.'], dont: [] },
    'forge-icon-button': { do: ['Give every icon button an aria-label.'], dont: [] },
    'forge-dialog': { do: ['Unused rule.'], dont: [] },
    'forge-list': { do: ['Sort list items in a logical order.'], dont: ['Skip two-line, three-line or wrap on multi-line items.'] }
  }
};

const respond = (body: unknown): Response =>
  ({
    ok: true,
    status: 200,
    json: () => Promise.resolve(body),
    text: () => Promise.resolve(typeof body === 'string' ? body : JSON.stringify(body))
  }) as Response;

const textOf = (result: Awaited<ReturnType<PlanForgeUITool['execute']>>): string => (result.content[0].type === 'text' ? result.content[0].text : '');

describe('PlanForgeUITool', () => {
  const tool = new PlanForgeUITool();

  beforeEach(() => {
    vi.restoreAllMocks();
    _resetBlocksManifestCacheForTests();
    _resetIconSearchServiceForTests();
    _resetGuidanceCacheForTests();
    vi.spyOn(global, 'fetch').mockImplementation(async input => {
      const url = String(input);
      if (url.endsWith('/blocks/v1/manifest.json')) {
        return respond(manifest);
      }
      const file = Object.keys(blockCode).find(path => url.endsWith(`/blocks/v1/${path}`));
      if (file) {
        return respond(blockCode[file]);
      }
      if (url.includes('tyler-icons-metadata')) {
        return respond(icons);
      }
      if (url.endsWith('/rules.json')) {
        return respond(rules);
      }
      if (url.endsWith('/manifest.json')) {
        return respond({
          schemaVersion: 1,
          components: [{ name: 'page-state', description: 'Shows a full-height message when there are no results or an error.' }]
        });
      }
      throw new Error(`Unexpected fetch ${url}`);
    });
  });

  it('should return the layout block plus the top block per feature, with code, for app scope', async () => {
    const text = textOf(await tool.execute({ scope: 'app', layout: 'navigation drawer', features: ['summary cards', 'data table'] }));

    expect(text).toContain('- Layout → Basic Application Layout (`application-layout/basic/basic`)');
    expect(text).toContain('`application-layout/mini-nav/mini-nav`');
    expect(text).toContain('- summary cards → Basic Card (`cards/basic-card/basic-card`)');
    expect(text).toContain('- data table → Paginated Table (`tables/paginated/paginated`)');
    expect(text).toContain('<forge-app-layout>');
    expect(text).toContain('<forge-paginator>');
    expect(text).not.toContain('<!doctype');
  });

  it('should include only the rules for components in the returned blocks', async () => {
    const text = textOf(await tool.execute({ scope: 'app', features: ['summary cards', 'data table'] }));

    expect(text).toContain('**forge-card**\n- Nest cards.\n- Keep one topic per card.');
    expect(text).toContain('- Use a paginator for long tables.');
    expect(text).not.toContain('Unused rule.');
  });

  it('should include the list rules when a feature describes list-like content, even if the matched block has no list', async () => {
    const text = textOf(await tool.execute({ scope: 'feature', features: ['list of incidents with title, badge and description'] }));

    expect(text).toContain('**forge-list**\n- Skip two-line, three-line or wrap on multi-line items.');
  });

  it('should not add the list rules for features that are not list-like', async () => {
    const text = textOf(await tool.execute({ scope: 'feature', features: ['data table'] }));

    expect(text).not.toContain('**forge-list**');
  });

  it('should list the subpath import and register icons used by the blocks and requested', async () => {
    const plain = textOf(await tool.execute({ scope: 'app', features: ['summary cards'], icons: ['search'] }));
    const react = textOf(await tool.execute({ scope: 'app', features: ['summary cards'], icons: ['search'], framework: 'react' }));

    expect(plain).toMatch(/forge@[^/]+\/app-layout\/index\.js/);
    expect(plain).toContain('Verified: `search`');
    expect(react).toContain("import '@tylertech/forge/app-layout';");
    expect(react).toContain('IconRegistry.define([tylIconHome, tylIconSearch]);');
    expect(react).toContain('validate_markup once with the whole page (framework: "react")');
  });

  it('should skip the layout block and search every category for feature scope', async () => {
    const text = textOf(await tool.execute({ scope: 'feature', features: ['login form'] }));

    expect(text).toContain('- login form → Login Form (`forms/login/login`)');
    expect(text).not.toContain('Layout →');
    expect(text).not.toContain('app-layout');
  });

  it('should say when a feature has no matching block and suggest a query', async () => {
    const text = textOf(await tool.execute({ scope: 'feature', features: ['quantum flux capacitor'] }));

    expect(text).toContain('- quantum flux capacitor → no block matches.');
    expect(text).toContain('get_forge_blocks(query: "flux capacitor")');
  });

  it('should include requested block ids and report unknown ones with suggestions', async () => {
    const text = textOf(await tool.execute({ scope: 'feature', features: ['login form'], block_ids: ['tables/paginated/paginated', 'forms/logn/logn'] }));

    expect(text).toContain('- Requested block → Paginated Table (`tables/paginated/paginated`)');
    expect(text).toContain('`forms/logn/logn` is not a block id. Did you mean `forms/login/login`');
  });

  it('should suggest alternatives for icon keywords that are not icon names', async () => {
    const text = textOf(await tool.execute({ scope: 'feature', features: ['login form'], icons: ['gear', 'search'] }));

    expect(text).toContain('Not an icon: `gear`; use `settings`');
  });

  it('should leave out block code past the size cap and point to get_forge_blocks', async () => {
    const text = textOf(await tool.execute({ scope: 'feature', features: ['login form', 'registration form'] }));

    expect(text).toContain('Sign in');
    expect(text).toContain('Code left out to keep this response small: get_forge_blocks(blockId: "forms/huge/huge")');
    expect(text.length).toBeLessThan(MAX_PLAN_CODE_CHARS);
  });

  it('should list a block once when several features match only that block', async () => {
    const text = textOf(await tool.execute({ scope: 'feature', features: ['login form', 'login password'] }));

    expect(text).toContain('- login form; login password → Login Form (`forms/login/login`)');
    expect(text.match(/Sign in/g)).toHaveLength(1);
  });

  it('should search component demos by their docs description', async () => {
    const text = textOf(await tool.execute({ scope: 'feature', features: ['no results message'] }));

    expect(text).toContain('→ Page State — Demo (`components/page-state/demo/demo`)');
  });

  it('should inline the script of a block configured in JS and include rules for the elements it creates', async () => {
    const text = textOf(await tool.execute({ scope: 'feature', features: ['row actions'] }));

    expect(text).toContain('<forge-table id="orders"></forge-table>');
    expect(text).not.toContain('row-actions.js"></script>');
    expect(text).toContain("```js\nconst button = document.createElement('forge-icon-button');");
    expect(text).toContain('**forge-icon-button**\n- Give every icon button an aria-label.');
  });

  it('should rank a page pattern first when a feature-scope phrase asks for a page, and say to drop its shell', async () => {
    const text = textOf(await tool.execute({ scope: 'feature', features: ['quick detail page'] }));

    expect(text).toContain('- quick detail page → Detail Page (`application-layout/detail-page/detail-page`)');
    expect(text).toContain('drop the `forge-app-layout` shell');
  });

  it('should not lift page patterns for a feature-scope phrase that does not ask for a page', async () => {
    const text = textOf(await tool.execute({ scope: 'feature', features: ['quick detail'] }));

    expect(text).toContain('- quick detail → Quick View Dialog (`dialogs/quick-view/quick-view`)');
    expect(text).not.toContain('drop the `forge-app-layout` shell');
  });

  it('should show the call shape when scope or features are missing', async () => {
    await expect(tool.execute({ query: 'login page' } as never)).rejects.toThrow('plan_forge_ui(scope: "app" | "feature", features: [');
  });

  it('should reject an unknown scope and an empty feature list', async () => {
    await expect(tool.execute({ scope: 'page' as never, features: ['x'] })).rejects.toThrow('Unsupported scope');
    await expect(tool.execute({ scope: 'app', features: [] })).rejects.toThrow('1–6 features');
  });
});
