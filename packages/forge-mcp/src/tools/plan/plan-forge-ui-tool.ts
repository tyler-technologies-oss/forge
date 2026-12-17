import { CallToolResult, Tool } from '@modelcontextprotocol/sdk/types.js';
import { BaseToolHandler, ToolInput } from '../tool-handler.js';
import { BlockInfo, filterBlocksByCategory, getBlockCode, getBlocksManifest, searchBlocks } from '../../services/blocks-manifest-service.js';
import { ComponentRules, getGuidanceManifest, getGuidanceRules, GuidanceRules } from '../../services/guidance-service.js';
import { convertToEsmImportName, getIconSearchService } from '../../services/icon-search-service.js';
import { getComponentSource } from '../../services/component-source.js';
import { parseMarkup } from '../../services/markup-parser.js';
import { getTemplateEngine } from '../../services/handlebars-template-engine.js';

export type PlanScope = 'app' | 'feature';

const SCOPES: readonly PlanScope[] = ['app', 'feature'];
const FRAMEWORKS = ['plain', 'angular', 'react', 'vue', 'svelte', 'lit'] as const;
type PlanFramework = (typeof FRAMEWORKS)[number];

export interface PlanForgeUIInput extends ToolInput {
  scope: PlanScope;
  features: string[];
  layout?: string;
  icons?: string[];
  block_ids?: string[];
  framework?: PlanFramework;
}

const MAX_FEATURES = 6;
const ALTERNATIVES_PER_BLOCK = 2;
const MAX_INVALID_ID_SUGGESTIONS = 3;
const MAX_ICON_ALTERNATIVES = 3;
/** Rules shown per component, don'ts first: they're the mistakes blocks alone don't prevent. */
const MAX_RULES_PER_COMPONENT = 6;
/** Total characters of block code in one response; blocks past it are listed with a fetch pointer instead. */
export const MAX_PLAN_CODE_CHARS = 24_000;
const LAYOUT_CATEGORY = 'application-layout';
const COMPONENT_DEMO_PREFIX = 'components/';
const DEFAULT_LAYOUT_QUERY = 'application layout app bar navigation drawer';
const FRAMEWORK_TOPICS: Partial<Record<PlanFramework, string>> = {
  angular: 'development/frameworks/angular',
  react: 'development/frameworks/react',
  vue: 'development/frameworks/vue',
  svelte: 'development/frameworks/svelte'
};
const CALL_SHAPE =
  'plan_forge_ui(scope: "app" | "feature", features: ["one short phrase per part of the UI"], layout?: "shell you want (app scope)", icons?: ["names or keywords"])';
const ICON_ELEMENT_NAME = /<forge-icon\b[^>]*\sname=["']([a-z0-9_]+)["']/g;
const SCRIPT_ELEMENT_TAG = /createElement\(\s*["'](forge-[a-z0-9-]+)["']/g;
/** Tags an application-layout block whose body is a whole page (a detail page, a table with filters), not just the shell. */
const PAGE_PATTERN_TAG = 'page-pattern';
const PAGE_FEATURE = /\b(page|view|screen)s?\b/i;
/** Lifts a page pattern over component blocks that match a page phrase ("detail view") on more words. */
const PAGE_PATTERN_BONUS = 60;

/** Feature phrases that imply a component whose rules matter even when the matched block doesn't use it. */
const FEATURE_COMPONENT_HINTS: ReadonlyArray<readonly [RegExp, string]> = [
  [/\b(?:lists?|feeds?|incidents?|alerts?|notifications?|activity|inbox)\b/i, 'forge-list']
];

interface PlannedBlock {
  role: string;
  block: BlockInfo;
  alternatives: string[];
  pagePattern?: boolean;
  code?: string;
  script?: string;
}

interface UnmatchedFeature {
  feature: string;
  query: string;
}

interface InvalidBlockId {
  id: string;
  suggestions: string[];
}

export class PlanForgeUITool extends BaseToolHandler<PlanForgeUIInput> {
  private readonly _iconSearchService = getIconSearchService();
  private readonly _templateEngine = getTemplateEngine();

  constructor() {
    super(
      'plan_forge_ui',
      "Call this first when building a Forge page or feature: state the scope, the features (one short phrase each) and the icons you need, and it returns the matching blocks with their code, the do/don't rules for every component in them, verified icon names and the imports. Adapt those blocks into your markup, then call validate_markup once with the whole page."
    );
  }

  public getTool(): Tool {
    return {
      name: this.name,
      title: 'Plan Forge UI',
      description: this.description,
      inputSchema: {
        type: 'object',
        properties: {
          scope: {
            type: 'string',
            enum: [...SCOPES],
            description:
              '"app" for a full page in an application shell (header, navigation, content); "feature" for one piece of UI such as a form, dialog or card.'
          },
          features: {
            type: 'array',
            items: { type: 'string' },
            minItems: 1,
            maxItems: MAX_FEATURES,
            description: `1–${MAX_FEATURES} short phrases, one per part of the UI (e.g. ["summary cards", "recent applications table"]). Each one is a block search.`
          },
          layout: {
            type: 'string',
            description:
              'App scope only: the shell you want, e.g. "sidenav with app bar", "tabs under the app bar" or "detail page" (one record opened from a list or table).'
          },
          icons: {
            type: 'array',
            items: { type: 'string' },
            description: 'Icon names or keywords you plan to use (e.g. ["search", "settings"]). Names are verified; alternatives are suggested for the rest.'
          },
          block_ids: {
            type: 'array',
            items: { type: 'string' },
            description: 'Block ids you already chose (e.g. "forms/login/login"); their code is included without a search.'
          },
          framework: {
            type: 'string',
            enum: [...FRAMEWORKS],
            description: 'Target framework (default: plain HTML). Sets how the imports are shown.'
          }
        },
        required: ['scope', 'features']
      }
    };
  }

  public async execute(args: PlanForgeUIInput): Promise<CallToolResult> {
    if (!args.scope || !Array.isArray(args.features)) {
      throw new Error(`plan_forge_ui needs scope and features. Call ${CALL_SHAPE}.`);
    }
    const { scope, layout, icons = [], block_ids: blockIds = [], framework = 'plain' } = args;
    const features = (args.features ?? []).map(feature => feature.trim()).filter(Boolean);

    if (!SCOPES.includes(scope)) {
      throw new Error(`Unsupported scope "${scope}". Use "app" or "feature".`);
    }
    if (!FRAMEWORKS.includes(framework)) {
      throw new Error(`Unsupported framework "${framework}". Use one of: ${FRAMEWORKS.join(', ')}.`);
    }
    if (features.length === 0 || features.length > MAX_FEATURES) {
      throw new Error(`Pass 1–${MAX_FEATURES} features, one short phrase each.`);
    }

    const [{ blocks }, rules, componentDescriptions] = await Promise.all([
      getBlocksManifest(),
      getGuidanceRules().catch((): GuidanceRules | undefined => undefined),
      getComponentDescriptions()
    ]);
    const { planned, unmatched, invalidIds } = this._selectBlocks(withComponentDescriptions(blocks, componentDescriptions), {
      scope,
      layout,
      features,
      blockIds
    });
    await this._attachCode(planned);

    const tags = [...new Set([...this._collectTags(planned), ...this._hintedTags(features)])].sort();
    const subpathOnly = new Set(rules?.subpathOnlyComponents ?? []);
    const iconPlan = await this._planIcons(icons, planned);
    const version = (await getComponentSource().catch(() => undefined))?.getManifestSource('forge-button')?.version;

    const text = await this._templateEngine.render('plan/forge-ui-plan.md', {
      scope,
      planned: planned.map(entry => ({ ...entry, id: entry.block.id, name: entry.block.name })),
      unmatched,
      invalidIds,
      componentRules: tags.map(tag => ({ tag, rules: pickRules(rules?.componentRules?.[tag]) })).filter(entry => entry.rules.length > 0),
      subpathImports: tags.filter(tag => subpathOnly.has(tag)).map(tag => tag.replace(/^forge-/, '')),
      isPlain: framework === 'plain',
      frameworkTopic: FRAMEWORK_TOPICS[framework],
      validateFramework: framework === 'plain' ? undefined : framework,
      version: version ?? '<version>',
      ...iconPlan
    });
    return this._createTextResponse(text.trim());
  }

  private _selectBlocks(
    blocks: BlockInfo[],
    request: { scope: PlanScope; layout?: string; features: string[]; blockIds: string[] }
  ): { planned: PlannedBlock[]; unmatched: UnmatchedFeature[]; invalidIds: InvalidBlockId[] } {
    const planned: PlannedBlock[] = [];
    const unmatched: UnmatchedFeature[] = [];
    const invalidIds: InvalidBlockId[] = [];
    const chosen = new Set<string>();
    const choose = (role: string, ranked: BlockInfo[]): boolean => {
      const fresh = ranked.filter(block => !chosen.has(block.id));
      if (!fresh.length && ranked.length) {
        const existing = planned.find(entry => entry.block.id === ranked[0].id);
        if (existing) {
          existing.role = `${existing.role}; ${role}`;
        }
        return true;
      }
      const [top, ...rest] = fresh;
      if (!top) {
        return false;
      }
      chosen.add(top.id);
      planned.push({ role, block: top, alternatives: rest.slice(0, ALTERNATIVES_PER_BLOCK).map(block => block.id) });
      return true;
    };

    for (const id of request.blockIds) {
      const block = blocks.find(candidate => candidate.id === id || candidate.file === id || candidate.file === `${id}.html`);
      if (block) {
        choose('Requested block', [block]);
      } else {
        const suggestions = searchBlocks(blocks, id.replace(/[/_-]+/g, ' '))
          .slice(0, MAX_INVALID_ID_SUGGESTIONS)
          .map(({ block: match }) => match.id);
        invalidIds.push({ id, suggestions });
      }
    }

    const layoutBlocks = filterBlocksByCategory(blocks, LAYOUT_CATEGORY);
    if (request.scope === 'app') {
      const ranked = searchBlocks(layoutBlocks, request.layout || DEFAULT_LAYOUT_QUERY).map(({ block }) => block);
      choose('Layout', ranked.length ? ranked : layoutBlocks);
    }

    const featurePool = request.scope === 'app' ? blocks.filter(block => !layoutBlocks.includes(block)) : blocks;
    const pagePatterns = request.scope === 'feature' ? layoutBlocks.filter(block => block.tags.includes(PAGE_PATTERN_TAG)) : [];
    for (const feature of request.features) {
      const scored = searchBlocks(featurePool, feature);
      if (PAGE_FEATURE.test(feature)) {
        scored.push(...searchBlocks(pagePatterns, feature).map(({ block, score }) => ({ block, score: score + PAGE_PATTERN_BONUS })));
      }
      const ranked = [...new Set(scored.sort((a, b) => b.score - a.score).map(({ block }) => block))];
      if (!choose(feature, ranked)) {
        unmatched.push({ feature, query: feature.split(/\s+/).slice(-2).join(' ') });
      }
    }
    planned.filter(entry => pagePatterns.includes(entry.block)).forEach(entry => (entry.pagePattern = true));

    return { planned, unmatched, invalidIds };
  }

  /** Fetches each block's markup and script in order until the size cap; later blocks keep only their id. */
  private async _attachCode(planned: PlannedBlock[]): Promise<void> {
    const codes = await Promise.all(planned.map(entry => getBlockCode(entry.block).catch(() => undefined)));
    let budget = MAX_PLAN_CODE_CHARS;
    planned.forEach((entry, index) => {
      const code = codes[index];
      const size = (code?.markup.length ?? 0) + (code?.script?.length ?? 0);
      if (code && size <= budget) {
        entry.code = code.markup;
        entry.script = code.script;
        budget -= size;
      }
    });
  }

  private _collectTags(planned: PlannedBlock[]): string[] {
    const tags = new Set<string>();
    for (const entry of planned) {
      const fromCode = entry.code
        ? [...parseMarkup(entry.code).map(element => element.tag), ...[...(entry.script ?? '').matchAll(SCRIPT_ELEMENT_TAG)].map(match => match[1])]
        : (entry.block.componentsUsed ?? []);
      fromCode.filter(tag => tag.startsWith('forge-')).forEach(tag => tags.add(tag));
    }
    return [...tags].sort();
  }

  private _hintedTags(features: string[]): string[] {
    return FEATURE_COMPONENT_HINTS.filter(([pattern]) => features.some(feature => pattern.test(feature))).map(([, tag]) => tag);
  }

  private async _planIcons(
    requested: string[],
    planned: PlannedBlock[]
  ): Promise<{ iconsFound: string[]; iconsMissing: Array<{ name: string; alternatives: string[] }>; iconImports: string[] }> {
    const fromBlocks = planned.flatMap(entry => [...(entry.code ?? '').matchAll(ICON_ELEMENT_NAME)].map(match => match[1]));
    const names = [...new Set(requested.map(name => name.trim()).filter(Boolean))];

    try {
      const verification = await this._iconSearchService.verifyIcons([...new Set([...names, ...fromBlocks])]);
      const found = new Set(verification.found);
      const iconsMissing = await Promise.all(
        verification.missing
          .filter(({ name }) => names.includes(name))
          .map(async ({ name, suggestions }) => {
            const searched = (await this._iconSearchService.searchIcons(name, MAX_ICON_ALTERNATIVES)).map(result => result.name);
            return { name, alternatives: [...new Set([...suggestions, ...searched])].slice(0, MAX_ICON_ALTERNATIVES) };
          })
      );
      return {
        iconsFound: names.filter(name => found.has(name)),
        iconsMissing,
        iconImports: [...found].sort().map(convertToEsmImportName)
      };
    } catch {
      return { iconsFound: [], iconsMissing: [], iconImports: [] };
    }
  }
}

const pickRules = (rules?: ComponentRules): string[] => (rules ? [...rules.dont, ...rules.do].slice(0, MAX_RULES_PER_COMPONENT) : []);

/** Component descriptions from the docs, keyed by docs page name (`page-state`). */
async function getComponentDescriptions(): Promise<Map<string, string>> {
  const manifest = await getGuidanceManifest().catch(() => undefined);
  return new Map((manifest?.components ?? []).map(page => [page.name, page.description]));
}

/**
 * Component demo blocks have boilerplate descriptions ("Demo usage example for the forge-page-state component"), so
 * search them by their component's docs description too. The returned copies are for searching; ids and files are unchanged.
 */
function withComponentDescriptions(blocks: BlockInfo[], descriptions: Map<string, string>): BlockInfo[] {
  return blocks.map(block => {
    const componentDescription = block.id.startsWith(COMPONENT_DEMO_PREFIX) ? descriptions.get(block.id.split('/')[1]) : undefined;
    return componentDescription ? { ...block, description: `${block.description} ${componentDescription}` } : block;
  });
}
