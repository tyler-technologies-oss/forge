#!/usr/bin/env node
/**
 * Builds the forge-design Agent Skill bundle (skill/forge-design/) from the
 * component and developer guide MDX, keeping only the prose an LLM needs.
 *
 * - Live previews (<StorybookEmbed>, <ComponentHeader>, <Header>, <AnatomyDemo>) are dropped.
 * - Callouts (<InlineMessage>, <Blockquote>) are unwrapped; <table> becomes markdown.
 * - <Tabs> become one heading per <TabItem>, so every tab's content is kept.
 * - Each <Example> becomes a `get_forge_blocks(blockId: "...")` pointer, and
 *   every block id is checked against the blocks in this repo (blocks/src/blocks), so a
 *   block can land in the same PR as the docs that use it. Ids derived from a section
 *   heading for blocks that don't exist yet only fail the build with --strict.
 *
 * The same references are published to the docs site under dist/skill/forge-design/, with
 * manifest.json (topic index), rules.md (top-level rules and workflow) and rules.json (data
 * for hooks and tools), plus dist/llms.txt, so the Forge MCP server can serve them live.
 *
 * Runs after `astro build` with --site, or alone with `pnpm build:forge-skill [-- --strict]`.
 */
import { readFile, writeFile, mkdir, readdir, access, rm, cp } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkMdx from "remark-mdx";
import remarkGfm from "remark-gfm";
import remarkStringify from "remark-stringify";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** The source of the catalogue get_forge_blocks reads; Deploy Blocks publishes it before docs rebuild. */
const BLOCKS_SRC_DIR = path.resolve(ROOT, "../blocks/src/blocks");
const COMPONENTS_DIR = path.join(ROOT, "src/content/components");
const DEVELOPMENT_DIR = path.join(ROOT, "src/content/developing");
const DESIGN_DIR = path.join(ROOT, "src/content/designing");
const TEMPLATE_PATH = path.join(ROOT, "scripts/forge-skill-template/SKILL.md");

const TEMPLATE_REFERENCES_DIR = path.join(ROOT, "scripts/forge-skill-template/references");

/** The plugin ships this folder as-is, so the generated skill is committed and reviewed with the docs change. */
const OUT_DIR = path.resolve(ROOT, "../plugin/skills/forge-design");
const OUT_REFERENCES_DIR = path.join(OUT_DIR, "references");
const OUT_COMPONENTS_DIR = path.join(OUT_REFERENCES_DIR, "components");

const SITE_URL = "https://tylerforge.design";
const SITE_SKILL_PATH = "skill/forge-design";
const SITE_SKILL_URL = `${SITE_URL}/${SITE_SKILL_PATH}`;
const SITE_DIST_DIR = path.join(ROOT, "dist");
const SITE_OUT_DIR = path.join(SITE_DIST_DIR, SITE_SKILL_PATH);
/** Bumped when the shape of the published manifest.json or rules.json changes, so older readers can fall back. */
const SITE_SCHEMA_VERSION = 1;

const FORGE_LIB_DIR = path.resolve(ROOT, "../packages/forge/src/lib");

/** Hand-written references in forge-skill-template/references/, listed in the published manifest as guides. */
const TEMPLATE_GUIDES = [
  {
    name: "anti-patterns",
    title: "Forge UI anti-patterns",
    description: "Patterns to avoid, each with the Forge-native alternative.",
    docsPath: "anti-patterns.md",
  },
  {
    name: "ui-plan",
    title: "Planning Forge UI",
    description: "How to call plan_forge_ui and what it returns.",
    docsPath: "ui-plan.md",
  },
];

const CATEGORY_LABELS = {
  layout: "Layout",
  navigation: "Navigation",
  forms: "Forms",
  data: "Data",
  feedback: "Feedback",
  actions: "Actions",
  utilities: "Utilities",
  extended: "Extended",
};

const require = createRequire(import.meta.url);

/** Slug (tag name without `forge-`) → the `@category` from the component's class JSDoc, read from the CEMs. */
function readCemCategories() {
  const categories = new Map();
  for (const pkg of ["@tylertech/forge", "@tylertech/forge-rich-text-editor"]) {
    const cem = require(`${pkg}/custom-elements.json`);
    for (const { declarations = [] } of cem.modules) {
      for (const { kind, tagName, category } of declarations) {
        if (kind === "class" && tagName && category?.name) {
          categories.set(tagName.replace(/^forge-/, ""), category.name.trim());
        }
      }
    }
  }
  return categories;
}

const mdxParser = unified().use(remarkParse).use(remarkMdx).use(remarkGfm);
const mdStringifier = unified()
  .use(remarkStringify, { bullet: "-", rule: "-", emphasis: "_" })
  .use(remarkMdx)
  .use(remarkGfm);

/** Flat frontmatter parser — schema in src/content.config.ts is all scalars. */
function parseFrontmatter(text) {
  const result = {};
  for (const line of text.split("\n")) {
    const match = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/);
    if (!match) continue;
    const [, key, rawValue] = match;
    let value = rawValue.trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }
  return result;
}

function isJsxElement(node) {
  return node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement";
}

function getAttr(node, name) {
  return (node.attributes ?? []).find((a) => a.type === "mdxJsxAttribute" && a.name === name);
}

/** A build-failing problem in the source MDX, reported as `file:line: message`. */
class BuildError extends Error {}

/**
 * `.../blocks/v1/components/card/scaffold/scaffold.html` -> `components/card/scaffold/scaffold`.
 * That id form is what get_forge_blocks resolves (it matches manifest `id`, `file`, or
 * `file` minus `.html`); the `src/blocks/...` form in the tool's usage hint does not resolve.
 */
export function urlToBlockId(url) {
  const marker = "/blocks/v1/";
  const at = typeof url === "string" ? url.indexOf(marker) : -1;
  const rest = at === -1 ? "" : url.slice(at + marker.length);
  if (!rest.endsWith(".html") || rest === ".html") {
    throw new Error(`blockUrl must match .../blocks/v1/<path>.html, got ${JSON.stringify(url)}`);
  }
  return rest.slice(0, -".html".length);
}

export function kebab(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

/**
 * Id for an <Example> that has no blockUrl yet, following the existing block naming:
 * components/<slug>/<variant>/<variant>, where the first section ("Basic usage") is `demo`.
 */
export function derivedBlockId(slug, heading) {
  const variant = kebab(heading) === "basic-usage" ? "demo" : kebab(heading);
  return `components/${slug}/${variant}/${variant}`;
}

/** Converts one <Example> node to its pointer paragraph, recording it on `ctx.examples`. */
function exampleToPointer(node, ctx) {
  const where = `${ctx.file}:${(node.position?.start.line ?? 0) + ctx.lineOffset}`;
  const descAttr = getAttr(node, "description");
  if (typeof descAttr?.value !== "string" || !descAttr.value.trim()) {
    throw new BuildError(`${where}: <Example> needs a string description`);
  }
  const urlAttr = getAttr(node, "blockUrl");

  let id;
  let pending = false;
  if (urlAttr) {
    if (typeof urlAttr.value !== "string") {
      throw new BuildError(`${where}: <Example> blockUrl must be a plain string`);
    }
    try {
      id = urlToBlockId(urlAttr.value);
    } catch (e) {
      throw new BuildError(`${where}: ${e.message}`);
    }
  } else {
    if (!ctx.slug || !ctx.heading) {
      throw new BuildError(`${where}: <Example> has no blockUrl and no component section to derive one from`);
    }
    id = derivedBlockId(ctx.slug, ctx.heading);
    pending = true;
  }

  ctx.examples.push({ file: ctx.file, line: where.split(":").pop(), id, description: descAttr.value, pending });
  return {
    type: "paragraph",
    children: [
      { type: "text", value: `Example (${descAttr.value}): ` },
      { type: "inlineCode", value: `get_forge_blocks(blockId: "${id}")` },
    ],
  };
}

/** The array/string literals JSX props carry here are hand-authored, plain JS — safe to eval. */
function evalExpression(raw) {
  return new Function(`return (${raw});`)();
}

function nodeToPlainText(nodes) {
  return (nodes ?? [])
    .map((n) => {
      if (n.type === "text" || n.type === "inlineCode") return n.value;
      if (n.children) return nodeToPlainText(n.children);
      return "";
    })
    .join("");
}

/**
 * Finds descendant JSX elements named `name`. Recurses through any wrapper
 * node (a plain `paragraph`, another JSX element) rather than assuming a
 * fixed depth — remark wraps a same-line `<tr>`/`<td>` run in an implicit
 * paragraph inconsistently depending on surrounding blank lines.
 */
function findChildElements(node, name) {
  const found = [];
  for (const child of node.children ?? []) {
    if (isJsxElement(child) && child.name === name) {
      found.push(child);
    } else {
      found.push(...findChildElements(child, name));
    }
  }
  return found;
}

/** Reduces a `<td>`/`<th>` cell to inline mdast nodes: `<code>` becomes real `inlineCode`,
 * other JSX wrappers (decorative swatch `<div>`/`<span>`) are unwrapped, and JSX's `{" "}`
 * literal-space idiom evaluates to a real space. */
function cellToInlineNodes(cellNode) {
  const out = [];
  for (const child of cellNode.children ?? []) {
    if (isJsxElement(child) && child.name === "code") {
      out.push({ type: "inlineCode", value: nodeToPlainText(child.children) });
    } else if (child.type === "mdxTextExpression" || child.type === "mdxFlowExpression") {
      let value;
      try {
        value = evalExpression(child.value);
      } catch {
        continue;
      }
      if (typeof value === "string") out.push({ type: "text", value });
    } else if (isJsxElement(child) || child.type === "paragraph") {
      out.push(...cellToInlineNodes(child));
    } else {
      out.push(child);
    }
  }
  return out;
}

/**
 * Drops any column that's empty in every data row — the color/typography
 * swatch cells in src/content/developing/tailwind.mdx render a `<div>` with no
 * text at all, purely decorative, so they carry zero information for a
 * text-only reader.
 */
function pruneEmptyColumns(header, bodyRows) {
  const columnCount = Math.max(header.length, ...bodyRows.map((r) => r.length), 0);
  if (bodyRows.length === 0 || columnCount === 0) return { header, bodyRows };

  const keepIndexes = [];
  for (let i = 0; i < columnCount; i++) {
    if (bodyRows.some((row) => nodeToPlainText(row[i] ?? []).trim() !== "")) keepIndexes.push(i);
  }
  if (keepIndexes.length === 0 || keepIndexes.length === columnCount) return { header, bodyRows };

  return {
    header: keepIndexes.map((i) => header[i] ?? []),
    bodyRows: bodyRows.map((row) => keepIndexes.map((i) => row[i] ?? [])),
  };
}

/** Renders a `<table>` JSX element as a real mdast `table` node — remark-gfm handles
 * pipe escaping and column padding at stringify time. */
function buildTableNode(tableNode) {
  const thead = findChildElements(tableNode, "thead")[0];
  const tbody = findChildElements(tableNode, "tbody")[0];

  const headerRow = thead ? findChildElements(thead, "tr")[0] : null;
  const header = headerRow
    ? findChildElements(headerRow, "th").map((cell) => cellToInlineNodes(cell))
    : [];

  const bodyRows = findChildElements(tbody ?? tableNode, "tr").map((row) =>
    findChildElements(row, "td").map((cell) => cellToInlineNodes(cell)),
  );

  const { header: prunedHeader, bodyRows: prunedRows } = pruneEmptyColumns(header, bodyRows);
  const columnCount = Math.max(prunedHeader.length, ...prunedRows.map((r) => r.length), 0);
  if (columnCount === 0) return null;

  const toRow = (cells) => ({
    type: "tableRow",
    children: Array.from({ length: columnCount }, (_, i) => ({
      type: "tableCell",
      children: cells[i] ?? [],
    })),
  });

  return {
    type: "table",
    align: Array.from({ length: columnCount }, () => null),
    children: [toRow(prunedHeader), ...prunedRows.map(toRow)],
  };
}

/** Splits a plain rule string on backtick spans so `code` round-trips as inline code, not escaped text. */
function ruleToInlineNodes(rule) {
  return rule
    .split(/(`[^`]+`)/)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("`") && part.endsWith("`")
        ? { type: "inlineCode", value: part.slice(1, -1) }
        : { type: "text", value: part },
    );
}

/** Renders a `<Rules><Rule variant="do" rules={[...]}/>...</Rules>` block as Do/Don't lists. */
function buildRulesNodes(rulesNode) {
  const nodes = [];
  for (const rule of findChildElements(rulesNode, "Rule")) {
    const variantAttr = getAttr(rule, "variant");
    const heading = variantAttr?.value === "dont" ? "Don't" : "Do";

    const rulesAttr = getAttr(rule, "rules");
    const items =
      rulesAttr?.value && typeof rulesAttr.value === "object"
        ? evalExpression(rulesAttr.value.value)
        : [];

    nodes.push({
      type: "paragraph",
      children: [{ type: "strong", children: [{ type: "text", value: heading }] }],
    });
    nodes.push({
      type: "list",
      ordered: false,
      spread: false,
      children: items.map((item) => ({
        type: "listItem",
        spread: false,
        children: [{ type: "paragraph", children: ruleToInlineNodes(item) }],
      })),
    });
  }
  return nodes;
}

/** Collects a page's `<Rules>` blocks as `{ do: [...], dont: [...] }`, the rule text kept as written (markdown). */
export function extractRules(body) {
  const rules = { do: [], dont: [] };
  for (const rulesNode of findChildElements(mdxParser.parse(body), "Rules")) {
    for (const rule of findChildElements(rulesNode, "Rule")) {
      const rulesAttr = getAttr(rule, "rules");
      const items = rulesAttr?.value && typeof rulesAttr.value === "object" ? evalExpression(rulesAttr.value.value) : [];
      rules[getAttr(rule, "variant")?.value === "dont" ? "dont" : "do"].push(...items);
    }
  }
  return rules;
}

/** Do/Don't rules for every component page, keyed by tag name (`forge-card`), for plan_forge_ui. */
async function collectComponentRules() {
  const entries = await readdir(COMPONENTS_DIR, { withFileTypes: true });
  const componentRules = {};
  for (const slug of entries.filter((e) => e.isDirectory()).map((e) => e.name).sort()) {
    const raw = await readFile(path.join(COMPONENTS_DIR, slug, "usage.mdx"), "utf8");
    const rules = extractRules(raw.replace(/^---\n[\s\S]*?\n---\n?/, ""));
    if (rules.do.length || rules.dont.length) {
      componentRules[`forge-${slug}`] = rules;
    }
  }
  return componentRules;
}

/** InlineMessage's `title` prop is meaningful content, not styling — keep it as a lead-in. */
function unwrapInlineMessage(node) {
  const titleAttr = getAttr(node, "title");
  const title = typeof titleAttr?.value === "string" ? titleAttr.value : null;
  if (!title) return node.children;
  return [
    { type: "paragraph", children: [{ type: "strong", children: [{ type: "text", value: title }] }] },
    ...node.children,
  ];
}

/**
 * Component pages link to each other with the site's base-path-aware idiom —
 * `<a href={`${import.meta.env.BASE_URL}components/<slug>/<tab>/`}>text</a>` —
 * since this site's `base` config means a plain root-relative link would
 * 404. That JSX is meaningless outside the Astro build, so rewrite it into a
 * relative link between the generated docs themselves. The target file
 * doesn't need to exist yet — `<slug>.md` is deterministic from the
 * component's tag name, same as the source link was written ahead of the
 * page existing.
 */
const INTERNAL_LINK_PATTERN =
  /^`\$\{import\.meta\.env\.BASE_URL\}components\/([a-z0-9-]+)\/[a-z0-9-]+\/?`$/;

function transformInternalLink(node, ctx) {
  const hrefAttr = getAttr(node, "href");
  const raw = hrefAttr?.value && typeof hrefAttr.value === "object" ? hrefAttr.value.value : null;
  const match = raw ? raw.match(INTERNAL_LINK_PATTERN) : null;
  if (!match) return node;
  return { type: "link", url: relativeReference(ctx, `components/${match[1]}.md`), children: node.children };
}

/** Docs site sections that become skill reference folders; any other site path stays a live link. */
const SITE_SECTION_TO_REFERENCE_DIR = { components: "components", designing: "design", developing: "development" };

/** Path from the reference file being written to another file under `references/`. */
function relativeReference(ctx, target) {
  const relative = path.posix.relative(ctx.outDir, target);
  return relative.startsWith(".") ? relative : `./${relative}`;
}

/**
 * Rewrites a root-relative docs site link (`/designing/color/#text`). A link to a page the
 * skill also ships becomes a relative link to that reference file; anything else (tokens,
 * blocks, icons) becomes an absolute link to the live site, since it has no skill equivalent.
 */
export function rewriteSiteLink(url, ctx) {
  const match = url.match(/^\/([a-z-]+)\/(.*?)\/?(#.*)?$/);
  if (!match) return url;
  const [, section, rest, hash = ""] = match;
  const referenceDir = SITE_SECTION_TO_REFERENCE_DIR[section];
  if (!referenceDir || !rest) return `${SITE_URL}${url}`;
  const slug = section === "components" ? rest.split("/")[0] : rest;
  return `${relativeReference(ctx, `${referenceDir}/${slug}.md`)}${hash}`;
}

/**
 * A `<Tabs>` group shows one `<TabItem>` at a time on the site. A text reader needs all of
 * them, so each becomes a heading one level below the section it sits in, followed by its content.
 */
function unwrapTabs(node, ctx) {
  const depth = Math.min((ctx.headingDepth ?? 1) + 1, 6);
  return findChildElements(node, "TabItem").flatMap((item) => {
    const labelAttr = getAttr(item, "label");
    if (typeof labelAttr?.value !== "string" || !labelAttr.value.trim()) {
      const where = `${ctx.file}:${(item.position?.start.line ?? 0) + ctx.lineOffset}`;
      throw new BuildError(`${where}: <TabItem> needs a string label`);
    }
    return [{ type: "heading", depth, children: [{ type: "text", value: labelAttr.value }] }, ...item.children];
  });
}

const LIVE_PREVIEW_ELEMENTS = new Set(["StorybookEmbed", "ComponentHeader", "Header", "AnatomyDemo"]);

/** Post-order dispatcher: recurses into each node's children first, then rewrites or drops
 * recognized JSX. Anything unrecognized passes through untouched — remark-mdx's stringifier
 * round-trips it back to valid JSX text. */
function transformChildren(children, ctx) {
  const out = [];
  for (const child of children) {
    if (child.children) child.children = transformChildren(child.children, ctx);
    if (child.type === "heading") {
      ctx.heading = nodeToPlainText(child.children);
      ctx.headingDepth = child.depth;
    }
    if (child.type === "link") child.url = rewriteSiteLink(child.url, ctx);

    if (isJsxElement(child)) {
      if (LIVE_PREVIEW_ELEMENTS.has(child.name)) continue;
      if (child.name === "Tabs") {
        out.push(...unwrapTabs(child, ctx));
        continue;
      }
      if (child.name === "Example") {
        out.push(exampleToPointer(child, ctx));
        continue;
      }
      if (child.name === "InlineMessage") {
        out.push(...unwrapInlineMessage(child));
        continue;
      }
      if (child.name === "Blockquote" || child.name === "TableGroup") {
        out.push(...child.children);
        continue;
      }
      if (child.name === "Rules") {
        out.push(...buildRulesNodes(child));
        continue;
      }
      if (child.name === "table") {
        const table = buildTableNode(child);
        if (table) out.push(table);
        continue;
      }
      if (child.name === "a") {
        out.push(transformInternalLink(child, ctx));
        continue;
      }
    }
    out.push(child);
  }
  return out;
}

function demoteHeadings(nodes) {
  for (const node of nodes) {
    if (node.type === "heading") node.depth = Math.min(node.depth + 1, 6);
    if (node.children) demoteHeadings(node.children);
  }
}

/** `ctx`: { file, slug (component pages only), outDir (output folder under references/, for relative links), lineOffset (frontmatter lines), examples: [] to collect into }. */
/** Drops headings left with no content before the next heading of the same or higher level, e.g. a section that held only an <AnatomyDemo>. */
function dropEmptySections(nodes) {
  return nodes.filter((node, index) => {
    if (node.type !== "heading") return true;
    const next = nodes[index + 1];
    return next && !(next.type === "heading" && next.depth <= node.depth);
  });
}

function buildCleanTree(body, ctx) {
  const tree = mdxParser.parse(body);
  ctx.heading = null;
  ctx.headingDepth = null;
  tree.children = dropEmptySections(transformChildren(tree.children.filter((node) => node.type !== "mdxjsEsm"), ctx));
  return tree;
}

export function cleanMdxBody(body, ctx) {
  return mdStringifier.stringify(buildCleanTree(body, ctx)).trim();
}

const frontmatterLineCount = (match) => match[0].split("\n").length - 1;

/** Recursively lists `.mdx` files under `dir`, returning slugs relative to `dir` with no extension (e.g. "frameworks/react"). */
async function findMdxFiles(dir, base = dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const slugs = [];
  for (const entry of entries) {
    const entryPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      slugs.push(...(await findMdxFiles(entryPath, base)));
    } else if (entry.isFile() && entry.name.endsWith(".mdx")) {
      slugs.push(path.relative(base, entryPath).replace(/\.mdx$/, "").split(path.sep).join("/"));
    }
  }
  return slugs;
}

async function buildComponentDocs(examples) {
  const entries = await readdir(COMPONENTS_DIR, { withFileTypes: true });
  const slugs = entries.filter((e) => e.isDirectory()).map((e) => e.name);
  await mkdir(OUT_COMPONENTS_DIR, { recursive: true });

  const cemCategories = readCemCategories();
  const components = [];
  for (const slug of slugs) {
    const raw = await readFile(path.join(COMPONENTS_DIR, slug, "usage.mdx"), "utf8");

    const frontmatterMatch = raw.match(/^---\n([\s\S]*?)\n---\n?/);
    if (!frontmatterMatch) {
      console.warn(`Skipping ${slug}: no frontmatter found`);
      continue;
    }
    const frontmatter = parseFrontmatter(frontmatterMatch[1]);
    const body = raw.slice(frontmatterMatch[0].length);
    const cleanedBody = cleanMdxBody(body, {
      file: path.relative(ROOT, path.join(COMPONENTS_DIR, slug, "usage.mdx")),
      slug,
      outDir: "components",
      lineOffset: frontmatterLineCount(frontmatterMatch),
      examples,
    });

    const installationPath = path.join(COMPONENTS_DIR, slug, "installation.mdx");
    const hasInstallationDocs = await access(installationPath).then(() => true, () => false);
    let installationSection = "";
    if (hasInstallationDocs) {
      const installationTree = buildCleanTree(await readFile(installationPath, "utf8"), {
        file: path.relative(ROOT, installationPath),
        slug,
        outDir: "components",
        lineOffset: 0,
        examples,
      });
      demoteHeadings(installationTree.children);
      installationSection = `\n\n## Installation\n\n${mdStringifier.stringify(installationTree).trim()}`;
    }

    const accessibilityPath = path.join(COMPONENTS_DIR, slug, "accessibility.mdx");
    const hasAccessibilityDocs = await access(accessibilityPath).then(() => true, () => false);
    let accessibilitySection = "";
    if (hasAccessibilityDocs) {
      const accessibilityTree = buildCleanTree(await readFile(accessibilityPath, "utf8"), {
        file: path.relative(ROOT, accessibilityPath),
        slug,
        outDir: "components",
        lineOffset: 0,
        examples,
      });
      demoteHeadings(accessibilityTree.children);
      const accessibilityBody = mdStringifier.stringify(accessibilityTree).trim();
      accessibilitySection = `\n\n## Accessibility\n\n${accessibilityBody}`;
    }

    const md = `# ${frontmatter.title}\n\n${frontmatter.description}\n\n${cleanedBody}${installationSection}${accessibilitySection}\n`;
    await writeFile(path.join(OUT_COMPONENTS_DIR, `${slug}.md`), md, "utf8");

    components.push({
      name: slug,
      title: frontmatter.title,
      description: frontmatter.description,
      status: frontmatter.status ?? "stable",
      source: frontmatter.source ?? "core",
      category: cemCategories.get(slug) ?? frontmatter.category,
      storybookId: frontmatter.storybookId,
      figmaUrl: frontmatter.figmaUrl,
      hasAccessibilityDocs,
      docsPath: `components/${slug}.md`,
    });
  }

  components.sort((a, b) => a.name.localeCompare(b.name));
  return components;
}

const EXPERIMENTAL_NOTE =
  "> **Experimental:** this guidance is an early draft and will likely change. Prefer component docs, blocks, and the stable guides where they disagree.";

/** Builds one reference file per guide page in `sourceDir`, written under `references/<outName>/`. */
async function buildGuideDocs(sourceDir, outName, examples) {
  const slugs = await findMdxFiles(sourceDir);
  const guides = [];
  for (const slug of slugs) {
    const raw = await readFile(path.join(sourceDir, `${slug}.mdx`), "utf8");

    const frontmatterMatch = raw.match(/^---\n([\s\S]*?)\n---\n?/);
    if (!frontmatterMatch) {
      console.warn(`Skipping ${path.basename(sourceDir)}/${slug}: no frontmatter found`);
      continue;
    }
    const frontmatter = parseFrontmatter(frontmatterMatch[1]);
    const body = raw.slice(frontmatterMatch[0].length);
    const cleanedBody = cleanMdxBody(body, {
      file: path.relative(ROOT, path.join(sourceDir, `${slug}.mdx`)),
      slug: null,
      outDir: path.posix.dirname(`${outName}/${slug}`),
      lineOffset: frontmatterLineCount(frontmatterMatch),
      examples,
    });

    const status = frontmatter.status ?? "stable";
    const experimentalNote = status === "experimental" ? `${EXPERIMENTAL_NOTE}\n\n` : "";
    const md = `# ${frontmatter.title}\n\n${frontmatter.description}\n\n${experimentalNote}${cleanedBody}\n`;
    const outPath = path.join(OUT_REFERENCES_DIR, outName, `${slug}.md`);
    await mkdir(path.dirname(outPath), { recursive: true });
    await writeFile(outPath, md, "utf8");

    guides.push({
      name: slug,
      title: frontmatter.title,
      description: frontmatter.description,
      status,
      docsPath: `${outName}/${slug}.md`,
    });
  }
  guides.sort((a, b) => a.name.localeCompare(b.name));
  return guides;
}

function replaceBetweenMarkers(template, marker, replacement) {
  const start = `<!-- ${marker}:START -->`;
  const end = `<!-- ${marker}:END -->`;
  const pattern = new RegExp(`${start}[\\s\\S]*?${end}`);
  if (!pattern.test(template)) {
    throw new Error(`Missing ${start} / ${end} markers in ${TEMPLATE_PATH}`);
  }
  return template.replace(pattern, `${start}\n${replacement}\n${end}`);
}

const indexLink = (page) => `[${page.title}](references/${page.docsPath})${page.status === "experimental" ? " (experimental)" : ""}`;

/** One line per category, linking each component page, to keep the always-loaded skill short. */
function buildComponentIndex(components) {
  const byCategory = new Map();
  for (const c of components) {
    const key = c.category ?? "utilities";
    if (!byCategory.has(key)) byCategory.set(key, []);
    byCategory.get(key).push(c);
  }

  return [...byCategory.keys()]
    .sort()
    .map((category) => {
      const items = byCategory.get(category).sort((a, b) => a.title.localeCompare(b.title));
      return `- **${CATEGORY_LABELS[category] ?? category}:** ${items.map(indexLink).join(", ")}`;
    })
    .join("\n");
}

function buildGuideIndex(label, guides) {
  const items = guides.slice().sort((a, b) => a.title.localeCompare(b.title));
  return `- **${label}:** ${items.map(indexLink).join(", ")}`;
}

async function writeSkillMd(components, design, development) {
  const template = await readFile(TEMPLATE_PATH, "utf8");
  let skillMd = replaceBetweenMarkers(template, "COMPONENT-INDEX", buildComponentIndex(components));
  skillMd = replaceBetweenMarkers(skillMd, "DESIGN-INDEX", buildGuideIndex("Design guides", design));
  skillMd = replaceBetweenMarkers(skillMd, "DEVELOPMENT-INDEX", buildGuideIndex("Developer guides", development));
  await writeFile(path.join(OUT_DIR, "SKILL.md"), skillMd, "utf8");
}

const RULES_START_HEADING = "## Top-level rules";
const RULES_END_HEADING = "## References";
const RULES_INTRO = `# Tyler Forge rules and workflow

You build Forge UI with the Forge MCP server. Ground every generation in its tools and the Forge guidance, never in memory. The guidance is generated from the Forge docs site (${SITE_URL}), so it is the source of truth. The index of every guidance page is at ${SITE_SKILL_URL}/manifest.json.`;

/**
 * forge-mcp sends rules.md plus a short footer as its server instructions, and Claude Code cuts
 * instructions off at 4,096 characters. This leaves room for the footer
 * (packages/forge-mcp/templates/guidance/instructions.md, checked by server-instructions.test.ts).
 */
export const RULES_MD_MAX_CHARS = 3850;

/**
 * The rules, workflow and tool list from the skill template, with links made absolute so the
 * text still works when an MCP server sends it as instructions rather than as a file on the site.
 */
export function buildRulesMd(template) {
  const start = template.indexOf(RULES_START_HEADING);
  const end = template.indexOf(RULES_END_HEADING, start);
  if (start === -1 || end === -1) {
    throw new BuildError(`${TEMPLATE_PATH} needs "${RULES_START_HEADING}" followed by "${RULES_END_HEADING}" to build rules.md`);
  }
  const body = template.slice(start, end).trim().replaceAll("](references/", `](${SITE_SKILL_URL}/references/`);
  const rules = `${RULES_INTRO}\n\n${body}\n`;
  if (rules.length > RULES_MD_MAX_CHARS) {
    throw new BuildError(
      `rules.md is ${rules.length} characters, over the ${RULES_MD_MAX_CHARS} budget. MCP clients truncate server instructions past that, so trim the rules in ${TEMPLATE_PATH} (move detail into a reference page).`,
    );
  }
  return rules;
}

/** Relative imports and re-exports (`from './x/index.js'`, `import './x.js'`) in a TypeScript source. */
const RELATIVE_IMPORT_PATTERN = /(?:from|import)\s+["'](\.{1,2}\/[^"']+)["']/g;

/**
 * Component folders under packages/forge/src/lib that the root `@tylertech/forge` entry never
 * imports, so their element is only registered by the `@tylertech/forge/<folder>` subpath.
 * Returns their tag names (`forge-<folder>`), the form the hooks and plan tool check for.
 */
export async function findSubpathOnlyComponents(libDir = FORGE_LIB_DIR) {
  const reached = new Set();
  const queue = [path.join(libDir, "index.ts")];
  while (queue.length) {
    const file = queue.pop();
    if (reached.has(file)) continue;
    reached.add(file);
    const source = await readFile(file, "utf8").catch(() => null);
    if (source === null) continue;
    for (const [, specifier] of source.matchAll(RELATIVE_IMPORT_PATTERN)) {
      queue.push(path.resolve(path.dirname(file), specifier.replace(/\.js$/, ".ts")));
    }
  }
  const reachedFolders = new Set([...reached].map((file) => path.relative(libDir, file).split(path.sep)[0]));

  const tags = [];
  for (const entry of await readdir(libDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || reachedFolders.has(entry.name)) continue;
    const folder = path.join(libDir, entry.name);
    const hasEntry = await access(path.join(folder, "index.ts")).then(() => true, () => false);
    if (!hasEntry) continue;
    const sources = await Promise.all(
      (await readdir(folder)).filter((f) => f.endsWith(".ts")).map((f) => readFile(path.join(folder, f), "utf8")),
    );
    if (sources.some((s) => s.includes(`COMPONENT_NAME_PREFIX}${entry.name}\``))) tags.push(`forge-${entry.name}`);
  }
  if (!tags.length) {
    throw new BuildError(`Found no subpath-only components under ${libDir}; the root entry's import layout may have changed.`);
  }
  return tags.sort();
}

const absoluteDocsUrl = (docsPath) => `${SITE_SKILL_URL}/references/${docsPath}`;

/** llms.txt (https://llmstxt.org): a plain index of the agent-ready markdown, for clients without the MCP server. */
export function buildLlmsTxt({ components, design, development }) {
  const entry = (d) => `- [${d.title}](${absoluteDocsUrl(d.docsPath)}): ${d.description}`;
  const section = (title, items) =>
    `## ${title}\n\n${items
      .slice()
      .sort((a, b) => a.title.localeCompare(b.title))
      .map(entry)
      .join("\n")}`;
  return `${[
    "# Tyler Forge Design System",
    "> Tyler Forge is Tyler Technologies' design system: web components (`@tylertech/forge`), design tokens, and pre-built blocks. Build Forge UI with the Forge MCP server (`@tylertech/forge-mcp`); these pages are the same guidance it serves.",
    `- [Rules and workflow](${SITE_SKILL_URL}/rules.md): the rules that always apply and the step-by-step workflow for building Forge UI.`,
    section("Guides", TEMPLATE_GUIDES),
    section("Components", components),
    section("Design", design),
    section("Development", development),
  ].join("\n\n")}\n`;
}

/** Publishes the references, plus the files the MCP server and hooks read, into the built site. */
async function writeSiteGuidance(index) {
  await access(SITE_DIST_DIR).catch(() => {
    throw new BuildError(`No ${path.relative(ROOT, SITE_DIST_DIR)}/ to publish guidance into; run astro build first.`);
  });
  await rm(SITE_OUT_DIR, { recursive: true, force: true });
  await mkdir(SITE_OUT_DIR, { recursive: true });
  await cp(OUT_REFERENCES_DIR, path.join(SITE_OUT_DIR, "references"), {
    recursive: true,
    filter: (src) => src !== path.join(OUT_REFERENCES_DIR, "manifest.json"),
  });

  const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
  const manifest = { schemaVersion: SITE_SCHEMA_VERSION, baseUrl: `${SITE_SKILL_URL}/references/`, guides: TEMPLATE_GUIDES, ...index };
  const rules = {
    schemaVersion: SITE_SCHEMA_VERSION,
    subpathOnlyComponents: await findSubpathOnlyComponents(),
    componentRules: await collectComponentRules(),
  };

  await writeFile(path.join(SITE_OUT_DIR, "manifest.json"), json(manifest), "utf8");
  await writeFile(path.join(SITE_OUT_DIR, "rules.json"), json(rules), "utf8");
  await writeFile(path.join(SITE_OUT_DIR, "rules.md"), buildRulesMd(await readFile(TEMPLATE_PATH, "utf8")), "utf8");
  await writeFile(path.join(SITE_DIST_DIR, "llms.txt"), buildLlmsTxt(index), "utf8");
}

/** Mirrors get_forge_blocks' lookup: a block matches on `id`, `file`, or `file` minus `.html`. */
export function blockExists(manifest, blockId) {
  return manifest.blocks.some(
    (b) => b.id === blockId || b.file === blockId || b.file === `${blockId}.html`,
  );
}

/**
 * Lists the blocks in `dir` the way the blocks manifest does: every `.html` file whose first
 * comment has an `@block` annotation, with `id` as its path minus `.html`.
 */
export async function readBlockCatalogue(dir = BLOCKS_SRC_DIR) {
  const files = await readdir(dir, { recursive: true });
  const blocks = [];
  for (const file of files.filter((f) => f.endsWith(".html")).sort()) {
    const content = await readFile(path.join(dir, file), "utf8");
    const header = content.match(/<!--([\s\S]*?)-->/)?.[1] ?? "";
    if (!/@block\s+\S/.test(header)) continue;
    const posixPath = file.split(path.sep).join("/");
    blocks.push({ id: posixPath.slice(0, -".html".length), file: posixPath });
  }
  return { blocks };
}

/** Prints the summary + dangling report; returns true when the build should fail. */
function reportExamples(examples, manifest, strict) {
  const byFile = new Map();
  for (const e of examples) byFile.set(e.file, (byFile.get(e.file) ?? 0) + 1);
  console.log(`Converted ${examples.length} <Example>(s) across ${byFile.size} page(s):`);
  for (const [file, count] of [...byFile].sort()) console.log(`  ${count}  ${file}`);

  const dangling = examples.filter((e) => !blockExists(manifest, e.id));
  const fatal = dangling.filter((e) => !e.pending || strict);
  const pending = dangling.filter((e) => e.pending && !strict);
  const fmt = (e) => `  ${e.file}:${e.line}  ${e.id}  — ${e.description}`;

  if (pending.length) {
    console.warn(`\n${pending.length} PENDING block id(s) (derived from the section heading; no blockUrl in the MDX, block not in the catalogue yet):`);
    pending.forEach((e) => console.warn(fmt(e)));
  }
  if (fatal.length) {
    console.error(`\n${fatal.length} DANGLING block id(s) not in blocks/src/blocks:`);
    fatal.forEach((e) => console.error(fmt(e)));
  }
  return fatal.length > 0;
}

async function main() {
  // Rebuild from scratch so a deleted or renamed docs page doesn't leave a stale reference behind.
  if (!OUT_DIR.endsWith(path.join("plugin", "skills", "forge-design"))) {
    throw new BuildError(`Refusing to clear unexpected skill output folder: ${OUT_DIR}`);
  }
  await rm(OUT_DIR, { recursive: true, force: true });
  await mkdir(OUT_REFERENCES_DIR, { recursive: true });
  await cp(TEMPLATE_REFERENCES_DIR, OUT_REFERENCES_DIR, { recursive: true });

  const examples = [];
  const components = await buildComponentDocs(examples);
  const design = await buildGuideDocs(DESIGN_DIR, "design", examples);
  const development = await buildGuideDocs(DEVELOPMENT_DIR, "development", examples);

  const manifest = { components, design, development };
  await writeFile(
    path.join(OUT_REFERENCES_DIR, "manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  );

  await writeSkillMd(components, design, development);

  console.log(
    `Wrote skill bundle (${components.length} component doc(s), ${design.length} design doc(s), ${development.length} development doc(s)) to ${path.relative(ROOT, OUT_DIR)}/`,
  );

  if (process.argv.includes("--site")) {
    await writeSiteGuidance(manifest);
    console.log(`Published guidance to ${path.relative(ROOT, SITE_OUT_DIR)}/ and ${path.relative(ROOT, SITE_DIST_DIR)}/llms.txt`);
  }
  return examples;
}

async function run() {
  try {
    const examples = await main();
    const manifest = await readBlockCatalogue();
    if (reportExamples(examples, manifest, process.argv.includes("--strict"))) process.exitCode = 1;
  } catch (e) {
    if (!(e instanceof BuildError)) throw e;
    console.error(e.message);
    process.exitCode = 1;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) run();
