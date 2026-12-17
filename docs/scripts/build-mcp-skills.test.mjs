import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  parseSkillFrontmatter,
  findReferenceLinks,
  guidanceTopics,
  findDanglingCitations,
  checkFrontmatter,
  readSkills,
  writeMcpSkills,
  SkillBuildError,
  MCP_SKILLS_SRC_DIR,
} from "./build-mcp-skills.mjs";

const skillMd = (name, body = "") => `---\nname: ${name}\ndescription: Does ${name} things.\n---\n\n# ${name}\n${body}\n`;

const manifest = {
  guides: [{ docsPath: "anti-patterns.md" }],
  components: [{ docsPath: "components/icon.md" }],
  design: [{ docsPath: "design/layout.md" }],
  development: [{ docsPath: "development/frameworks/angular.md" }],
};
const blockCatalogue = { blocks: [{ id: "forms/login/login" }] };

const withSources = async (layout, run) => {
  const dir = await mkdtemp(path.join(tmpdir(), "mcp-skills-"));
  try {
    for (const [file, content] of Object.entries(layout)) {
      await mkdir(path.dirname(path.join(dir, file)), { recursive: true });
      await writeFile(path.join(dir, file), content);
    }
    await run(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
};

test("parseSkillFrontmatter should read name and description", () => {
  assert.deepEqual(parseSkillFrontmatter(skillMd("build")), { name: "build", description: "Does build things." });
});

test("parseSkillFrontmatter should return null without frontmatter", () => {
  assert.equal(parseSkillFrontmatter("# No frontmatter\n"), null);
});

test("checkFrontmatter should require the name to match the folder", () => {
  assert.match(checkFrontmatter("build", { name: "builder", description: "x" })[0], /must match its folder/);
});

test("checkFrontmatter should reject names that aren't lowercase and hyphenated", () => {
  assert.equal(checkFrontmatter("Build", { name: "Build", description: "x" }).length, 1);
});

test("checkFrontmatter should require a description", () => {
  assert.match(checkFrontmatter("build", { name: "build" })[0], /missing description/);
});

test("findReferenceLinks should list each linked reference once, ignoring anchors", () => {
  const md = "See [a](references/b.md), [a again](references/b.md#x) and [c](references/a.md).";
  assert.deepEqual(findReferenceLinks(md), ["a.md", "b.md"]);
});

test("guidanceTopics should name pages the way get_forge_guidance resolves them", () => {
  assert.deepEqual([...guidanceTopics(manifest)].sort(), ["anti-patterns", "components/icon", "design/layout", "development/frameworks/angular"]);
});

test("findDanglingCitations should accept known topics, block ids and placeholders", () => {
  const text = 'get_forge_guidance(topic: "design/layout"), `forms/login/login`, `development/frameworks/angular`, blockId: "forms/login/login", topic: "…", blockId: "…"';
  assert.deepEqual(findDanglingCitations(text, "x.md", { topics: guidanceTopics(manifest), blockIds: new Set(["forms/login/login"]) }), []);
});

test("findDanglingCitations should report unknown topics and block ids", () => {
  const text = 'topic: "design/nope", blockId: "forms/nope/nope", `cards/nope/nope`';
  const problems = findDanglingCitations(text, "x.md", { topics: guidanceTopics(manifest), blockIds: new Set() });
  assert.equal(problems.length, 3);
});

test("readSkills should copy only the shared references a skill links to", async () => {
  await withSources(
    {
      "build/SKILL.md": skillMd("build", "Read [the checklist](references/checklist.md)."),
      "setup/SKILL.md": skillMd("setup"),
      "shared/checklist.md": "# Checklist\n",
      "shared/unused.md": "# Unused\n",
    },
    async (dir) => {
      const skills = await readSkills(dir);
      assert.deepEqual(
        skills.map(({ name, files }) => [name, Object.keys(files)]),
        [
          ["build", ["SKILL.md", "references/checklist.md"]],
          ["setup", ["SKILL.md"]],
        ],
      );
    },
  );
});

test("readSkills should fail when a linked reference is missing", async () => {
  await withSources({ "build/SKILL.md": skillMd("build", "[x](references/missing.md)") }, async (dir) => {
    await assert.rejects(readSkills(dir), SkillBuildError);
  });
});

test("writeMcpSkills should write each skill and an index of its files", async () => {
  await withSources(
    {
      "review/SKILL.md": skillMd("review", 'Use `forms/login/login` and get_forge_guidance(topic: "design/layout"). See [list](references/list.md).'),
      "shared/list.md": "# List\n",
    },
    async (dir) => {
      const outDir = path.join(dir, "out");
      const index = await writeMcpSkills({ outDir, manifest, blockCatalogue, srcDir: dir });

      assert.deepEqual(index, { schemaVersion: 1, skills: [{ name: "review", files: ["SKILL.md", "references/list.md"] }] });
      assert.equal(await readFile(path.join(outDir, "review/references/list.md"), "utf8"), "# List\n");
      assert.deepEqual(JSON.parse(await readFile(path.join(outDir, "index.json"), "utf8")), index);
    },
  );
});

test("writeMcpSkills should fail on a skill that cites a missing block", async () => {
  await withSources({ "review/SKILL.md": skillMd("review", 'blockId: "cards/nope/nope"') }, async (dir) => {
    await assert.rejects(writeMcpSkills({ outDir: path.join(dir, "out"), manifest, blockCatalogue, srcDir: dir }), /cards\/nope\/nope/);
  });
});

test("the Forge MCP skills should all have valid frontmatter and references", async () => {
  const skills = await readSkills(MCP_SKILLS_SRC_DIR);
  assert.deepEqual(
    skills.map(({ name }) => name),
    (await readdir(MCP_SKILLS_SRC_DIR)).filter((name) => name !== "shared").sort(),
  );
});
