import { LitElement, ReactiveController, ReactiveControllerHost, noChange, supportsAdoptingStyleSheets } from 'lit';
import { AsyncDirective } from 'lit/async-directive.js';
import { directive, ElementPart } from 'lit/directive.js';

/**
 * Composes the text content of all provided nodes into a single string.
 * @param nodes The nodes to compose the text content of.
 */
export function composeSlottedTextContent(nodes: Node[]): string {
  return nodes
    .map(node => node.textContent)
    .join(' ')
    .trim();
}

export interface SlotTextControllerOptions {
  /** The name of the slot to observe. Use an empty string for the default slot. */
  slotName: string;
  /** Optional callback invoked when the composed text content changes. */
  onChange?: (text: string) => void;
}

/**
 * A reactive controller that observes slot content and provides its composed text content, updating automatically
 * when the slotted content changes (including dynamic text mutations, not just slot reassignment).
 * @example
 * ```ts
 * class MyComponent extends LitElement {
 *   #labelController = new SlotTextController(this, { slotName: 'label' });
 *
 *   render() {
 *     return html`
 *       <slot name="label" @slotchange=${this.#labelController.handleSlotChange}></slot>
 *       <span>Text: ${this.#labelController.text}</span>
 *     `;
 *   }
 * }
 * ```
 */
export class SlotTextController implements ReactiveController {
  readonly #host: ReactiveControllerHost;
  readonly #options: SlotTextControllerOptions;
  #observer?: MutationObserver;
  #nodes: Node[] = [];
  #text = '';

  constructor(host: ReactiveControllerHost, options: SlotTextControllerOptions) {
    this.#host = host;
    this.#options = options;
    host.addController(this);
  }

  /** The current composed text content of the slotted elements. */
  public get text(): string {
    return this.#text;
  }

  /** Handles the slotchange event. Bind this to the observed slot's `@slotchange`. */
  public readonly handleSlotChange = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    this.#nodes = slot.assignedNodes({ flatten: true });
    this.#updateText();
    this.#setupObserver();
  };

  public hostDisconnected(): void {
    this.#observer?.disconnect();
  }

  #updateText(): void {
    const newText = composeSlottedTextContent(this.#nodes);
    if (newText !== this.#text) {
      this.#text = newText;
      this.#options.onChange?.(this.#text);
      this.#host.requestUpdate();
    }
  }

  #setupObserver(): void {
    this.#observer?.disconnect();
    this.#observer = new MutationObserver(() => this.#updateText());
    this.#nodes.forEach(node => {
      this.#observer?.observe(node, {
        characterData: true,
        childList: true,
        subtree: true
      });
    });
  }
}

/**
 * Readopts styles for the given element in the context of its new window.
 * @param element The element to readopt styles for.
 */
export function readoptLitElementStyles(element: LitElement): void {
  const shadowRoot = element.shadowRoot;
  const styles = (element.constructor as typeof LitElement).styles;
  const defaultView = element.ownerDocument.defaultView;

  if (!supportsAdoptingStyleSheets || !shadowRoot || !styles || !defaultView) {
    return;
  }

  if (Array.isArray(styles) && styles.length) {
    const sheets = styles.map(s => {
      const sheet = new defaultView.CSSStyleSheet();
      sheet.replaceSync(s.toString());
      return sheet;
    });
    shadowRoot.adoptedStyleSheets = sheets;
  } else {
    const sheet = new defaultView.CSSStyleSheet();
    sheet.replaceSync(styles.toString());
    shadowRoot.adoptedStyleSheets = [sheet];
  }
}

/**
 * Converts empty string values to null for reflected attributes, signaling to Lit that the attribute should be removed.
 * @param value The value to check.
 * @returns The original value if it's not an empty string, otherwise null.
 */
export function removeEmptyAttribute<T extends string>(value: T): T | null {
  return value || null;
}

/**
 * Converts a value to null if it matches the provided default value, signaling to Lit that the attribute should be removed.
 * @param value The value to check.
 * @param defaultValue The default value to compare against.
 * @returns The original value if it doesn't match the default value, otherwise null.
 */
export function removeDefaultAttribute<T extends string>(value: T, defaultValue: T): T | null {
  return !value || value === defaultValue ? null : value;
}

/**
 * Creates a reference object that can be used to track the hidden state of an element when using the `hideWhenEmpty` directive.
 * @returns A reference object with a `hidden` property that indicates whether the element is hidden.
 */
export const createHideRef = (): HideRef => new HideRef();

class HideRef {
  public readonly hidden: boolean;
}

interface HideRefInternal {
  hidden: boolean;
}

const SLOT_CHANGE_EVENT = 'slotchange';

interface SlotChangeRegistration {
  /** Re-evaluates visibility. Returns `true` when the host needs to re-render because an observed ref changed. */
  toggle: () => boolean;
}

class SlotChangeRegistry {
  static readonly #registries = new WeakMap<EventTarget, SlotChangeRegistry>();

  readonly #target: EventTarget;
  readonly #host?: LitElement;
  readonly #registrations = new Map<EventTarget, SlotChangeRegistration>();

  private constructor(target: EventTarget, host?: LitElement) {
    this.#target = target;
    this.#host = host;
  }

  public static for(target: EventTarget, host?: LitElement): SlotChangeRegistry {
    let registry = SlotChangeRegistry.#registries.get(target);
    if (!registry) {
      registry = new SlotChangeRegistry(target, host);
      SlotChangeRegistry.#registries.set(target, registry);
    }
    return registry;
  }

  public register(element: EventTarget, registration: SlotChangeRegistration): void {
    if (this.#registrations.size === 0) {
      this.#target.addEventListener(SLOT_CHANGE_EVENT, this.#onSlotChange);
    }
    this.#registrations.set(element, registration);
  }

  public unregister(element: EventTarget): void {
    this.#registrations.delete(element);
    if (this.#registrations.size === 0) {
      this.#target.removeEventListener(SLOT_CHANGE_EVENT, this.#onSlotChange);
    }
  }

  public requestUpdate(): void {
    try {
      this.#host?.requestUpdate();
    } catch {
      console.warn('Unable to request update on host element. Ensure that the directive is being used within a LitElement context.');
    }
  }

  readonly #onSlotChange = (evt: Event): void => {
    let needsUpdate = false;
    for (const node of evt.composedPath()) {
      if (this.#registrations.get(node)?.toggle()) {
        needsUpdate = true;
      }
    }
    if (needsUpdate) {
      this.requestUpdate();
    }
  };
}

class HideWhenEmptyDirective extends AsyncDirective {
  #ref?: HideRef;
  #element?: HTMLElement;
  #registry?: SlotChangeRegistry;
  #hidden?: boolean;
  #isInitialized = false;

  public update(part: ElementPart, [ref]: Parameters<this['render']>): void {
    this.#ref = ref;

    if (this.#isInitialized) {
      return;
    }

    const element = part.element as HTMLElement;
    const host = part.options?.host as LitElement | undefined;
    this.#element = element;
    this.#registry = SlotChangeRegistry.for(host?.renderRoot ?? element, host);
    this.#register();

    this.#toggleHidden();
    if (ref) {
      queueMicrotask(() => this.#registry?.requestUpdate());
    }
    this.#isInitialized = true;
  }

  public render(_ref?: HideRef): typeof noChange {
    return noChange;
  }

  public override disconnected(): void {
    if (this.#element) {
      this.#registry?.unregister(this.#element);
    }
  }

  public override reconnected(): void {
    this.#register();
    this.#toggleHidden();
  }

  #register(): void {
    if (this.#element) {
      this.#registry?.register(this.#element, { toggle: () => this.#toggleHidden() });
    }
  }

  #hasAssignedNodes(element: HTMLElement): boolean {
    if (element.localName === 'slot') {
      return (element as HTMLSlotElement).assignedNodes().length > 0;
    }
    for (const slot of element.querySelectorAll('slot')) {
      if (slot.assignedNodes().length > 0) {
        return true;
      }
    }
    return false;
  }

  #toggleHidden(): boolean {
    const element = this.#element;
    if (!element) {
      return false;
    }

    const hidden = !this.#hasAssignedNodes(element);
    if (hidden !== this.#hidden) {
      this.#hidden = hidden;
      if (hidden) {
        element.style.display = 'none';
      } else {
        element.style.removeProperty('display');
      }
    }

    const ref = this.#ref as HideRefInternal | undefined;
    if (!ref || ref.hidden === hidden) {
      return false;
    }
    ref.hidden = hidden;
    return true;
  }
}

/**
 * Sets the display of an element to 'none' when it has no assigned nodes in its slots, and restores the display when nodes are assigned. A reference object may be used to track the hidden state.
 * @example
 * ```ts
 * const hideRef = createHideRef();
 * // In the template:
 * html`<div ${hideWhenEmpty(hideRef)}><slot></slot></div>`
 *
 * // The hideRef.hidden property will be true when there are no assigned nodes, and false when there are assigned nodes.
 * ```
 */
export const hideWhenEmpty = directive(HideWhenEmptyDirective);
