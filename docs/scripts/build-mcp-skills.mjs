/**
 * Builds the Agent Skills the Forge MCP server serves over MCP (the Skills extension, SEP-2640) from
 * the hand-written sources in scripts/mcp-skills/. Each skill folder holds a SKILL.md; a shared
 * reference in scripts/mcp-skills/shared/ is copied into a skill only when its SKILL.md links to it
 * as `references/<file>`, so every skill's file list is exactly what it uses.
 *
 * Output goes to dist/skill/forge-design/skills/<name>/ plus an index.json listing each skill's
 * files. The server computes digests from the bytes it serves, so the output must be deterministic:
 * MCP hosts bind a user's approval to those digests, and any change asks every user again.
 *
 * Every guidance topic (`topic: "…"`) and block id a skill cites is checked against the published
 * manifest and the blocks in this repo, so a skill can't point at a page or block that doesn't exist.
 */
import { readFile, writeFile, mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPTS_DIR = path.dirname(fileURLToPath(import.meta.url));
export const MCP_SKILLS_SRC_DIR = path.join(SCRIPTS_DIR, "mcp-skills");
const SHARED_DIR_NAME = "shared";
export const MCP_SKILLS_SCHEMA_VERSION = 1;

const SKILL_NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_SKILL_NAME_LENGTH = 64;
const MAX_DESCRIPTION_LENGTH = 1024;
const REFERENCE_LINK_PATTERN = /\]\(references\/([^)#\s]+)(?:#[^)]*)?\)/g;
const TOPIC_PATTERN = /topic: "([^"]+)"/g;
const BLOCK_ID_PATTERN = /blockId: "([^"]+)"/g;
// A backticked path with two or more slashes is a block id or a nested topic, e.g. `forms/login/login`.
const BACKTICKED_PATH_PATTERN = /`([a-z0-9-]+(?:\/[a-z0-9-]+){2,})`/g;

export class SkillBuildError extends Error {}

/** The `name` and `description` from a SKILL.md's YAML frontmatter (single-line values only). */
export function parseSkillFrontmatter(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) {
    return null;
  }
  const fields = {};
  for (const line of match[1].split("\n")) {
    const field = line.match(/^([a-z-]+):\s*(.*)$/);
    if (field) {
      fields[field[1]] = field[2].trim();
    }
  }
  return fields;
}

/** Shared reference files a SKILL.md links to as `references/<file>`, sorted and deduplicated. */
export function findReferenceLinks(skillMd) {
  return [...new Set([...skillMd.matchAll(REFERENCE_LINK_PATTERN)].map((m) => m[1]))].sort();
}

/** Every guidance topic the manifest serves, as `get_forge_guidance` resolves them (`docsPath` minus `.md`). */
export function guidanceTopics(manifest) {
  return new Set(
    ["guides", "components", "design", "development"].flatMap((key) =>
      (manifest[key] ?? []).map((page) => page.docsPath.replace(/\.md$/, "")),
    ),
  );
}

const PLACEHOLDER = "…";

/** Problems with the topics and block ids cited in one skill file, as messages. A value with `…` in it is a placeholder. */
export function findDanglingCitations(text, file, { topics, blockIds }) {
  const problems = [];
  for (const [, topic] of text.matchAll(TOPIC_PATTERN)) {
    if (!topic.includes(PLACEHOLDER) && !topics.has(topic)) {
      problems.push(`${file}: no guidance topic "${topic}"`);
    }
  }
  for (const [, blockId] of text.matchAll(BLOCK_ID_PATTERN)) {
    if (!blockId.includes(PLACEHOLDER) && !blockIds.has(blockId)) {
      problems.push(`${file}: no block "${blockId}"`);
    }
  }
  for (const [, value] of text.matchAll(BACKTICKED_PATH_PATTERN)) {
    if (!blockIds.has(value) && !topics.has(value)) {
      problems.push(`${file}: \`${value}\` is neither a block id nor a guidance topic`);
    }
  }
  return problems;
}

/** Checks one skill's frontmatter against the Agent Skills rules; returns problems as messages. */
export function checkFrontmatter(dirName, frontmatter) {
  if (!frontmatter) {
    return [`${dirName}/SKILL.md: missing YAML frontmatter`];
  }
  const problems = [];
  const { name, description } = frontmatter;
  if (name !== dirName) {
    problems.push(`${dirName}/SKILL.md: name "${name}" must match its folder "${dirName}"`);
  }
  if (!SKILL_NAME_PATTERN.test(name ?? "") || name.length > MAX_SKILL_NAME_LENGTH) {
    problems.push(`${dirName}/SKILL.md: name must be lowercase words joined by hyphens, at most ${MAX_SKILL_NAME_LENGTH} characters`);
  }
  if (!description) {
    problems.push(`${dirName}/SKILL.md: missing description`);
  } else if (description.length > MAX_DESCRIPTION_LENGTH) {
    problems.push(`${dirName}/SKILL.md: description is over ${MAX_DESCRIPTION_LENGTH} characters`);
  }
  return problems;
}

/**
 * Reads every skill under `srcDir` with the shared references it links to.
 * @returns {Promise<{ name: string, files: Record<string, string> }[]>} sorted by name
 */
export async function readSkills(srcDir = MCP_SKILLS_SRC_DIR) {
  const entries = await readdir(srcDir, { withFileTypes: true });
  const skillDirs = entries.filter((e) => e.isDirectory() && e.name !== SHARED_DIR_NAME).map((e) => e.name).sort();
  const sharedDir = path.join(srcDir, SHARED_DIR_NAME);
  const problems = [];
  const skills = [];

  for (const dirName of skillDirs) {
    const skillMd = await readFile(path.join(srcDir, dirName, "SKILL.md"), "utf8").catch(() => null);
    if (skillMd === null) {
      problems.push(`${dirName}/: no SKILL.md`);
      continue;
    }
    problems.push(...checkFrontmatter(dirName, parseSkillFrontmatter(skillMd)));

    const files = { "SKILL.md": skillMd };
    for (const reference of findReferenceLinks(skillMd)) {
      const content = await readFile(path.join(sharedDir, reference), "utf8").catch(() => null);
      if (content === null) {
        problems.push(`${dirName}/SKILL.md: links references/${reference}, which isn't in ${SHARED_DIR_NAME}/`);
        continue;
      }
      files[`references/${reference}`] = content;
    }
    skills.push({ name: dirName, files });
  }

  if (problems.length) {
    throw new SkillBuildError(`MCP skills have problems:\n${problems.map((p) => `  ${p}`).join("\n")}`);
  }
  return skills;
}

/**
 * Builds the skills into `outDir` (cleared first) and writes `index.json`.
 * @param {object} options
 * @param {string} options.outDir e.g. dist/skill/forge-design/skills
 * @param {object} options.manifest the guidance manifest the site publishes
 * @param {{ blocks: { id: string }[] }} options.blockCatalogue the blocks in this repo
 * @param {string} [options.srcDir]
 */
export async function writeMcpSkills({ outDir, manifest, blockCatalogue, srcDir = MCP_SKILLS_SRC_DIR }) {
  const skills = await readSkills(srcDir);
  const known = { topics: guidanceTopics(manifest), blockIds: new Set(blockCatalogue.blocks.map((b) => b.id)) };
  const dangling = skills.flatMap(({ name, files }) =>
    Object.entries(files).flatMap(([file, text]) => findDanglingCitations(text, `${name}/${file}`, known)),
  );
  if (dangling.length) {
    throw new SkillBuildError(`MCP skills cite pages or blocks that don't exist:\n${dangling.map((p) => `  ${p}`).join("\n")}`);
  }

  await rm(outDir, { recursive: true, force: true });
  for (const { name, files } of skills) {
    for (const [file, text] of Object.entries(files)) {
      const target = path.join(outDir, name, file);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, text, "utf8");
    }
  }

  const index = {
    schemaVersion: MCP_SKILLS_SCHEMA_VERSION,
    skills: skills.map(({ name, files }) => ({ name, files: Object.keys(files).sort() })),
  };
  await writeFile(path.join(outDir, "index.json"), `${JSON.stringify(index, null, 2)}\n`, "utf8");
  return index;
}
