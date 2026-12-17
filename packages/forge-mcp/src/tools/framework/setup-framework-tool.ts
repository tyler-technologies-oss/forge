import { Tool } from '@modelcontextprotocol/server';
import { BaseToolHandler, ToolInput } from '../tool-handler.js';
import { getResourceManager } from '../../resources/index.js';

export interface FrameworkSetupInput extends ToolInput {
  framework: 'angular' | 'react' | 'vue' | 'svelte' | 'lit';
}

const FRAMEWORKS: readonly FrameworkSetupInput['framework'][] = ['angular', 'react', 'vue', 'svelte', 'lit'];

export class FrameworkSetupTool extends BaseToolHandler<FrameworkSetupInput> {
  constructor() {
    super(
      'setup_framework',
      'Get complete framework-specific setup instructions for Tyler Forge components including installation, configuration, and best practices.'
    );
  }

  public getTool(): Tool {
    return {
      name: this.name,
      title: 'Set up a framework',
      description: this.description,
      inputSchema: {
        type: 'object',
        properties: {
          framework: {
            type: 'string',
            enum: [...FRAMEWORKS],
            description: 'Target framework for Tyler Forge setup and integration'
          }
        },
        required: ['framework']
      }
    };
  }

  public async execute(args: FrameworkSetupInput): Promise<import('@modelcontextprotocol/server').CallToolResult> {
    const { framework } = args;

    if (!FRAMEWORKS.includes(framework)) {
      throw new Error(`Framework guide not found for ${framework}. Supported frameworks: ${FRAMEWORKS.join(', ')}`);
    }

    try {
      // The same guide as the forge://framework/<name> resource, from the docs site where it has one.
      const content = await getResourceManager().readResource(`forge://framework/${framework}`);
      return this._createTextResponse(content);
    } catch (error) {
      throw new Error(`Failed to load ${framework} framework guide: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
