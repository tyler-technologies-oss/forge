import { createHash } from 'crypto';
import { memorySkillFiles, SkillCatalog, SkillsExtension } from '@modelcontextprotocol/server/ext/skills';
import { getGuidanceFile } from './guidance-service.js';
import { REMOTE_CACHE_TTL_MS } from './remote-data-settings.js';

/** Skills are served at `skill://forge/<name>/…`, so clients show them as e.g. `/forge:build`. */
export const SKILL_URI_PREFIX = 'forge';
const SUPPORTED_SCHEMA_VERSION = 1;
const INDEX_PATH = 'skills/index.json';

/** `skills/index.json`, published by docs/scripts/build-mcp-skills.mjs. */
interface SkillsIndex {
  schemaVersion: number;
  skills: { name: string; files: string[] }[];
}

/** One skill's files, keyed by their path in the skill folder (`SKILL.md`, `references/…`). */
export interface ForgeSkill {
  name: string;
  description: string;
  files: Record<string, string>;
}

interface LoadedSkills {
  key: string;
  skills: ForgeSkill[];
  catalog: Promise<SkillCatalog>;
}

let _loaded: LoadedSkills | undefined;
let _warnedUnavailable = false;

const descriptionOf = (skillMd: string): string => skillMd.match(/^---\n[\s\S]*?^description:\s*(.+)$/m)?.[1].trim() ?? '';

const warnUnavailable = (error: unknown): void => {
  if (!_warnedUnavailable) {
    _warnedUnavailable = true;
    console.warn(`Forge MCP: serving without skills (${error instanceof Error ? error.message : String(error)})`);
  }
};

async function readSkills(): Promise<ForgeSkill[]> {
  const index = JSON.parse(await getGuidanceFile(INDEX_PATH)) as SkillsIndex;
  if (index.schemaVersion > SUPPORTED_SCHEMA_VERSION) {
    throw new Error(`${INDEX_PATH} uses schema ${index.schemaVersion}; this server reads up to ${SUPPORTED_SCHEMA_VERSION}. Update @tylertech/forge-mcp.`);
  }
  return Promise.all(
    index.skills.map(async ({ name, files }) => {
      const contents = await Promise.all(files.map(async file => [file, await getGuidanceFile(`skills/${name}/${file}`)] as const));
      const record = Object.fromEntries(contents);
      return { name, description: descriptionOf(record['SKILL.md'] ?? ''), files: record };
    })
  );
}

const contentKey = (skills: ForgeSkill[]): string => {
  const hash = createHash('sha256');
  for (const { name, files } of skills) {
    for (const [file, text] of Object.entries(files)) {
      hash.update(`${name}/${file}\0${text}\0`);
    }
  }
  return hash.digest('hex');
};

const buildCatalog = (skills: ForgeSkill[]): Promise<SkillCatalog> => {
  const record = Object.fromEntries(skills.flatMap(({ name, files }) => Object.entries(files).map(([file, text]) => [`${name}/${file}`, text])));
  return SkillsExtension.load(memorySkillFiles(record), {
    prefix: SKILL_URI_PREFIX,
    cacheHint: { ttlMs: REMOTE_CACHE_TTL_MS, cacheScope: 'public' },
    onWarning: ({ path, message }) => console.warn(`Forge MCP skill ${path}: ${message}`)
  });
};

/**
 * The Forge skills, from the docs site's `skills/` tree (cached and refreshed like the rest of the
 * guidance, with a bundled fallback). The catalog is rebuilt only when a file's content changes,
 * since MCP hosts bind approval to each file's digest.
 * @returns undefined when no skills are published or bundled, so the server runs without them
 */
async function loadSkills(): Promise<LoadedSkills | undefined> {
  let skills: ForgeSkill[];
  try {
    skills = await readSkills();
  } catch (error) {
    warnUnavailable(error);
    return _loaded;
  }
  const key = contentKey(skills);
  if (_loaded?.key !== key) {
    const catalog = buildCatalog(skills);
    // A catalog that fails to build doesn't replace the last good one.
    catalog.catch(error => {
      warnUnavailable(error);
      if (_loaded?.key === key) {
        _loaded = undefined;
      }
    });
    _loaded = { key, skills, catalog };
  }
  return _loaded;
}

/** The skills catalog to attach to a server, or undefined when none is available. */
export async function getSkillCatalog(): Promise<SkillCatalog | undefined> {
  const loaded = await loadSkills();
  return loaded?.catalog.catch(() => undefined);
}

/** The skills and their files, for clients that read them as prompts. */
export async function getForgeSkills(): Promise<ForgeSkill[]> {
  return (await loadSkills())?.skills ?? [];
}

/** Test-only hook to forget the loaded skills between test cases. */
export function _resetSkillsForTests(): void {
  _loaded = undefined;
  _warnedUnavailable = false;
}
