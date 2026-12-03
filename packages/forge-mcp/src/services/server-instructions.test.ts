import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getServerInstructions } from './server-instructions.js';
import { _resetGuidanceCacheForTests } from './guidance-service.js';

// Claude Code truncates server instructions past this many characters.
const CLIENT_INSTRUCTIONS_LIMIT = 4096;
// RULES_MD_MAX_CHARS in docs/scripts/build-forge-skill.mjs, the most rules.md the docs build publishes.
const RULES_MD_MAX_CHARS = 3850;

describe('getServerInstructions', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    _resetGuidanceCacheForTests();
  });

  it('should stay within the client instructions limit when rules.md is at its budget', async () => {
    const rules = `# Rules\n\n${'x'.repeat(RULES_MD_MAX_CHARS - 9)}`;
    vi.spyOn(global, 'fetch').mockResolvedValue({ ok: true, text: () => Promise.resolve(rules) } as Response);

    const instructions = await getServerInstructions();

    expect(instructions).toContain(rules);
    expect(instructions?.length ?? Infinity).toBeLessThanOrEqual(CLIENT_INSTRUCTIONS_LIMIT);
  });
});
