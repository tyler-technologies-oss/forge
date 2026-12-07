/**
 * Component API data auto-generated from Custom Elements Manifest (CEM).
 *
 * The CEMs are read at build time from @tylertech/forge and
 * @tylertech/forge-rich-text-editor and transformed into a documentation-friendly
 * format. No manual API data maintenance required.
 */

import forgeCem from "@tylertech/forge/custom-elements.json";
import richTextEditorCem from "@tylertech/forge-rich-text-editor/custom-elements.json";
import { categoryIds, isCategory, type Category } from "./component-categories";

// ============================================================================
// Public API Types (used by documentation components)
// ============================================================================

export interface ComponentAttribute {
  name: string;
  type: string;
  /** The values a type alias allows, e.g. `StepperLayoutMode` → `fixed`, `clustered`. */
  values?: string[];
  description: string;
  default?: string;
}

export interface ComponentProperty {
  name: string;
  type: string;
  values?: string[];
  description: string;
  default?: string;
}

/**
 * Merged view of a component's JS property and its matching HTML attribute.
 * Pairing is by kebab↔camel case: `fullWidth` ↔ `full-width`. A property
 * with no matching attribute (e.g. `form`) still appears here with `attribute`
 * undefined — the UI renders those cells as an em-dash.
 */
export interface ComponentPropAttr {
  property?: string;
  attribute?: string;
  type: string;
  values?: string[];
  description: string;
  default?: string;
}

export interface ComponentEvent {
  name: string;
  type: string;
  description: string;
}

export interface ComponentSlot {
  name: string;
  description: string;
}

export interface ComponentCssPart {
  name: string;
  description: string;
}

export interface ComponentCssProperty {
  name: string;
  description: string;
}

export interface ComponentMethod {
  name: string;
  description: string;
  parameters?: string;
  returnType?: string;
}

export interface ComponentApi {
  tagName: string;
  summary?: string;
  /** From the `@category` tag in the component's class JSDoc. */
  category?: Category;
  /**
   * The module specifier that side-effect-imports the component, rendered as
   * the API tab's import snippet: `@tylertech/forge/button`, or
   * `@tylertech/forge-rich-text-editor/features` for a rich text editor feature.
   */
  importPath?: string;
  attributes?: ComponentAttribute[];
  properties?: ComponentProperty[];
  propsAndAttrs?: ComponentPropAttr[];
  events?: ComponentEvent[];
  slots?: ComponentSlot[];
  cssParts?: ComponentCssPart[];
  cssProperties?: ComponentCssProperty[];
  methods?: ComponentMethod[];
}

// ============================================================================
// CEM Types (internal, matches Custom Elements Manifest schema)
// ============================================================================

interface CemType {
  text: string;
}

interface CemMember {
  kind: string;
  name: string;
  type?: CemType;
  /** The type with its aliases expanded, set when it's a union of literals. */
  parsedType?: CemType;
  description?: string;
  default?: string;
  privacy?: string;
  return?: { type: { text: string } };
  parameters?: Array<{ name: string; type?: { text: string } }>;
}

interface CemDeclaration {
  kind: string;
  name: string;
  tagName?: string;
  summary?: string;
  category?: { name: string };
  members?: CemMember[];
  events?: Array<{ name: string; type?: { text: string }; description?: string }>;
  attributes?: Array<{
    name: string;
    type?: CemType;
    parsedType?: CemType;
    description?: string;
    default?: string;
  }>;
  slots?: Array<{ name: string; description?: string }>;
  cssParts?: Array<{ name: string; description?: string }>;
  cssProperties?: Array<{ name: string; description?: string }>;
}

interface CustomElementsManifest {
  modules: Array<{
    path: string;
    declarations?: CemDeclaration[];
  }>;
}

// ============================================================================
// CEM Transformation
// ============================================================================

/** Filters out private members (prefixed with # or _, or marked private) */
function isPublicMember(member: CemMember): boolean {
  return (
    member.privacy !== "private" &&
    !member.name.startsWith("#") &&
    !member.name.startsWith("_")
  );
}

const NULLISH_TYPE = /^(undefined|null)$/;
const QUOTED_LITERAL = /^(['"])(.*)\1$/;
const OTHER_LITERAL = /^(true|false|-?\d+(\.\d+)?)$/;
const MIN_VALUES = 2;

/**
 * The values to list for a type, from the CEM's `parsedType`:
 * `'fixed' | 'clustered' | undefined` → `["fixed", "clustered"]`. A type that
 * also allows any string or number has no fixed list, so it gets none.
 */
function literalValues(parsedType: CemType | undefined): string[] | undefined {
  if (!parsedType) {
    return undefined;
  }
  const values: string[] = [];
  for (const member of parsedType.text.split("|").map((m) => m.trim())) {
    if (NULLISH_TYPE.test(member)) {
      continue;
    }
    const quoted = member.match(QUOTED_LITERAL);
    if (!quoted && !OTHER_LITERAL.test(member)) {
      return undefined;
    }
    values.push(quoted?.[2] ?? member);
  }
  return values.length >= MIN_VALUES ? values : undefined;
}

/** `fullWidth` → `full-width` */
function camelToKebab(name: string): string {
  return name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

/**
 * Merge a component's properties and attributes into a single row per field.
 *
 * The CEM ships attributes without an explicit fieldName back-reference, so
 * we pair by name: first the kebab conversion of the property (`fullWidth` →
 * `full-width`, covers ~660 of Forge's ~670 pairs), then the raw name as a
 * fallback (covers the ~7 fields like `externalType` whose attribute is
 * literally `externaltype`, all lowercased). Attributes with no matching
 * property (e.g. `aria-label`, `no-padding`) still appear as attribute-only
 * rows so nothing is dropped from the docs.
 *
 * Attribute-level description/type/default wins when both sides have them —
 * the manifest treats attributes as the authoritative surface.
 */
function mergePropsAndAttrs(
  properties: ComponentProperty[] | undefined,
  attributes: ComponentAttribute[] | undefined
): ComponentPropAttr[] {
  const attrByKey = new Map<string, ComponentAttribute>();
  for (const a of attributes ?? []) attrByKey.set(a.name, a);

  const seenAttrs = new Set<string>();
  const rows: ComponentPropAttr[] = [];

  for (const prop of properties ?? []) {
    const kebab = camelToKebab(prop.name);
    const attr = attrByKey.get(kebab) ?? attrByKey.get(prop.name);
    if (attr) seenAttrs.add(attr.name);

    rows.push({
      property: prop.name,
      attribute: attr?.name,
      type: attr?.type ?? prop.type,
      values: attr?.values ?? prop.values,
      description: attr?.description || prop.description,
      default: attr?.default ?? prop.default,
    });
  }

  for (const attr of attributes ?? []) {
    if (seenAttrs.has(attr.name)) continue;
    rows.push({
      attribute: attr.name,
      type: attr.type,
      values: attr.values,
      description: attr.description,
      default: attr.default,
    });
  }

  return rows;
}

/**
 * Extract the import subpath from a CEM module path.
 * `src/lib/button/button.ts` → `"button"`
 * `src/lib/select/select/select.ts` → `"select"`
 */
function extractImportSubpath(modulePath: string | undefined): string | undefined {
  if (!modulePath) return undefined;
  const match = modulePath.match(/^src\/lib\/([^/]+)\//);
  return match?.[1];
}

interface CemSource {
  cem: CustomElementsManifest;
  /** Maps a CEM module path to the specifier that registers its element. */
  importPath: (modulePath: string) => string | undefined;
}

const RICH_TEXT_EDITOR_PACKAGE = "@tylertech/forge-rich-text-editor";

const CEM_SOURCES: CemSource[] = [
  {
    cem: forgeCem as CustomElementsManifest,
    importPath: (modulePath) => {
      const subpath = extractImportSubpath(modulePath);
      return subpath ? `@tylertech/forge/${subpath}` : undefined;
    },
  },
  {
    // The core elements register from the package root, and the `forge-rte-*`
    // tools from `/features`.
    cem: richTextEditorCem as CustomElementsManifest,
    importPath: (modulePath) =>
      modulePath.startsWith("src/lib/features/")
        ? `${RICH_TEXT_EDITOR_PACKAGE}/features`
        : RICH_TEXT_EDITOR_PACKAGE,
  },
];

function parseCategory(declaration: CemDeclaration): Category | undefined {
  const name = declaration.category?.name.trim();
  if (!name) {
    return undefined;
  }
  if (!isCategory(name)) {
    throw new Error(
      `<${declaration.tagName}> has an unknown @category "${name}". Use one of: ${categoryIds.join(", ")}`
    );
  }
  return name;
}

/** Transforms a CEM declaration into our ComponentApi format */
function transformCemToApi(
  declaration: CemDeclaration,
  importPath?: string
): ComponentApi {
  const api: ComponentApi = {
    tagName: declaration.tagName!,
    summary: declaration.summary,
    category: parseCategory(declaration),
    importPath,
  };

  if (declaration.attributes?.length) {
    api.attributes = declaration.attributes.map((attr) => ({
      name: attr.name,
      type: attr.type?.text ?? "unknown",
      values: literalValues(attr.parsedType),
      description: attr.description ?? "",
      default: attr.default,
    }));
  }

  if (declaration.members?.length) {
    const publicFields = declaration.members.filter(
      (m) => m.kind === "field" && isPublicMember(m)
    );
    if (publicFields.length) {
      api.properties = publicFields.map((prop) => ({
        name: prop.name,
        type: prop.type?.text ?? "unknown",
        values: literalValues(prop.parsedType),
        description: prop.description ?? "",
        default: prop.default,
      }));
    }

    const publicMethods = declaration.members.filter(
      (m) => m.kind === "method" && isPublicMember(m)
    );
    if (publicMethods.length) {
      api.methods = publicMethods.map((method) => ({
        name: method.parameters?.length
          ? `${method.name}(${method.parameters.map((p) => p.name).join(", ")})`
          : `${method.name}()`,
        description: method.description ?? "",
        parameters: method.parameters
          ?.map((p) => `${p.name}: ${p.type?.text ?? "unknown"}`)
          .join(", "),
        returnType: method.return?.type?.text,
      }));
    }
  }

  if (declaration.events?.length) {
    api.events = declaration.events.map((event) => ({
      name: event.name,
      type: event.type?.text ?? "CustomEvent",
      description: event.description ?? "",
    }));
  }

  if (declaration.slots?.length) {
    api.slots = declaration.slots.map((slot) => ({
      name: slot.name || "",
      description: slot.description ?? "",
    }));
  }

  if (declaration.cssParts?.length) {
    api.cssParts = declaration.cssParts.map((part) => ({
      name: part.name,
      description: part.description ?? "",
    }));
  }

  if (declaration.cssProperties?.length) {
    api.cssProperties = declaration.cssProperties.map((prop) => ({
      name: prop.name,
      description: prop.description ?? "",
    }));
  }

  if (api.properties?.length || api.attributes?.length) {
    api.propsAndAttrs = mergePropsAndAttrs(api.properties, api.attributes);
  }

  return api;
}

/** Builds a slug-keyed map of all component APIs from the CEMs */
function buildComponentApis(): Record<string, ComponentApi> {
  const apis: Record<string, ComponentApi> = {};

  for (const { cem, importPath } of CEM_SOURCES) {
    for (const module of cem.modules) {
      if (!module.declarations) continue;

      for (const declaration of module.declarations) {
        if (declaration.tagName && declaration.kind === "class") {
          const slug = declaration.tagName.replace("forge-", "");
          if (apis[slug]) {
            throw new Error(`Two packages declare <${declaration.tagName}>`);
          }
          apis[slug] = transformCemToApi(declaration, importPath(module.path));
        }
      }
    }
  }

  return apis;
}

// Build once at module load (executed at build time in Astro)
const componentApis = buildComponentApis();

// ============================================================================
// Public API
// ============================================================================

export function getComponentApi(slug: string): ComponentApi | undefined {
  return componentApis[slug];
}

/**
 * The category a component is listed under, from its `@category` JSDoc tag. A page
 * with no element of the same name falls back to its `category` frontmatter.
 */
export function getComponentCategory(slug: string, fallback?: Category): Category {
  const category = componentApis[slug]?.category ?? fallback;
  if (!category) {
    throw new Error(
      `"${slug}" has no category. Add \`@category <name>\` to its class JSDoc, or set \`category\` in its usage.mdx frontmatter.`
    );
  }
  return category;
}

export function getAllComponentApis(): Record<string, ComponentApi> {
  return componentApis;
}

export function getComponentTagNames(): string[] {
  return Object.values(componentApis).map((api) => api.tagName);
}

// ============================================================================
// Display Labels
// ============================================================================

export { categories, categoryIds, type Category } from "./component-categories";

export const sourceLabels = {
  core: "Core",
  block: "Block",
} as const;

export const statusLabels = {
  stable: "Stable",
  beta: "Beta",
  deprecated: "Deprecated",
  planned: "Planned",
} as const;

export type Source = keyof typeof sourceLabels;
export type Status = keyof typeof statusLabels;
