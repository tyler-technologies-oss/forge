import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { _resetGuidanceCacheForTests, getGuidanceUrl } from './guidance-service.js';
import { _resetSkillsForTests, getForgeSkills, getSkillCatalog } from './skills-service.js';

const skillMd = (name: string, extra = ''): string => `---\nname: ${name}\ndescription: Does ${name} things.\n---\n\n# ${name}\n${extra}`;

/** Serves `files` (paths under the guidance base URL) from a stubbed fetch, and 404s anything else. */
const serveGuidance = (files: Record<string, string>): void => {
  const byUrl = new Map(Object.entries(files).map(([path, text]) => [getGuidanceUrl(path), text]));
  vi.stubGlobal('fetch', async (url: string) => {
    const text = byUrl.get(url);
    return text === undefined ? new Response('Not found', { status: 404, statusText: 'Not Found' }) : new Response(text);
  });
};

const index = (skills: Record<string, string[]>): string =>
  JSON.stringify({ schemaVersion: 1, skills: Object.entries(skills).map(([name, files]) => ({ name, files })) });

describe('skills-service', () => {
  beforeEach(() => {
    _resetGuidanceCacheForTests();
    _resetSkillsForTests();
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('should build a catalog of every published skill under skill://forge/', async () => {
    serveGuidance({
      'skills/index.json': index({ build: ['SKILL.md', 'references/checklist.md'], review: ['SKILL.md'] }),
      'skills/build/SKILL.md': skillMd('build', 'Read [the checklist](references/checklist.md).'),
      'skills/build/references/checklist.md': '# Checklist\n',
      'skills/review/SKILL.md': skillMd('review')
    });

    const catalog = await getSkillCatalog();

    expect(catalog?.entries.map(({ uri }) => uri)).toEqual(['skill://forge/build/SKILL.md', 'skill://forge/review/SKILL.md']);
    expect(catalog?.entries[0].resources).toHaveLength(2);
  });

  it('should return each skill with its description and files', async () => {
    serveGuidance({ 'skills/index.json': index({ setup: ['SKILL.md'] }), 'skills/setup/SKILL.md': skillMd('setup') });

    expect(await getForgeSkills()).toEqual([{ name: 'setup', description: 'Does setup things.', files: { 'SKILL.md': skillMd('setup') } }]);
  });

  it('should reuse the catalog while the skill files are unchanged', async () => {
    serveGuidance({ 'skills/index.json': index({ setup: ['SKILL.md'] }), 'skills/setup/SKILL.md': skillMd('setup') });

    expect(await getSkillCatalog()).toBe(await getSkillCatalog());
  });

  it('should serve no skills when none are published or bundled', async () => {
    serveGuidance({});

    expect(await getSkillCatalog()).toBeUndefined();
    expect(await getForgeSkills()).toEqual([]);
  });

  it('should serve no skills from an index with a newer schema than the server reads', async () => {
    serveGuidance({ 'skills/index.json': JSON.stringify({ schemaVersion: 99, skills: [] }) });

    expect(await getSkillCatalog()).toBeUndefined();
  });
});
