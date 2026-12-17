import { readTemplateResource } from './base/base-template-resource.js';
import { getGuidancePage, getGuidanceUrl } from '../services/guidance-service.js';
import { getTemplateEngine } from '../services/handlebars-template-engine.js';

/**
 * A Forge resource with fixed content: a docs page served live from the docs site (`docsPath`, the
 * same pages `get_forge_guidance` reads), or a markdown template bundled with the server
 * (`templatePath`) for content the docs don't have, such as the design token tables and the Lit guide.
 * Components are listed and read separately by ResourceManager.
 */
export type StaticResourceDefinition = {
  uri: string;
  name: string;
  description: string;
} & ({ docsPath: string; templatePath?: never } | { templatePath: string; docsPath?: never });

const framework = (name: string, label: string, source: { docsPath: string } | { templatePath: string }): StaticResourceDefinition => ({
  uri: `forge://framework/${name}`,
  name: `Tyler Forge ${label} Integration`,
  description: `Installing and using Tyler Forge in ${label} applications`,
  ...source
});

const designTokens = (category: string, label: string): StaticResourceDefinition => ({
  uri: `forge://design-tokens/${category}`,
  name: `Tyler Forge ${label} Design Tokens`,
  description: `Tyler Forge ${label.toLowerCase()} tokens and their values`,
  templatePath: `design-tokens/${category}.md`
});

export const STATIC_RESOURCES: StaticResourceDefinition[] = [
  {
    uri: 'forge://installation',
    name: 'Tyler Forge Installation',
    description: 'Installing Tyler Forge from npm or the CDN',
    docsPath: 'development/installation.md'
  },
  {
    uri: 'forge://usage',
    name: 'Tyler Forge Usage Guide',
    description: 'Using Tyler Forge web components: properties, events, slots and styling',
    docsPath: 'development/usage.md'
  },
  framework('angular', 'Angular', { docsPath: 'development/frameworks/angular.md' }),
  framework('react', 'React', { docsPath: 'development/frameworks/react.md' }),
  framework('vue', 'Vue', { docsPath: 'development/frameworks/vue.md' }),
  framework('svelte', 'Svelte', { docsPath: 'development/frameworks/svelte.md' }),
  framework('blazor', 'Blazor', { docsPath: 'development/frameworks/blazor.md' }),
  // The docs have no Lit page, so this guide stays bundled.
  framework('lit', 'Lit', { templatePath: 'frameworks/framework-lit.md' }),
  {
    uri: 'forge://icons',
    name: 'Tyler Forge Icons',
    description: 'Registering and using Tyler icons with forge-icon',
    docsPath: 'components/icon.md'
  },
  {
    uri: 'forge://design-tokens',
    name: 'Tyler Forge Design Tokens',
    description: 'Every Tyler Forge design token: color, spacing, typography, animation, border, elevation, layering and shape',
    templatePath: 'design-tokens/design-tokens.md'
  },
  designTokens('color', 'Color'),
  designTokens('spacing', 'Spacing'),
  designTokens('animation', 'Animation'),
  designTokens('border', 'Border'),
  designTokens('elevation', 'Elevation'),
  designTokens('layering', 'Layering'),
  designTokens('shape', 'Shape'),
  designTokens('typography', 'Typography')
];

export function findStaticResource(uri: string): StaticResourceDefinition | undefined {
  return STATIC_RESOURCES.find(resource => resource.uri === uri);
}

/** A static resource's markdown: the live docs page with its source link, or the bundled template. */
export async function readStaticResource(uri: string): Promise<string> {
  const definition = findStaticResource(uri);
  if (!definition) {
    throw new Error(`Unknown static resource URI: ${uri}`);
  }
  if (definition.docsPath === undefined) {
    return readTemplateResource(definition.templatePath);
  }
  const content = await getGuidancePage(definition.docsPath);
  return getTemplateEngine().render('guidance/guidance-page.md', {
    content: content.trim(),
    url: getGuidanceUrl(`references/${definition.docsPath}`)
  });
}
