import { describe, it, expect, afterAll } from 'vitest';
import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const hookPath = fileURLToPath(new URL('../hooks/forge-pretooluse.mjs', import.meta.url));
const workDir = mkdtempSync(join(tmpdir(), 'forge-pretooluse-'));
let transcriptCount = 0;

const prompt = { type: 'user', message: { role: 'user', content: 'Build a dashboard' } };
const toolUse = (name: string): object => ({
  type: 'assistant',
  message: { role: 'assistant', content: [{ type: 'tool_use', id: `t${name}`, name: `mcp__plugin_forge_forge__${name}`, input: {} }] }
});
// eslint-disable-next-line camelcase
const toolResult = (text: string): object => ({ type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't', content: text }] } });

const writeTranscript = (entries: object[]): string => {
  const path = join(workDir, `transcript-${transcriptCount++}.jsonl`);
  writeFileSync(path, entries.map(entry => JSON.stringify(entry)).join('\n'));
  return path;
};

const runHook = (content: string, entries: object[] = [prompt]): SpawnSyncReturns<string> =>
  spawnSync('node', [hookPath], {
    // eslint-disable-next-line camelcase
    input: JSON.stringify({ tool_name: 'Write', tool_input: { file_path: 'index.html', content }, transcript_path: writeTranscript(entries) }),
    encoding: 'utf8'
  });

const page = '<forge-app-layout><forge-card><forge-button>Go</forge-button></forge-card></forge-app-layout>';

afterAll(() => rmSync(workDir, { recursive: true, force: true }));

describe('forge-pretooluse hook gates', () => {
  it('should allow writes without Forge markup', () => {
    expect(runHook('<div style="margin: 0">plain</div>').status).toBe(0);
  });

  it('should block page markup when no plan or blocks call happened this turn', () => {
    const result = runHook(page);

    expect(result.status).toBe(2);
    expect(result.stderr).toContain('plan_forge_ui');
  });

  it('should allow page markup after plan_forge_ui, even with tool results in between', () => {
    const result = runHook(page, [prompt, toolUse('plan_forge_ui'), toolResult('plan'), toolUse('find_icons'), toolResult('icons')]);

    expect(result.status).toBe(0);
  });

  it('should allow page markup after a passing validate_ui_plan and get_forge_blocks', () => {
    const result = runHook(page, [prompt, toolUse('get_forge_blocks'), toolResult('blocks'), toolUse('validate_ui_plan'), toolResult('{"valid": true}')]);

    expect(result.status).toBe(0);
  });

  it('should ignore plan calls made before the latest prompt', () => {
    const result = runHook(page, [prompt, toolUse('plan_forge_ui'), toolResult('plan'), prompt]);

    expect(result.status).toBe(2);
  });

  it('should allow a single component after get_forge_blocks without a plan', () => {
    const result = runHook('<forge-button>Save</forge-button>', [prompt, toolUse('get_forge_blocks'), toolResult('blocks')]);

    expect(result.status).toBe(0);
  });

  it('should block a single component when no blocks were fetched', () => {
    const result = runHook('<forge-button>Save</forge-button>');

    expect(result.status).toBe(2);
    expect(result.stderr).toContain('get_forge_blocks');
  });

  it('should leave content rules to validate_markup', () => {
    const result = runHook('<forge-card><div style="padding: 16px"></div><forge-button>Go</forge-button></forge-card>', [prompt, toolUse('plan_forge_ui')]);

    expect(result.status).toBe(0);
  });
});
