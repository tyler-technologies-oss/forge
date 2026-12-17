import { getGuidanceRulesMd } from './guidance-service.js';
import { getTemplateEngine } from './handlebars-template-engine.js';
import { SKILL_URI_PREFIX } from './skills-service.js';

/**
 * The MCP server `instructions`: the Forge rules and workflow from the docs site, so every client
 * gets them at connection time, plus a pointer to the Forge skills when the server serves them.
 * Returns undefined, sending no instructions, if the rules can't be loaded.
 * @param skillNames the skills this server serves, e.g. `["build", "review"]`
 */
export async function getServerInstructions(skillNames: readonly string[] = []): Promise<string | undefined> {
  try {
    const rules = await getGuidanceRulesMd();
    return await getTemplateEngine().render('guidance/instructions.md', {
      rules: rules.trim(),
      skills: skillNames.length ? skillNames.join(', ') : undefined,
      skillUri: `skill://${SKILL_URI_PREFIX}/<name>/SKILL.md`
    });
  } catch {
    return undefined;
  }
}
