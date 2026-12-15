const ALIAS_NAME = /^[A-Z][A-Za-z0-9_]*$/;
const LITERAL_UNION_MEMBER = /^('[^'|]*'|"[^"|]*"|-?\d+(\.\d+)?|true|false|null|undefined|string|number|boolean)$/;

/**
 * This plugin keeps a `parsedType` only when it expands a type into a union of literals (e.g.
 * `StepperLayoutMode` -> `'fixed' | 'clustered'`). Object, function and class types expand into
 * unreadable structures, so those fall back to `type`.
 *
 * The type parser only reads class declarations, so members declared in mixins have no `parsedType`.
 * Those reuse the expansion of the same type alias name from elsewhere in the manifest, when that
 * name has exactly one expansion.
 *
 * Must run after the type parser and before any plugin that reads `parsedType`.
 */
export default function forgeLiteralParsedTypesPlugin({ propertyName = 'parsedType' } = {}) {
  return {
    name: 'FORGE - LITERAL-PARSED-TYPES',
    packageLinkPhase({ customElementsManifest }) {
      const typedNodes = collectTypedNodes(customElementsManifest, propertyName);
      const expansions = new Map();

      for (const node of typedNodes) {
        const parsedText = node[propertyName]?.text;
        if (!parsedText) {
          continue;
        }
        if (!isUsefulLiteralUnion(parsedText, node.type?.text)) {
          delete node[propertyName];
          continue;
        }
        const typeText = node.type?.text;
        if (ALIAS_NAME.test(typeText ?? '')) {
          expansions.set(typeText, (expansions.get(typeText) ?? new Set()).add(parsedText));
        }
      }

      for (const node of typedNodes) {
        const candidates = expansions.get(node.type?.text);
        if (!node[propertyName] && candidates?.size === 1) {
          node[propertyName] = { text: [...candidates][0] };
        }
      }
    }
  };
}

function collectTypedNodes(root, propertyName) {
  const nodes = [];
  const visit = node => {
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }
    if (!node || typeof node !== 'object') {
      return;
    }
    if (node[propertyName] || typeof node.type?.text === 'string') {
      nodes.push(node);
    }
    Object.values(node).forEach(visit);
  };
  visit(root);
  return nodes;
}

function isUsefulLiteralUnion(parsedText, typeText) {
  if (parsedText === typeText) {
    return false;
  }
  const members = parsedText.split('|').map(member => member.trim());
  return members.every(member => LITERAL_UNION_MEMBER.test(member)) && members.some(member => /^['"]/.test(member));
}
