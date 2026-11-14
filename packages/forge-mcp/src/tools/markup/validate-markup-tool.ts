import { Tool, CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { BaseToolHandler, ToolInput } from '../tool-handler.js';
import { getComponentSource } from '../../services/component-source.js';
import { getIconSearchService } from '../../services/icon-search-service.js';
import { getMarkupValidationService, MarkupFramework } from '../../services/markup-validation-service.js';
import { getTemplateEngine } from '../../services/handlebars-template-engine.js';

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
      'Validate every <forge-*> element in a markup fragment in one call: tag names, attributes and properties, events, slots, component CSS custom properties, and <forge-icon name> values. Returns one line per problem with line:column and suggested fixes, or one line when everything is valid. Prefer this over calling validate_component_api once per component. Standard HTML, ARIA and data-* attributes are not checked.'
    );
  }

  public getTool(): Tool {
    return {
      name: this.name,
      description: this.description,
      inputSchema: {
        type: 'object',
        properties: {
          html: {
            type: 'string',
            description: 'The markup to validate: an HTML, Angular, React/JSX, Vue, Svelte or Lit template fragment containing <forge-*> elements.'
          },
          framework: {
            type: 'string',
            enum: [...FRAMEWORKS],
            description: 'Template syntax of the markup (default: html). Controls how bindings such as [prop], (event), :prop and @event are read.'
          },
          version: {
            type: 'string',
            description:
              'Exact @tylertech/forge version to validate against (e.g. "3.24.0"). Defaults to the version installed in the project, then the latest release.'
          }
        },
        required: ['html']
      }
    };
  }

  public async execute(args: ValidateMarkupInput): Promise<CallToolResult> {
    this._validateRequired(args, ['html']);
    const { html, framework = 'html', version } = args;

    if (!FRAMEWORKS.includes(framework)) {
      throw new Error(`Unsupported framework "${framework}". Use one of: ${FRAMEWORKS.join(', ')}.`);
    }

    const source = await getComponentSource(version);
    const result = await this._validationService.validate({
      html,
      source,
      framework,
      verifyIcons: names => this._iconSearchService.verifyIcons(names)
    });

    if (result.elementCount === 0) {
      return this._createTextResponse('No <forge-*> elements found in the markup.');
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
      issues: result.issues,
      checkedAgainst: manifestSource ? describeSource(manifestSource) : undefined
    });

    return this._createTextResponse(text.trimEnd());
  }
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
