import { McpServer, ResourceNotFoundError, ResourceTemplate } from '@modelcontextprotocol/server';
import { getResourceManager } from '../resources/index.js';
import { ForgeResource } from '../types/index.js';

/** A family of `forge://` resources served through one URI template, with completion for its variable. */
interface ForgeResourceTemplate {
  name: string;
  uriTemplate: string;
  variable: string;
  prefix: string;
  description: string;
}

export const FORGE_RESOURCE_TEMPLATES: readonly ForgeResourceTemplate[] = [
  {
    name: 'forge-component',
    uriTemplate: 'forge://component/{tag}',
    variable: 'tag',
    prefix: 'forge://component/',
    description: "One Forge component's documentation, by tag name, e.g. forge://component/forge-button."
  },
  {
    name: 'forge-framework',
    uriTemplate: 'forge://framework/{name}',
    variable: 'name',
    prefix: 'forge://framework/',
    description: 'Installing and using Forge in one framework, e.g. forge://framework/angular.'
  },
  {
    name: 'forge-design-tokens',
    uriTemplate: 'forge://design-tokens/{category}',
    variable: 'category',
    prefix: 'forge://design-tokens/',
    description: 'One category of Forge design tokens, e.g. forge://design-tokens/spacing.'
  }
];

const templateFor = (uri: string): ForgeResourceTemplate | undefined => FORGE_RESOURCE_TEMPLATES.find(({ prefix }) => uri.startsWith(prefix));

export class ResourcesHandler {
  private _resourceManager = getResourceManager();

  public async initialize(): Promise<void> {
    await this._resourceManager.initialize();
  }

  /**
   * Registers the `forge://` resources on McpServer, whose resource handlers the skills extension shares:
   * one template per family (components, framework guides, design token categories) and the rest as
   * fixed resources. An unknown URI is InvalidParams (-32602), as the 2026-07-28 spec requires.
   */
  public async registerHandlers(mcp: McpServer): Promise<void> {
    const resources = await this._listResources();

    for (const template of FORGE_RESOURCE_TEMPLATES) {
      const members = (): ForgeResource[] => resources.filter(({ uri }) => uri.startsWith(template.prefix));
      const resourceTemplate = new ResourceTemplate(template.uriTemplate, {
        list: () => ({ resources: members() }),
        complete: {
          [template.variable]: (value: string) =>
            members()
              .map(({ uri }) => uri.slice(template.prefix.length))
              .filter(name => name.startsWith(value))
        }
      });
      mcp.registerResource(template.name, resourceTemplate, { description: template.description, mimeType: 'text/markdown' }, ({ href }) => this._read(href));
    }

    for (const { uri, name, description } of resources.filter(resource => !templateFor(resource.uri))) {
      mcp.registerResource(name, uri, { description, mimeType: 'text/markdown' }, () => this._read(uri));
    }
  }

  private async _listResources(): Promise<ForgeResource[]> {
    try {
      return await this._resourceManager.listResources();
    } catch (error) {
      throw new Error(`Failed to list resources: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async _read(uri: string): Promise<{ contents: { uri: string; mimeType: string; text: string }[] }> {
    if (!(await this._resourceManager.isValidResourceUri(uri))) {
      throw new ResourceNotFoundError(uri);
    }
    try {
      return { contents: [{ uri, mimeType: 'text/markdown', text: await this._resourceManager.readResource(uri) }] };
    } catch (error) {
      throw new Error(`Failed to read resource: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
