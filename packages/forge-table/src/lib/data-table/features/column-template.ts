const BINDING_ATTRIBUTE = 'data-bind';
const BINDING_SEPARATOR = ';';
const TARGET_SEPARATOR = ':';
const PATH_SEPARATOR = '.';
const TEXT_TARGET = 'text';
const PROPERTY_PREFIX = '.';
const INTERPOLATION_PATTERN = /\{\{\s*([^{}]+?)\s*\}\}/g;
export const CELL_VALUE_PATH = '$value';
export const ROW_ID_PATH = '$rowId';
export const ROW_INDEX_PATH = '$index';

const appliedValues = new WeakMap<Element, Map<string, unknown>>();

export interface ColumnTemplateData {
  readonly original: unknown;
  readonly value: unknown;
  readonly rowId: string;
  readonly index: number;
}

interface Binding {
  readonly target: string;
  readonly path: string;
}

/**
 * Clones the content of a column template for one cell. It is imported into the document, so custom elements in it are upgraded before their properties are bound.
 */
export function cloneColumnTemplate(template: HTMLTemplateElement): DocumentFragment {
  return document.importNode(template.content, true);
}

/**
 * Sets what the `data-bind` attributes inside `root` ask for: `text:<path>`, `.<property>:<path>` or `<attribute>:<path>`, separated by `;`. A path walks the row's
 * data, and `$value`, `$rowId` and `$index` are the value of the cell and the id and index of its row. A path with `{{ <path> }}` in it is a string with those
 * paths filled in. An attribute is removed for `null`, `undefined` and `false`, and is empty for `true`.
 *
 * A binding is only applied when what it resolves to is different from what it last applied to that element, so what a user changed in between is kept until the
 * row's data changes.
 */
export function applyColumnTemplateBindings(root: ParentNode, data: ColumnTemplateData): void {
  root.querySelectorAll(`[${BINDING_ATTRIBUTE}]`).forEach(element => {
    parseBindings(element.getAttribute(BINDING_ATTRIBUTE) ?? '').forEach(({ target, path }) => applyBinding(element, target, resolveBinding(path, data)));
  });
}

function parseBindings(value: string): Binding[] {
  return value
    .split(BINDING_SEPARATOR)
    .map(entry => entry.trim())
    .filter(Boolean)
    .flatMap(entry => {
      const separatorIndex = entry.indexOf(TARGET_SEPARATOR);
      if (separatorIndex < 1) {
        return [];
      }
      return [{ target: entry.slice(0, separatorIndex).trim(), path: entry.slice(separatorIndex + 1).trim() }];
    });
}

function resolveBinding(path: string, data: ColumnTemplateData): unknown {
  if (!path.includes('{{')) {
    return resolvePath(path, data);
  }
  return path.replace(INTERPOLATION_PATTERN, (_, expression: string) => {
    const value = resolvePath(expression, data);
    return value === null || value === undefined ? '' : String(value);
  });
}

function resolvePath(path: string, { original, value, rowId, index }: ColumnTemplateData): unknown {
  switch (path) {
    case CELL_VALUE_PATH:
      return value;
    case ROW_ID_PATH:
      return rowId;
    case ROW_INDEX_PATH:
      return index;
    default:
      return path.split(PATH_SEPARATOR).reduce<unknown>((current, key) => (current as Record<string, unknown> | null | undefined)?.[key], original);
  }
}

function applyBinding(element: Element, target: string, value: unknown): void {
  const applied = appliedValues.get(element) ?? new Map<string, unknown>();
  appliedValues.set(element, applied);
  if (applied.has(target) && Object.is(applied.get(target), value)) {
    return;
  }
  applied.set(target, value);

  if (target === TEXT_TARGET) {
    element.textContent = value === null || value === undefined ? '' : String(value);
  } else if (target.startsWith(PROPERTY_PREFIX)) {
    (element as unknown as Record<string, unknown>)[target.slice(PROPERTY_PREFIX.length)] = value;
  } else if (value === null || value === undefined || value === false) {
    element.removeAttribute(target);
  } else {
    element.setAttribute(target, value === true ? '' : String(value));
  }
}
