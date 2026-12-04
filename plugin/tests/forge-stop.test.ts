import { describe, it, expect, afterAll } from 'vitest';
import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const hookPath = fileURLToPath(new URL('../hooks/forge-stop.mjs', import.meta.url));
const workDir = mkdtempSync(join(tmpdir(), 'forge-stop-'));
let transcriptCount = 0;

const prompt = { type: 'user', message: { role: 'user', content: 'Build a login page' } };
const toolUse = (name: string, input: object): object => ({
  type: 'assistant',
  message: { role: 'assistant', content: [{ type: 'tool_use', id: 't', name, input }] }
});
// eslint-disable-next-line camelcase
const toolResult = { type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't', content: 'ok' }] } };
const write = toolUse('Write', { file_path: 'index.html', content: '<forge-card><forge-button>Go</forge-button></forge-card>' });
const validate = toolUse('mcp__plugin_forge_forge__validate_markup', { html: '<forge-card><forge-button>Go</forge-button></forge-card>' });

const runHook = (entries: object[]): SpawnSyncReturns<string> => {
  const path = join(workDir, `transcript-${transcriptCount++}.jsonl`);
  writeFileSync(path, entries.map(entry => JSON.stringify(entry)).join('\n'));
  // eslint-disable-next-line camelcase
  return spawnSync('node', [hookPath], { input: JSON.stringify({ transcript_path: path }), encoding: 'utf8' });
};

afterAll(() => rmSync(workDir, { recursive: true, force: true }));

describe('forge-stop hook', () => {
  it('should block the stop when markup written earlier in the turn was never validated', () => {
    const result = runHook([prompt, write, toolResult, toolUse('Read', { file_path: 'index.html' }), toolResult]);

    expect(result.status).toBe(2);
    expect(result.stderr).toContain('validate_markup');
    expect(result.stderr).toContain('forge-button');
  });

  it('should allow the stop once validate_markup covered every written tag', () => {
    expect(runHook([prompt, write, toolResult, validate, toolResult]).status).toBe(0);
  });

  it('should allow the stop when nothing with Forge markup was written', () => {
    expect(runHook([prompt, toolUse('Write', { file_path: 'a.txt', content: 'hello' }), toolResult]).status).toBe(0);
  });

  it('should keep counting the turn after its own block message', () => {
    const blocked = { type: 'user', message: { role: 'user', content: 'Stop hook feedback: forge-stop-hook-block-marker' } };

    expect(runHook([prompt, write, toolResult, blocked]).status).toBe(2);
    expect(runHook([prompt, write, toolResult, blocked, blocked]).status).toBe(0);
  });
});
