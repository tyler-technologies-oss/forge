import { ContextRoot } from '@lit/context';

/**
 * Every element in this package gets its context from an ancestor, and asks for it once, when it
 * upgrades. An element can upgrade before that ancestor does: when the package loads after static
 * markup is already in the page, or when the features entry point loads before the core one. A
 * root at the document holds those requests until a provider appears; without it they go
 * unanswered and the element never connects to its editor.
 *
 * `editor-context.ts` imports this, and every element that consumes the editor context imports
 * that, so the root exists before any of them is defined.
 */
if (typeof document !== 'undefined') {
  new ContextRoot().attach(document.documentElement);
}
