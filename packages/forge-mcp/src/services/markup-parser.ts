export interface ParsedAttribute {
  name: string;
  value?: string;
  index: number;
}

export interface ParsedElement {
  tag: string;
  index: number;
  attributes: ParsedAttribute[];
  parent?: ParsedElement;
  /** Offset just after the opening tag. */
  contentStart: number;
  /** Offset of the closing tag, or of the end of the markup when it is never closed. Equals contentStart for void elements. */
  contentEnd: number;
}

const VOID_ELEMENTS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW_TEXT_ELEMENTS = new Set(['script', 'style']);
const OPEN_TAG = /<([A-Za-z][\w:.-]*)/y;
const CLOSE_TAG = /<\/([A-Za-z][\w:.-]*)\s*>/y;
const WHITESPACE = /\s/;
const ATTRIBUTE_NAME_START = /[A-Za-z_@:.?*#[(]/;

function skipWhitespace(html: string, position: number): number {
  let p = position;
  while (p < html.length && WHITESPACE.test(html[p])) {
    p++;
  }
  return p;
}

function readUnquotedValue(html: string, start: number): number {
  let p = start;
  let depth = 0;
  while (p < html.length) {
    const char = html[p];
    if (char === '{') {
      depth++;
    } else if (char === '}') {
      depth = Math.max(0, depth - 1);
    } else if (depth === 0 && (WHITESPACE.test(char) || char === '>')) {
      break;
    }
    p++;
  }
  return p;
}

function parseAttributes(html: string, start: number): { attributes: ParsedAttribute[]; end: number; selfClosing: boolean } {
  const attributes: ParsedAttribute[] = [];
  let p = start;

  while (p < html.length) {
    p = skipWhitespace(html, p);
    if (html[p] === '>') {
      return { attributes, end: p + 1, selfClosing: false };
    }
    if (html[p] === '/' && html[p + 1] === '>') {
      return { attributes, end: p + 2, selfClosing: true };
    }

    const nameStart = p;
    while (p < html.length && !WHITESPACE.test(html[p]) && html[p] !== '=' && html[p] !== '>' && !(html[p] === '/' && html[p + 1] === '>')) {
      p++;
    }
    const name = html.slice(nameStart, p);
    if (p === nameStart) {
      p++;
      continue;
    }

    let value: string | undefined;
    const afterName = skipWhitespace(html, p);
    if (html[afterName] === '=') {
      p = skipWhitespace(html, afterName + 1);
      const quote = html[p];
      if (quote === '"' || quote === "'") {
        const close = html.indexOf(quote, p + 1);
        const valueEnd = close === -1 ? html.length : close;
        value = html.slice(p + 1, valueEnd);
        p = valueEnd + 1;
      } else {
        const valueEnd = readUnquotedValue(html, p);
        value = html.slice(p, valueEnd);
        p = valueEnd;
      }
    }

    if (ATTRIBUTE_NAME_START.test(name[0])) {
      attributes.push({ name, value, index: nameStart });
    }
  }

  return { attributes, end: html.length, selfClosing: false };
}

/**
 * Tolerant HTML scanner for markup fragments. It understands plain HTML plus Angular, Vue, Lit and Svelte
 * attribute syntax, and reports each element with its attributes and nearest enclosing element.
 */
export function parseMarkup(html: string): ParsedElement[] {
  const elements: ParsedElement[] = [];
  const stack: ParsedElement[] = [];
  let i = 0;

  while (i < html.length) {
    const lt = html.indexOf('<', i);
    if (lt === -1) {
      break;
    }

    if (html.startsWith('<!--', lt)) {
      const commentEnd = html.indexOf('-->', lt + 4);
      i = commentEnd === -1 ? html.length : commentEnd + 3;
      continue;
    }

    if (html[lt + 1] === '/') {
      CLOSE_TAG.lastIndex = lt;
      const close = CLOSE_TAG.exec(html);
      i = close ? lt + close[0].length : lt + 2;
      if (close) {
        const name = close[1].toLowerCase();
        const matchIndex = stack.map(e => e.tag).lastIndexOf(name);
        if (matchIndex !== -1) {
          stack.slice(matchIndex).forEach(unclosed => (unclosed.contentEnd = lt));
          stack.length = matchIndex;
        }
      }
      continue;
    }

    OPEN_TAG.lastIndex = lt;
    const open = OPEN_TAG.exec(html);
    if (!open) {
      i = lt + 1;
      continue;
    }

    const tag = open[1].toLowerCase();
    const { attributes, end, selfClosing } = parseAttributes(html, lt + open[0].length);
    const element: ParsedElement = { tag, index: lt, attributes, parent: stack[stack.length - 1], contentStart: end, contentEnd: end };
    elements.push(element);
    i = end;

    if (selfClosing || VOID_ELEMENTS.has(tag)) {
      continue;
    }
    if (RAW_TEXT_ELEMENTS.has(tag)) {
      const closeIndex = html.toLowerCase().indexOf(`</${tag}`, i);
      i = closeIndex === -1 ? html.length : closeIndex;
      element.contentEnd = i;
      continue;
    }
    element.contentEnd = html.length;
    stack.push(element);
  }

  return elements;
}

/**
 * Convert character offsets to 1-based line and column numbers.
 */
export function createPositionLocator(html: string): (index: number) => { line: number; col: number } {
  const lineStarts = [0];
  for (let i = 0; i < html.length; i++) {
    if (html[i] === '\n') {
      lineStarts.push(i + 1);
    }
  }

  return index => {
    let low = 0;
    let high = lineStarts.length - 1;
    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      if (lineStarts[mid] <= index) {
        low = mid;
      } else {
        high = mid - 1;
      }
    }
    return { line: low + 1, col: index - lineStarts[low] + 1 };
  };
}
