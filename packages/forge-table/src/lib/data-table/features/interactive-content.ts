import { SELECT_COLUMN_ID } from '../constants.js';

const INTERACTIVE_SELECTOR = `:where(a, button, input, select, textarea, label, [contenteditable], [role="button"], forge-icon-button, forge-button, forge-checkbox, [id="${SELECT_COLUMN_ID}"], [data-forge-stop-row-click-propagation])`;

/**
 * Returns whether the event came from interactive content (links, buttons, form controls, checkboxes, ...) inside the boundary element, which defaults to the
 * element the event is handled on. Interactive content handles its own clicks.
 */
export function isFromInteractiveContent(evt: Event, boundary: EventTarget | null = evt.currentTarget): boolean {
  const path = evt.composedPath();
  return path
    .slice(0, path.indexOf(boundary as EventTarget))
    .some(el => (el as Node).nodeType === Node.ELEMENT_NODE && (el as Element).matches(INTERACTIVE_SELECTOR));
}
