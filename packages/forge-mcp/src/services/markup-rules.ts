import { ParsedElement } from './markup-parser.js';

/** Design rules from the Forge docs that `validate_markup` enforces on top of the component API checks. */
export type MarkupRuleId =
  | 'icon-import-path'
  | 'subpath-side-effect-import'
  | 'card-title-style'
  | 'typography-as-heading'
  | 'use-forge-component'
  | 'no-inline-style'
  | 'no-internal-class-on-host'
  | 'no-native-table'
  | 'list-item-multi-line'
  | 'typography-role';

export interface MarkupRuleFinding {
  index: number;
  tag: string;
  name: string;
  message: string;
  suggestions?: string[];
}

export interface MarkupRuleContext {
  html: string;
  elements: ParsedElement[];
  subpathOnlyComponents: readonly string[];
}

export interface MarkupRule {
  readonly id: MarkupRuleId;
  /** One-line fix shown once per rule in the validation result. */
  readonly fix: string;
  /** `get_forge_guidance` topic with the full rule. */
  readonly topic: string;
  check(context: MarkupRuleContext): MarkupRuleFinding[];
}

const TYPOGRAPHY_CLASS = /^(?:text-|forge-typography--)(heading|subheading|display|body|label|caption|title|subtitle|headline|overline|button|kbd)(\d*)$/;
const LEGAL_TYPOGRAPHY_ROLES = new Set([
  ...['body1', 'body2', 'body3', 'body4', 'label1', 'label2', 'label3', 'button', 'overline', 'kbd'],
  ...Array.from({ length: 9 }, (_, i) => [`heading${i}`, `subheading${i}`]).flat(),
  ...Array.from({ length: 8 }, (_, i) => `display${i + 1}`)
]);
const CARD_TITLE_LEVEL = 3;
const TITLE_STYLE = /^(?:text-|forge-typography--)(heading|display)(\d)$/;
const NATIVE_HEADING = /^h[1-6]$/;
const CARD_TAGS = new Set(['forge-card']);
const SURFACE_TAGS = new Set([
  'forge-card',
  'forge-structured-card',
  'forge-dialog',
  'forge-drawer',
  'forge-modal-drawer',
  'forge-mini-drawer',
  'forge-bottom-sheet'
]);
const FAKE_SURFACE_CLASS = /^(?!forge-)(?:[a-z0-9]+-)*(card|modal|drawer|sidesheet|dialog)$/;
const INTERNAL_HOST_CLASS = /^forge-(button|card|typography)--/;
const CSS_ONLY_TABLE_CLASS = /^forge-(data-)?table$/;
const BODY_ALLOWED_DECLARATION = /^\s*(?:background(?:-color)?|height|width|margin)\s*:[^;]+$/i;
const BAD_ICON_IMPORT = /(?:from\s*|import\s*\(?\s*)['"](@tylertech\/tyler-icons\/(?:standard|extended|core)[^'"]*)['"]/g;
const FORGE_IMPORT = /(?:from\s*|import\s*\(?\s*)['"]@tylertech\/forge(?:\/[^'"]*)?['"]|@tylertech\/forge@[^/'"\s]+\/index\.js/;
const FAKE_HEADING =
  /<(div|span)\b[^>]*class=["'][^"']*\b(?:forge-typography--(?:body|caption|label)|text-(?:body|caption|label))\d*\b[^"']*["'][^>]*>[^<]{2,80}<\/\1>\s*<(?:div|span|p)\b[^>]*class=["'][^"']*\b(?:forge-typography--body|text-body)/i;

const classesOf = (element: ParsedElement): string[] =>
  element.attributes
    .find(attribute => attribute.name === 'class' || attribute.name === 'className')
    ?.value?.split(/\s+/)
    .filter(Boolean) ?? [];

const attributeValue = (element: ParsedElement, name: string): string | undefined => element.attributes.find(attribute => attribute.name === name)?.value;

const ancestors = (element: ParsedElement): ParsedElement[] => {
  const result: ParsedElement[] = [];
  for (let parent = element.parent; parent; parent = parent.parent) {
    result.push(parent);
  }
  return result;
};

const isInside = (element: ParsedElement, tags: Set<string>): boolean => ancestors(element).some(ancestor => tags.has(ancestor.tag));

const contains = (container: ParsedElement, elements: ParsedElement[], tags: Set<string>): boolean =>
  elements.some(element => tags.has(element.tag) && ancestors(element).includes(container));

/** Nearest enclosing card, unless a dialog or drawer opened inside it owns the element. */
function enclosingCard(element: ParsedElement): ParsedElement | undefined {
  for (const ancestor of ancestors(element)) {
    if (CARD_TAGS.has(ancestor.tag)) {
      return ancestor;
    }
    if (SURFACE_TAGS.has(ancestor.tag)) {
      return undefined;
    }
  }
  return undefined;
}

const iconImportPath: MarkupRule = {
  id: 'icon-import-path',
  fix: "Import icons from the package root: import { tylIconName } from '@tylertech/tyler-icons'. The /standard, /extended and /core subpaths don't exist.",
  topic: 'components/icon',
  check: ({ html }) =>
    [...html.matchAll(BAD_ICON_IMPORT)].map(match => ({
      index: match.index,
      tag: 'script',
      name: match[1],
      message: `Icon import from "${match[1]}".`
    }))
};

const subpathSideEffectImport: MarkupRule = {
  id: 'subpath-side-effect-import',
  fix: "Add a side-effect import for each listed component, e.g. import '@tylertech/forge/app-layout' (or its <component>/index.js CDN script). The root @tylertech/forge import doesn't register them.",
  topic: 'development/installation',
  check: ({ html, elements, subpathOnlyComponents }) => {
    if (!FORGE_IMPORT.test(html)) {
      return [];
    }
    const findings: MarkupRuleFinding[] = [];
    for (const tag of subpathOnlyComponents) {
      const first = elements.find(element => element.tag === tag);
      const subpath = tag.replace(/^forge-/, '');
      const imported = new RegExp(`['"]@tylertech/forge/${subpath}['"]|@tylertech/forge@[^/'"\\s]+/${subpath}/index\\.js`).test(html);
      if (first && !imported) {
        findings.push({ index: first.index, tag, name: tag, message: `Missing import '@tylertech/forge/${subpath}';` });
      }
    }
    return findings;
  }
};

const cardTitleStyle: MarkupRule = {
  id: 'card-title-style',
  fix: 'Style card titles text-heading3. text-heading4 is the page and dialog title style, so a card never holds a page-level heading. Keep the h1–h6 element that fits the page outline.',
  topic: 'design/typography',
  check: ({ elements }) =>
    elements.flatMap(element => {
      const card = enclosingCard(element);
      if (!card) {
        return [];
      }
      const isTitle = NATIVE_HEADING.test(element.tag) || attributeValue(element, 'slot') === 'start' || element.parent?.tag === 'forge-toolbar';
      const style = classesOf(element)
        .map(name => TITLE_STYLE.exec(name))
        .find(match => match && (match[1] === 'display' || Number(match[2]) > CARD_TITLE_LEVEL));
      if (!isTitle || !style) {
        return [];
      }
      return [
        { index: element.index, tag: element.tag, name: style[0], message: `Title inside <forge-card> is styled ${style[0]}.`, suggestions: ['text-heading3'] }
      ];
    })
};

const typographyAsHeading: MarkupRule = {
  id: 'typography-as-heading',
  fix: 'Put the card title in a forge-toolbar header (slot="header" of forge-scaffold) as an h1–h6 styled text-heading3, not a body, label or caption class. See the forge-card blocks.',
  topic: 'anti-patterns',
  check: ({ html, elements }) =>
    elements
      .filter(element => CARD_TAGS.has(element.tag))
      .flatMap(card => {
        const inner = html.slice(card.contentStart, card.contentEnd);
        const match = FAKE_HEADING.exec(inner);
        return match
          ? [
              {
                index: card.contentStart + match.index,
                tag: match[1].toLowerCase(),
                name: 'class',
                message: 'Typography class used as a heading inside <forge-card>.'
              }
            ]
          : [];
      })
};

const useForgeComponent: MarkupRule = {
  id: 'use-forge-component',
  fix: 'Use the Forge component (forge-dialog, forge-card, forge-drawer or forge-modal-drawer) instead of a styled <div>.',
  topic: 'anti-patterns',
  check: ({ elements }) =>
    elements.flatMap(element => {
      if (element.tag !== 'div') {
        return [];
      }
      const classes = classesOf(element);
      const role = attributeValue(element, 'role');
      if ((role === 'dialog' || role === 'alertdialog') && !classes.includes('forge-dialog')) {
        return [{ index: element.index, tag: 'div', name: 'role', message: `<div role="${role}">: use <forge-dialog>.` }];
      }
      const fake = classes.find(name => FAKE_SURFACE_CLASS.test(name));
      if (!fake || isInside(element, SURFACE_TAGS) || contains(element, elements, SURFACE_TAGS)) {
        return [];
      }
      return [{ index: element.index, tag: 'div', name: fake, message: `<div class="${fake}"> imitates a Forge component.` }];
    })
};

const isAllowedBodyStyle = (style: string): boolean =>
  style
    .split(';')
    .filter(declaration => declaration.trim())
    .every(declaration => BODY_ALLOWED_DECLARATION.test(declaration));

const noInlineStyle: MarkupRule = {
  id: 'no-inline-style',
  fix: 'Move the styles into a stylesheet class that uses Forge tokens (var(--forge-spacing-*), var(--forge-theme-*)); component --forge-* overrides go in that class too.',
  topic: 'design/spacing',
  check: ({ elements }) =>
    elements.flatMap(element => {
      const style = element.attributes.find(attribute => attribute.name === 'style');
      if (!style?.value?.trim() || element.tag === 'svg' || isInside(element, new Set(['svg']))) {
        return [];
      }
      if (element.tag === 'body' && isAllowedBodyStyle(style.value)) {
        return [];
      }
      return [{ index: style.index, tag: element.tag, name: 'style', message: `Inline style on <${element.tag}>: "${style.value.trim()}".` }];
    })
};

const noInternalClassOnHost: MarkupRule = {
  id: 'no-internal-class-on-host',
  fix: "Remove the class. Forge components render in shadow DOM, so their internal classes have no effect on the host; use the component's attributes, slots or --forge-* properties.",
  topic: 'anti-patterns',
  check: ({ elements }) =>
    elements.flatMap(element => {
      if (!element.tag.startsWith('forge-')) {
        return [];
      }
      const internal = classesOf(element).filter(name => INTERNAL_HOST_CLASS.test(name));
      return internal.length
        ? [{ index: element.index, tag: element.tag, name: internal.join(' '), message: `<${element.tag} class="${internal.join(' ')}">.` }]
        : [];
    })
};

const noNativeTable: MarkupRule = {
  id: 'no-native-table',
  fix: 'Use <forge-table> (with <forge-paginator> for paging), or the CSS-only table classes (class="forge-data-table") for static content.',
  topic: 'components/table',
  check: ({ elements }) =>
    elements.flatMap(element => {
      if (element.tag !== 'table' || classesOf(element).some(name => CSS_ONLY_TABLE_CLASS.test(name)) || isInside(element, new Set(['forge-table']))) {
        return [];
      }
      return [{ index: element.index, tag: 'table', name: 'table', message: 'Hand-rolled <table>.' }];
    })
};

const LIST_ITEM_HEIGHT_ATTRIBUTES = new Set(['twoline', 'threeline', 'wrap']);
const BLOCK_CONTAINER_TAGS = new Set(['div', 'p', 'section', 'article', 'ul', 'ol', 'dl', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']);

/** `two-line`, `[two-line]`, `[attr.two-line]` and `[twoLine]` all name the same attribute. */
const normalizeAttributeName = (name: string): string =>
  name
    .replace(/^\[(?:attr\.)?/, '')
    .replace(/\]$/, '')
    .replace(/-/g, '')
    .toLowerCase();

const setsListItemHeight = (element: ParsedElement): boolean =>
  element.attributes.some(attribute => LIST_ITEM_HEIGHT_ATTRIBUTES.has(normalizeAttributeName(attribute.name)));

const childrenOf = (element: ParsedElement, elements: ParsedElement[]): ParsedElement[] => elements.filter(candidate => candidate.parent === element);

const listItemMultiLine: MarkupRule = {
  id: 'list-item-multi-line',
  fix: 'A list item is one line tall. For a title plus supporting lines, set two-line or three-line on the item (or its forge-list) and put the extra lines in slot="secondary-text" and slot="tertiary-text". Use wrap for text of unknown length.',
  topic: 'components/list',
  check: ({ elements }) =>
    elements.flatMap(element => {
      if (element.tag !== 'forge-list-item' || setsListItemHeight(element)) {
        return [];
      }
      const list = ancestors(element).find(ancestor => ancestor.tag === 'forge-list');
      if (list && setsListItemHeight(list)) {
        return [];
      }
      const defaultSlotChildren = childrenOf(element, elements).filter(
        child => !attributeValue(child, 'slot') && !child.attributes.some(attribute => attribute.name === 'slot')
      );
      const stacksContent =
        defaultSlotChildren.filter(child => BLOCK_CONTAINER_TAGS.has(child.tag)).length > 1 ||
        defaultSlotChildren.some(
          child =>
            BLOCK_CONTAINER_TAGS.has(child.tag) &&
            childrenOf(child, elements).filter(grandchild => BLOCK_CONTAINER_TAGS.has(grandchild.tag) || grandchild.tag === 'span').length > 1
        );
      return stacksContent
        ? [
            {
              index: element.index,
              tag: 'forge-list-item',
              name: 'two-line',
              message:
                '<forge-list-item> stacks several lines of content but is not two-line, three-line or wrap, so the row stays one line tall and the content overlaps its neighbors.'
            }
          ]
        : [];
    })
};

function suggestRole(family: string): string[] {
  const aliases: Record<string, string[]> = {
    caption: ['text-label3', 'text-body4'],
    title: ['text-heading4', 'text-heading3'],
    headline: ['text-heading4'],
    subtitle: ['text-subheading2']
  };
  return aliases[family] ?? [...LEGAL_TYPOGRAPHY_ROLES].filter(role => role.startsWith(family) && role !== family).map(role => `text-${role}`);
}

const typographyRole: MarkupRule = {
  id: 'typography-role',
  fix: 'Use a Forge typography style: heading0–8, subheading0–8, display1–8, body1–4, label1–3, button, overline or kbd (as text-* or forge-typography--*).',
  topic: 'design/typography',
  check: ({ elements }) =>
    elements.flatMap(element =>
      classesOf(element).flatMap(name => {
        const match = TYPOGRAPHY_CLASS.exec(name);
        if (!match || LEGAL_TYPOGRAPHY_ROLES.has(`${match[1]}${match[2]}`)) {
          return [];
        }
        return [
          {
            index: element.index,
            tag: element.tag,
            name,
            message: `"${name}" is not a Forge typography style.`,
            suggestions: suggestRole(match[1]).slice(0, 3)
          }
        ];
      })
    )
};

export const MARKUP_RULES: readonly MarkupRule[] = [
  iconImportPath,
  subpathSideEffectImport,
  cardTitleStyle,
  typographyAsHeading,
  useForgeComponent,
  noInlineStyle,
  noInternalClassOnHost,
  noNativeTable,
  listItemMultiLine,
  typographyRole
];
