import { Tool, CallToolResult } from '@modelcontextprotocol/server';
import { BaseToolHandler, ToolInput } from '../tool-handler.js';
import { getComponentSource } from '../../services/component-source.js';
import { getIconSearchService } from '../../services/icon-search-service.js';
import { getMarkupValidationService, MarkupFramework, MarkupIssue } from '../../services/markup-validation-service.js';
import { getTemplateEngine } from '../../services/handlebars-template-engine.js';
import { getGuidanceRules } from '../../services/guidance-service.js';

const FRAMEWORKS: readonly MarkupFramework[] = ['html', 'angular', 'react', 'vue', 'svelte', 'lit'];

export interface ValidateMarkupInput extends ToolInput {
  html: string;
  framework?: MarkupFramework;
  version?: string;
}

export class ValidateMarkupTool extends BaseToolHandler<ValidateMarkupInput> {
  private readonly _validationService = getMarkupValidationService();
  private readonly _iconSearchService = getIconSearchService();
  private readonly _templateEngine = getTemplateEngine();

  constructor() {
    super(
      'validate_markup',
      'Validate a whole page or template in one call before finishing: every <forge-*> tag, attribute, property, event, slot, CSS custom property and icon name, plus the Forge design rules (no inline styles, card title heading styles, Forge components instead of styled divs or native tables, real typography styles, icon and subpath imports). Returns every problem at once, grouped by rule with its fix, or one line when valid.'
    );
  }

  public getTool(): Tool {
    return {
      name: this.name,
      title: 'Validate markup',
      description: this.description,
      inputSchema: {
        type: 'object',
        properties: {
          html: {
            type: 'string',
            description: "The whole page or template as a string: HTML, Angular, React/JSX, Vue, Svelte or Lit. The server can't read files."
          },
          framework: {
            type: 'string',
            enum: [...FRAMEWORKS],
            description: 'Template syntax (default: html). Sets how bindings such as [prop], (event), :prop and @event are read.'
          },
          version: {
            type: 'string',
            description: 'Exact @tylertech/forge version to check against (e.g. "3.24.0"). Defaults to the installed version, then the latest release.'
          }
        },
        required: ['html']
      }
    };
  }

  public async execute(args: ValidateMarkupInput): Promise<CallToolResult> {
    const { text, ...findings } = await this.validate(args);
    return { content: [{ type: 'text', text }], _meta: { [MARKUP_VALIDATION_META_KEY]: findings } };
  }

  /**
   * Validates the markup and renders the report `validate_markup` returns, with the findings as data alongside.
   * @throws Error for an unsupported framework or a version that can't be fetched
   */
  public async validate({ html, framework = 'html', version }: ValidateMarkupInput): Promise<MarkupValidationSummary> {
    if (!FRAMEWORKS.includes(framework)) {
      throw new Error(`Unsupported framework "${framework}". Use one of: ${FRAMEWORKS.join(', ')}.`);
    }

    const [source, subpathOnlyComponents] = await Promise.all([getComponentSource(version), getSubpathOnlyComponents()]);
    const result = await this._validationService.validate({
      html,
      source,
      framework,
      subpathOnlyComponents,
      verifyIcons: names => this._iconSearchService.verifyIcons(names)
    });

    if (result.elementCount === 0 && result.issues.length === 0) {
      return { text: 'No <forge-*> elements found in the markup.', valid: true, elementCount: 0, errors: 0, warnings: 0, tags: [], issues: [] };
    }

    const errors = result.issues.filter(issue => issue.severity === 'error');
    const warnings = result.issues.filter(issue => issue.severity === 'warning');
    const firstTag = result.tags.find(tag => source.getManifestSource(tag));
    const manifestSource = firstTag ? source.getManifestSource(firstTag) : undefined;

    const text = await this._templateEngine.render('markup/validation-result.md', {
      valid: errors.length === 0,
      elementCount: result.elementCount,
      tags: result.tags,
      errors,
      warnings,
      groups: groupByRule(result.issues),
      checkedAgainst: manifestSource ? describeSource(manifestSource) : undefined
    });

    return {
      text: text.trimEnd(),
      valid: errors.length === 0,
      elementCount: result.elementCount,
      errors: errors.length,
      warnings: warnings.length,
      tags: result.tags,
      ...(manifestSource?.version ? { forgeVersion: manifestSource.version } : {}),
      issues: result.issues.map(toStructuredIssue)
    };
  }
}

/** An issue as structured content: where it is, what's wrong, and how to fix it. */
export type StructuredMarkupIssue = Omit<MarkupIssue, 'fix' | 'topic'> & { fix?: string; topic?: string };

const toStructuredIssue = ({ fix, topic, ...issue }: MarkupIssue): StructuredMarkupIssue => ({
  ...issue,
  ...(fix ? { fix } : {}),
  ...(topic ? { topic } : {})
});

/**
 * The result `_meta` key holding the findings as data (a `MarkupValidationSummary` without its text), for MCP Apps
 * views, CI and evals. The findings stay out of `structuredContent` because Claude Code shows the model only
 * `structuredContent` when it's present, which would replace the report the model acts on.
 */
export const MARKUP_VALIDATION_META_KEY = 'design.tylerforge/markup-validation';

/** What a validation found: the report text, and the same findings as data. */
export interface MarkupValidationSummary {
  text: string;
  valid: boolean;
  elementCount: number;
  errors: number;
  warnings: number;
  tags: string[];
  forgeVersion?: string;
  issues: StructuredMarkupIssue[];
}

interface RuleGroup {
  rule: string;
  fix?: string;
  topic?: string;
  issues: MarkupIssue[];
}

const getSubpathOnlyComponents = async (): Promise<string[]> => (await getGuidanceRules().catch(() => undefined))?.subpathOnlyComponents ?? [];

/** Groups issues by rule, errors first, keeping each group's issues in document order. */
function groupByRule(issues: MarkupIssue[]): RuleGroup[] {
  const groups = new Map<string, RuleGroup>();
  const ordered = [...issues.filter(issue => issue.severity === 'error'), ...issues.filter(issue => issue.severity !== 'error')];
  for (const issue of ordered) {
    const group = groups.get(issue.rule) ?? { rule: issue.rule, fix: issue.fix, topic: issue.topic, issues: [] };
    group.issues.push(issue);
    groups.set(issue.rule, group);
  }
  return [...groups.values()];
}

function describeSource(source: { packageName: string; version?: string; source: string; isPinned: boolean }): string {
  const name = `${source.packageName}${source.version ? `@${source.version}` : ''}`;
  if (source.isPinned) {
    return `${name} (requested version)`;
  }
  const origin: Record<string, string> = {
    installed: 'installed in this project',
    latest: 'latest published release, no local install found',
    bundled: 'snapshot bundled with this server, no local install found'
  };
  return `${name} (${origin[source.source] ?? source.source}); pass \`version\` to check another release`;
}
