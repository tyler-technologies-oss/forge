import { GetPromptResult, Prompt, PromptArgument, ProtocolError, ProtocolErrorCode, Server } from '@modelcontextprotocol/server';
import { SKILLS_EXTENSION_ID } from '@modelcontextprotocol/server/ext/skills';
import { getTemplateEngine } from '../services/handlebars-template-engine.js';
import { getGuidanceRulesMd } from '../services/guidance-service.js';
import { ForgeSkill, getForgeSkills } from '../services/skills-service.js';

type PromptArgs = Record<string, string> | undefined;

interface PromptDefinition extends Prompt {
  render: (args: PromptArgs) => Promise<string>;
}

const FRONTMATTER_PATTERN = /^---\n[\s\S]*?\n---\n+/;

const taskArgument = (description: string, required: boolean): PromptArgument => ({ name: 'task', description, required });

/**
 * Serves `mode`, plus one prompt per Forge skill for clients that can't load MCP skills (such
 * as Cursor), so they still get the workflow as a slash command. Clients that declare the skills
 * extension load the skills directly, so they aren't shown the duplicates.
 */
export class PromptsHandler {
  private _templateEngine = getTemplateEngine();

  private readonly _forgeMode: PromptDefinition = {
    // Clients already prefix the server name, as in `/mcp__forge__mode`.
    name: 'mode',
    title: 'Forge mode',
    description: 'Activates forge mode with guardrails and rules to guide Tyler Forge tasks successfully',
    arguments: [taskArgument('The specific task or request the user wants to accomplish with Tyler Forge', true)],
    render: async args => {
      const rules = await getGuidanceRulesMd().catch(() => undefined);
      return this._templateEngine.render('prompts/forge-mode.md', { ...args, rules: rules?.trim() });
    }
  };

  public registerHandlers(server: Server): void {
    server.setRequestHandler('prompts/list', async () => ({
      prompts: (await this._getPrompts(server)).map(({ render: _render, ...prompt }) => prompt)
    }));

    server.setRequestHandler('prompts/get', async ({ params: { name, arguments: args } }): Promise<GetPromptResult> => {
      const prompts = await this._getPrompts(server, { includeSkills: true });
      const prompt = prompts.find(p => p.name === name);
      if (!prompt) {
        throw new ProtocolError(ProtocolErrorCode.InvalidParams, `Unknown prompt: ${name}. Available prompts: ${prompts.map(p => p.name).join(', ')}`);
      }

      const missing = (prompt.arguments ?? []).find(arg => arg.required && !args?.[arg.name]);
      if (missing) {
        throw new ProtocolError(ProtocolErrorCode.InvalidParams, `Missing required argument: ${missing.name}. ${missing.description ?? ''}`.trim());
      }

      return {
        description: prompt.description,
        messages: [{ role: 'user', content: { type: 'text', text: await prompt.render(args) } }]
      };
    });
  }

  private async _getPrompts(server: Server, { includeSkills = false } = {}): Promise<PromptDefinition[]> {
    // A client that loads skills natively doesn't need them again as prompts, but can still get one by name.
    const clientLoadsSkills = Boolean(server.getClientCapabilities()?.extensions?.[SKILLS_EXTENSION_ID]);
    if (clientLoadsSkills && !includeSkills) {
      return [this._forgeMode];
    }
    const skills = await getForgeSkills().catch(() => []);
    return [this._forgeMode, ...skills.map(skill => this._skillPrompt(skill))];
  }

  private _skillPrompt({ name, description, files }: ForgeSkill): PromptDefinition {
    return {
      // Named after the skill alone: clients already prefix the server name, as in `/mcp__forge__build`.
      name,
      title: `Forge: ${name}`,
      description,
      arguments: [taskArgument('What you want to do, for example the screen to build or review', false)],
      render: args => {
        const references = Object.entries(files)
          .filter(([path]) => path !== 'SKILL.md')
          .map(([path, text]) => ({ path, text: text.trim() }));
        const body = (files['SKILL.md'] ?? '').replace(FRONTMATTER_PATTERN, '').trim();
        return this._templateEngine.render('prompts/skill.md', { body, references, task: args?.task });
      }
    };
  }
}
