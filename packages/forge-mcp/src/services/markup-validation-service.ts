import levenshtein from 'js-levenshtein-esm';
import { CEMComponentDeclaration } from '../types/cem.js';
import { getComponentAttributes } from './cem-attributes.js';
import { ComponentSource } from './component-source.js';
import { createPositionLocator, parseMarkup, ParsedAttribute, ParsedElement } from './markup-parser.js';
import { IconVerificationResult } from './icon-search-service.js';

export type MarkupFramework = 'html' | 'angular' | 'react' | 'vue' | 'svelte' | 'lit';

export type MarkupIssueKind = 'tag' | 'attribute' | 'property' | 'event' | 'slot' | 'cssProperty' | 'icon' | 'deprecated';

export interface MarkupIssue {
  kind: MarkupIssueKind;
  severity: 'error' | 'warning';
  tag: string;
  name: string;
  line: number;
  col: number;
  message: string;
  suggestions: string[];
}

export interface MarkupValidationResult {
  elementCount: number;
  tags: string[];
  issues: MarkupIssue[];
}

export type IconVerifier = (names: string[]) => Promise<IconVerificationResult>;

export interface MarkupValidationInput {
  html: string;
  source: ComponentSource;
  framework?: MarkupFramework;
  verifyIcons?: IconVerifier;
}

const FORGE_TAG_PREFIX = 'forge-';
const ICON_ELEMENT = 'forge-icon';
const ICON_NAME_ATTRIBUTE = 'name';
const MAX_SUGGESTIONS = 3;
const MIN_SUGGESTION_SIMILARITY = 0.5;
const SLOT_SYNONYMS: Record<string, string[]> = {
  leading: ['start'],
  prefix: ['start'],
  left: ['start'],
  trailing: ['end'],
  suffix: ['end'],
  right: ['end'],
  icon: ['start'],
  content: ['']
};

const GLOBAL_ATTRIBUTES = new Set([
  'class',
  'id',
  'style',
  'slot',
  'title',
  'hidden',
  'lang',
  'dir',
  'tabindex',
  'role',
  'part',
  'exportparts',
  'is',
  'draggable',
  'contenteditable',
  'inert',
  'popover',
  'autofocus',
  'translate',
  'spellcheck',
  'inputmode',
  'enterkeyhint',
  'nonce',
  'accesskey',
  'itemprop',
  'itemscope',
  'itemtype',
  'itemid',
  'ref',
  'key',
  'forge-ignore'
]);

const REACT_ATTRIBUTES = new Set(['className', 'htmlFor', 'dangerouslySetInnerHTML', 'defaultValue', 'defaultChecked', 'suppressHydrationWarning']);

const NATIVE_EVENTS = new Set([
  'click',
  'dblclick',
  'auxclick',
  'contextmenu',
  'focus',
  'blur',
  'focusin',
  'focusout',
  'input',
  'change',
  'beforeinput',
  'invalid',
  'select',
  'submit',
  'reset',
  'keydown',
  'keyup',
  'keypress',
  'mousedown',
  'mouseup',
  'mousemove',
  'mouseover',
  'mouseout',
  'mouseenter',
  'mouseleave',
  'pointerdown',
  'pointerup',
  'pointermove',
  'pointerover',
  'pointerout',
  'pointerenter',
  'pointerleave',
  'pointercancel',
  'touchstart',
  'touchend',
  'touchmove',
  'touchcancel',
  'wheel',
  'scroll',
  'scrollend',
  'resize',
  'load',
  'error',
  'cancel',
  'close',
  'toggle',
  'beforetoggle',
  'slotchange',
  'copy',
  'cut',
  'paste',
  'drag',
  'dragstart',
  'dragend',
  'dragenter',
  'dragleave',
  'dragover',
  'drop',
  'animationstart',
  'animationend',
  'animationiteration',
  'transitionstart',
  'transitionend',
  'transitionrun',
  'transitioncancel'
]);

interface BoundName {
  kind: 'attribute' | 'property' | 'event' | 'ignored';
  name: string;
}

const similarity = (a: string, b: string): number => 1 - levenshtein(a.toLowerCase(), b.toLowerCase()) / Math.max(a.length, b.length, 1);

function suggest(name: string, candidates: Iterable<string>): string[] {
  return [...new Set(candidates)]
    .map(candidate => ({ candidate, score: similarity(name, candidate) }))
    .filter(({ candidate, score }) => candidate !== name && score >= MIN_SUGGESTION_SIMILARITY)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_SUGGESTIONS)
    .map(({ candidate }) => candidate);
}

function classifyAttribute(attribute: ParsedAttribute, framework: MarkupFramework): BoundName {
  const { name } = attribute;
  const ignored: BoundName = { kind: 'ignored', name };

  if (/^\[\(.+\)\]$/.test(name)) {
    return { kind: 'property', name: name.slice(2, -2) };
  }
  if (/^\[.+\]$/.test(name)) {
    const inner = name.slice(1, -1);
    if (/^(class|style)(\.|$)/.test(inner)) {
      return ignored;
    }
    return inner.startsWith('attr.') ? { kind: 'attribute', name: inner.slice(5) } : { kind: 'property', name: inner };
  }
  if (/^\(.+\)$/.test(name)) {
    return { kind: 'event', name: name.slice(1, -1) };
  }
  const isVueDirective = name.startsWith('v-') && !/^v-(bind|on):/.test(name);
  if (name.startsWith('*') || name.startsWith('#') || name.startsWith('@@') || isVueDirective) {
    return ignored;
  }
  if (name.startsWith('v-bind:') || name.startsWith(':')) {
    return { kind: 'attribute', name: name.replace(/^(v-bind)?:/, '').replace(/\..*$/, '') };
  }
  if (name.startsWith('v-on:') || name.startsWith('@')) {
    return { kind: 'event', name: name.replace(/^(v-on:|@)/, '').replace(/\..*$/, '') };
  }
  if (name.startsWith('.')) {
    return { kind: 'property', name: name.slice(1) };
  }
  if (name.startsWith('?')) {
    return { kind: 'attribute', name: name.slice(1) };
  }
  if (name.startsWith('on:')) {
    return { kind: 'event', name: name.slice(3) };
  }
  if (name.startsWith('bind:')) {
    return { kind: 'property', name: name.slice(5) };
  }
  if (/^(class|style|use|transition|in|out|animate|let):/.test(name) || name.startsWith('{') || name.startsWith('...')) {
    return ignored;
  }
  if (/^(aria|data)-/.test(name) || /^on[a-z]+$/.test(name) || /^(xmlns|i18n|ng-|x-)/.test(name)) {
    return ignored;
  }
  if (GLOBAL_ATTRIBUTES.has(name)) {
    return ignored;
  }
  if (framework === 'react') {
    if (REACT_ATTRIBUTES.has(name) || /^on[A-Z]/.test(name)) {
      return ignored;
    }
    if (/[A-Z]/.test(name)) {
      return { kind: 'property', name };
    }
  }
  return { kind: 'attribute', name };
}

const hasBinding = (value: string | undefined): boolean => !!value && /\{\{|\$\{|^\s*\{.*\}\s*$/.test(value);

/**
 * Validates every `<forge-*>` element in a markup fragment against component metadata in one pass: tag names,
 * attributes and properties, events, slots, component CSS custom properties, and `<forge-icon name>` values.
 */
export class MarkupValidationService {
  public async validate({ html, source, framework = 'html', verifyIcons }: MarkupValidationInput): Promise<MarkupValidationResult> {
    const locate = createPositionLocator(html);
    const allElements = parseMarkup(html);
    const elements = allElements.filter(element => element.tag.startsWith(FORGE_TAG_PREFIX));
    const knownTags = source.getTagNames();
    const knownEvents = new Set(source.getAllComponents().flatMap(component => (component.events ?? []).map(event => event.name)));
    const issues: MarkupIssue[] = [];
    const iconChecks: Array<{ element: ParsedElement; attribute: ParsedAttribute; name: string }> = [];

    for (const element of elements) {
      const component = source.getComponent(element.tag);
      const report = (issue: Omit<MarkupIssue, 'tag' | 'line' | 'col'>, index: number): void => {
        issues.push({ ...issue, tag: element.tag, ...locate(index) });
      };

      if (!component) {
        report(
          {
            kind: 'tag',
            severity: 'error',
            name: element.tag,
            message: `"${element.tag}" is not a Forge component.`,
            suggestions: suggest(element.tag, knownTags)
          },
          element.index
        );
        continue;
      }

      for (const attribute of element.attributes) {
        this._checkAttribute({ element, attribute, component, framework, knownEvents, report });
        if (element.tag === ICON_ELEMENT && attribute.name === ICON_NAME_ATTRIBUTE && attribute.value && !hasBinding(attribute.value)) {
          iconChecks.push({ element, attribute, name: attribute.value.trim() });
        }
      }
    }

    for (const element of allElements) {
      this._checkSlot(element, source, (issue, index) => issues.push({ ...issue, tag: element.parent?.tag ?? element.tag, ...locate(index) }));
    }

    if (verifyIcons && iconChecks.length > 0) {
      await this._checkIcons(iconChecks, verifyIcons, locate, issues);
    }

    issues.sort((a, b) => a.line - b.line || a.col - b.col);
    return { elementCount: elements.length, tags: [...new Set(elements.map(e => e.tag))].sort(), issues };
  }

  private _checkAttribute(context: {
    element: ParsedElement;
    attribute: ParsedAttribute;
    component: CEMComponentDeclaration;
    framework: MarkupFramework;
    knownEvents: Set<string>;
    report: (issue: Omit<MarkupIssue, 'tag' | 'line' | 'col'>, index: number) => void;
  }): void {
    const { element, attribute, component, framework, knownEvents, report } = context;
    const bound = classifyAttribute(attribute, framework);
    const index = attribute.index;
    const attributes = getComponentAttributes(component);
    const attributeNames = new Set(attributes.map(a => a.name));
    const propertyNames = new Set((component.members ?? []).filter(m => m.kind === 'field' && m.privacy === 'public').map(m => m.name));

    if (attribute.name === 'style' || attribute.name === 'class') {
      this._checkInlineCssProperties(element, attribute, component, report);
      return;
    }

    switch (bound.kind) {
      case 'ignored':
        return;
      case 'event': {
        const eventNames = new Set((component.events ?? []).map(e => e.name));
        if (!eventNames.has(bound.name) && !knownEvents.has(bound.name) && !NATIVE_EVENTS.has(bound.name)) {
          report(
            {
              kind: 'event',
              severity: 'error',
              name: bound.name,
              message: `Event "${bound.name}" is not emitted by <${element.tag}>.`,
              suggestions: suggest(bound.name, eventNames)
            },
            index
          );
        }
        return;
      }
      case 'property': {
        if (!propertyNames.has(bound.name) && !attributeNames.has(bound.name)) {
          report(
            {
              kind: 'property',
              severity: 'error',
              name: bound.name,
              message: `Property "${bound.name}" does not exist on <${element.tag}>.`,
              suggestions: suggest(bound.name, propertyNames)
            },
            index
          );
          return;
        }
        this._reportDeprecation(component, bound.name, element, index, report);
        return;
      }
      default: {
        if (!attributeNames.has(bound.name)) {
          report(
            {
              kind: 'attribute',
              severity: 'error',
              name: bound.name,
              message: `Attribute "${bound.name}" does not exist on <${element.tag}>.`,
              suggestions: suggest(bound.name, attributeNames)
            },
            index
          );
          return;
        }
        this._reportDeprecation(component, bound.name, element, index, report);
      }
    }
  }

  private _reportDeprecation(
    component: CEMComponentDeclaration,
    name: string,
    element: ParsedElement,
    index: number,
    report: (issue: Omit<MarkupIssue, 'tag' | 'line' | 'col'>, index: number) => void
  ): void {
    const camelName = name.replace(/-([a-z])/g, (_, char: string) => char.toUpperCase());
    const member = component.members?.find(m => m.kind === 'field' && (m.name === name || m.name === camelName || m.attribute === name));
    if (member?.deprecated) {
      report(
        {
          kind: 'deprecated',
          severity: 'warning',
          name,
          message: `"${name}" on <${element.tag}> is deprecated: ${member.deprecated}`,
          suggestions: []
        },
        index
      );
    }
  }

  private _checkInlineCssProperties(
    element: ParsedElement,
    attribute: ParsedAttribute,
    component: CEMComponentDeclaration,
    report: (issue: Omit<MarkupIssue, 'tag' | 'line' | 'col'>, index: number) => void
  ): void {
    if (!attribute.value) {
      return;
    }
    const ownPrefix = `--${element.tag}-`;
    const declared = new Set((component.cssProperties ?? []).map(p => p.name));
    const used = attribute.value.match(/--[a-z][a-z0-9-]*(?=\s*[:\]])/gi) ?? [];

    for (const name of new Set(used)) {
      if (name.startsWith(ownPrefix) && !declared.has(name)) {
        report(
          {
            kind: 'cssProperty',
            severity: 'error',
            name,
            message: `CSS custom property "${name}" is not defined by <${element.tag}>.`,
            suggestions: suggest(name, declared)
          },
          attribute.index
        );
      }
    }
  }

  private _checkSlot(element: ParsedElement, source: ComponentSource, report: (issue: Omit<MarkupIssue, 'tag' | 'line' | 'col'>, index: number) => void): void {
    const slotAttribute = element.attributes.find(a => a.name === 'slot');
    const parentComponent = element.parent ? source.getComponent(element.parent.tag) : undefined;
    const slotName = slotAttribute?.value?.trim();

    if (!slotAttribute || !slotName || hasBinding(slotName) || !parentComponent?.slots?.length) {
      return;
    }

    const slotNames = new Set(parentComponent.slots.map(s => s.name).filter(Boolean));
    if (!slotNames.has(slotName)) {
      report(
        {
          kind: 'slot',
          severity: 'error',
          name: slotName,
          message: `Slot "${slotName}" does not exist on <${element.parent!.tag}>.`,
          suggestions: [...new Set([...(SLOT_SYNONYMS[slotName] ?? []).filter(name => slotNames.has(name)), ...suggest(slotName, slotNames)])].slice(
            0,
            MAX_SUGGESTIONS
          )
        },
        slotAttribute.index
      );
    }
  }

  private async _checkIcons(
    checks: Array<{ element: ParsedElement; attribute: ParsedAttribute; name: string }>,
    verifyIcons: IconVerifier,
    locate: (index: number) => { line: number; col: number },
    issues: MarkupIssue[]
  ): Promise<void> {
    let verification: IconVerificationResult;
    try {
      verification = await verifyIcons(checks.map(c => c.name));
    } catch {
      return;
    }

    const missing = new Map(verification.missing.map(m => [m.name, m.suggestions]));
    for (const { element, attribute, name } of checks) {
      if (!missing.has(name)) {
        continue;
      }
      issues.push({
        kind: 'icon',
        severity: 'error',
        tag: element.tag,
        name,
        message: `Icon "${name}" does not exist in @tylertech/tyler-icons.`,
        suggestions: missing.get(name) ?? [],
        ...locate(attribute.index)
      });
    }
  }
}

let markupValidationServiceInstance: MarkupValidationService | null = null;

export function getMarkupValidationService(): MarkupValidationService {
  if (!markupValidationServiceInstance) {
    markupValidationServiceInstance = new MarkupValidationService();
  }
  return markupValidationServiceInstance;
}
