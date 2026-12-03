/**
 * The element inside the table that has focus and matches the selector, found from the focused element up (the shadow root's active element, or the
 * host's child with focus through the slot it is assigned to), or `undefined` when focus is elsewhere.
 */
export function getFocusedElement(host: HTMLElement, selector: string): HTMLElement | undefined {
  const { shadowRoot, ownerDocument } = host;
  const inShadowRoot = shadowRoot?.activeElement?.closest<HTMLElement>(selector);
  if (inShadowRoot) {
    return inShadowRoot;
  }

  let element = ownerDocument.activeElement as HTMLElement | null;
  while (element && element.parentElement !== host) {
    element = element.parentElement;
  }
  return element?.assignedSlot?.closest<HTMLElement>(selector) ?? undefined;
}
