import { getShadowElement } from '@tylertech/forge-core';
import { html, PropertyValues, TemplateResult } from 'lit';
import { property, query } from 'lit/decorators.js';
import { setDefaultAria } from '../../core/utils/a11y-utils.js';
import { toggleState } from '../../core/utils/utils.js';
import { IOverlayComponent } from '../../overlay/overlay.js';
import { OVERLAY_CONSTANTS, type OverlayPlacement } from '../../overlay/overlay-constants.js';
import { IPopoverToggleEventData } from '../../popover/popover-constants.js';
import type { PopoverComponent } from '../../popover/popover.js';
import { BaseListboxComponent, type ListboxItem } from './base-listbox.js';

import '../../popover/popover.js';

/**
 * Where focus is moved to when a modal listbox opens.
 * - `selected`: the first selected item, or the first item when nothing is selected.
 * - `first` / `last`: the first or last item.
 * - `none`: focus is left where it is, for when another element (such as an input) keeps focus and controls the list.
 */
export type ListboxInitialFocus = 'selected' | 'first' | 'last' | 'none';

/**
 * The base class for listboxes that can be shown in a popover instead of inline on the page.
 *
 * When `modal` is set, the list is rendered in a `forge-popover` that is opened with `open`, positioned around the `anchor`
 * (or the `trigger`), and dismissed with `Escape`, by moving focus away, or by the user clicking outside of it.
 *
 * The popover is associated with its trigger element for assistive technology: the trigger is given `aria-haspopup` and
 * `aria-expanded`, and is used to label the list. Focus moves into the list when it opens and returns to the element that
 * had it, or the trigger, when it closes.
 *
 * @event {ToggleEvent} beforetoggle - Dispatched before the popover is opened or closed by the user. Cancel the event to prevent it.
 * @event {ToggleEvent} toggle - Dispatched after the popover opens or closes.
 *
 * @csspart popover - The popover that contains the list when `modal` is set.
 *
 * @state modal - Applied when the list is shown in a popover.
 * @state open - Applied when the popover is open.
 */
export abstract class BaseModalListboxComponent<TItem extends ListboxItem = ListboxItem> extends BaseListboxComponent<TItem> {
  /**
   * Whether the list is shown in a popover, positioned around the anchor, instead of inline.
   * @default false
   * @attribute
   */
  @property({ type: Boolean, reflect: true })
  public modal = false;

  /**
   * Whether the popover is open. Only applies when `modal` is set.
   * @default false
   * @attribute
   */
  @property({ type: Boolean, reflect: true })
  public open = false;

  /**
   * The id of the element that opens the popover. Looked up within the same root as the list.
   *
   * Clicking the trigger toggles the popover, and the `ArrowDown` and `ArrowUp` keys open it and move focus to the first or last
   * item. If `triggerElement` is set it takes precedence.
   * @default null
   * @attribute
   */
  @property()
  public trigger: string | null = null;

  /**
   * The element that opens the popover. Takes precedence over `trigger`.
   * @default null
   */
  @property({ attribute: false })
  public triggerElement: HTMLElement | null = null;

  /**
   * The id of the element that the popover is positioned relative to. Looked up within the same root as the list.
   *
   * Overrides the trigger as the positioning element. If `anchorElement` is set it takes precedence.
   * @default null
   * @attribute
   */
  @property()
  public anchor: string | null = null;

  /**
   * The element that the popover is positioned relative to. Takes precedence over `anchor`.
   * @default null
   */
  @property({ attribute: false })
  public anchorElement: HTMLElement | null = null;

  /**
   * The placement of the popover relative to its anchor, or its trigger when no anchor is set.
   * @default 'bottom-start'
   * @attribute
   */
  @property()
  public placement: OverlayPlacement = 'bottom-start';

  /**
   * Where focus moves to when the popover opens.
   * @default 'selected'
   * @attribute initial-focus
   */
  @property({ attribute: 'initial-focus' })
  public initialFocus: ListboxInitialFocus = 'selected';

  @query('forge-popover')
  protected readonly _popover?: PopoverComponent;

  #activeTrigger: HTMLElement | null = null;
  #ariaTarget: HTMLElement | null = null;
  #addedHasPopup = false;
  #returnFocusTo: HTMLElement | null = null;
  #requestedFocus: ListboxInitialFocus | null = null;

  constructor() {
    super();
    this.addEventListener('focusout', evt => this.#handleFocusOut(evt));
  }

  public override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) {
      this.#applyAnchors();
    }
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#releaseTrigger();
    this.#updateAriaTarget(null);
  }

  public override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);

    if (changedProperties.has('modal') || changedProperties.has('open')) {
      setDefaultAria(this, this._internals, { ariaHidden: this._hidden ? 'true' : null });
      toggleState(this._internals, 'modal', this.modal);
      toggleState(this._internals, 'open', this.open);
    }
  }

  public override updated(changedProperties: PropertyValues<this>): void {
    super.updated(changedProperties);

    const popover = this._popover;
    if (!this.modal || !popover) {
      this.#releaseTrigger();
      this.#updateAriaTarget(null);
      return;
    }

    this.#applyAnchors();
    if (popover.open !== this.open) {
      popover.open = this.open;
    }
    this.#updateAriaTarget(this.#ariaTarget);

    if (changedProperties.has('open') && this.open !== !!changedProperties.get('open')) {
      this.#handleOpenChange();
    }
  }

  public override render(): TemplateResult {
    const list = this._renderList();
    if (!this.modal) {
      return list;
    }

    return html`
      <forge-popover
        class="popover"
        part="popover"
        anchor-accessibility="none"
        .placement=${this.placement}
        @forge-popover-beforetoggle=${this.#handleBeforeToggle}
        @forge-popover-toggle=${this.#handlePopoverToggle}>
        ${list}
      </forge-popover>
    `;
  }

  // *****
  // Hooks
  // *****

  /** Whether the list is modal and currently closed, in which case it is not exposed to assistive technology. */
  protected get _hidden(): boolean {
    return this.modal && !this.open;
  }

  /** The element that is given `aria-haspopup` and `aria-expanded`, or `null` when the owner of the popup manages them itself. */
  protected _getAriaTarget(trigger: HTMLElement | null, anchor: HTMLElement | null): HTMLElement | null {
    return trigger ?? anchor;
  }

  /** The element that the popover is positioned around when it has no trigger and no anchor of its own. */
  protected _getDefaultAnchor(): HTMLElement | null {
    return null;
  }

  /** Focuses the host, then makes the selected, first, or last enabled item the active item. */
  protected _focusInitialItem(target: Exclude<ListboxInitialFocus, 'none'>): void {
    this.focus({ preventScroll: true });
    const items = this._getItems().filter(option => !this._isItemDisabled(option));
    const selected = target === 'selected' ? items.find(option => this._isItemSelected(option)) : undefined;
    const item = target === 'last' ? items.at(-1) : (selected ?? items[0]);
    if (item) {
      this._focusItem(item);
      item.scrollIntoView({ block: 'center' });
    }
  }

  protected _isItemSelected(item: TItem): boolean {
    return (item as { selected?: boolean }).selected === true;
  }

  /** Returns focus to the element that had it when the popover opened, or the trigger. */
  #restoreFocus(): void {
    const element = this.#returnFocusTo?.isConnected ? this.#returnFocusTo : (this.#activeTrigger ?? this.#ariaTarget);
    element?.focus();
  }

  protected override _handleEscapeKey(): boolean | void {
    if (!this.modal || !this.open) {
      return true;
    }
    this.open = false;
  }

  // *****
  // Trigger and anchor
  // *****

  #locateElement(element: HTMLElement | null, id: string | null): HTMLElement | null {
    if (element) {
      return element;
    }
    if (!id) {
      return null;
    }

    const root = this.getRootNode() as Document | ShadowRoot;
    return root.getElementById?.(id) ?? null;
  }

  #applyAnchors(): void {
    const popover = this._popover;
    if (!popover) {
      return;
    }

    const trigger = this.#locateElement(this.triggerElement, this.trigger);
    const anchor = this.#locateElement(this.anchorElement, this.anchor);
    if (document.readyState === 'loading' && ((!trigger && this.trigger) || (!anchor && this.anchor))) {
      document.addEventListener('DOMContentLoaded', () => this.#applyAnchors(), { once: true });
    }

    if (trigger !== this.#activeTrigger) {
      this.#releaseTrigger();
      this.#activeTrigger = trigger;
      trigger?.addEventListener('keydown', this.#handleTriggerKeydown);
      this._internals.ariaLabelledByElements = trigger ? [trigger] : null;
    }

    const positionAnchor = anchor ?? trigger ?? this._getDefaultAnchor();
    const popoverAnchor = trigger ?? positionAnchor;
    popover.triggerType = trigger ? 'click' : 'manual';
    if (popover.anchorElement !== popoverAnchor) {
      popover.anchorElement = popoverAnchor;
    }

    // The popover listens for clicks on its anchor, so the trigger stays the popover's anchor and only the overlay's positioning anchor is overridden.
    const overlay = getShadowElement(popover, OVERLAY_CONSTANTS.elementName) as IOverlayComponent;
    if (overlay && overlay.anchorElement !== positionAnchor) {
      overlay.anchorElement = positionAnchor;
    }

    this.#updateAriaTarget(this._getAriaTarget(trigger, positionAnchor));
  }

  #releaseTrigger(): void {
    this.#activeTrigger?.removeEventListener('keydown', this.#handleTriggerKeydown);
    if (this.#activeTrigger) {
      this._internals.ariaLabelledByElements = null;
    }
    this.#activeTrigger = null;
  }

  #updateAriaTarget(target: HTMLElement | null): void {
    if (this.#ariaTarget !== target) {
      if (this.#addedHasPopup) {
        this.#ariaTarget?.removeAttribute('aria-haspopup');
        this.#addedHasPopup = false;
      }
      this.#ariaTarget = target;
      if (target && !target.hasAttribute('aria-haspopup')) {
        target.setAttribute('aria-haspopup', 'listbox');
        this.#addedHasPopup = true;
      }
    }
    this.#ariaTarget?.setAttribute('aria-expanded', String(this.open));
  }

  // *****
  // Open and close
  // *****

  #handleOpenChange(): void {
    const oldState = this.open ? 'closed' : 'open';
    if (this.open) {
      const active = this.ownerDocument.activeElement as HTMLElement | null;
      this.#returnFocusTo = active && active !== this.ownerDocument.body && active !== this && !this.contains(active) ? active : null;

      const target = this.#requestedFocus ?? this.initialFocus;
      this.#requestedFocus = null;
      if (target !== 'none') {
        this._focusInitialItem(target);
      }
    } else if (this.matches(':focus-within')) {
      this.#restoreFocus();
    }

    this.dispatchEvent(new ToggleEvent('toggle', { newState: this.open ? 'open' : 'closed', oldState }));
  }

  #handleBeforeToggle = (evt: CustomEvent<IPopoverToggleEventData>): void => {
    const { newState, oldState } = evt.detail;
    if (!this.dispatchEvent(new ToggleEvent('beforetoggle', { newState, oldState, cancelable: true }))) {
      evt.preventDefault();
      return;
    }

    // Focus is restored before the popover hides its content, which would otherwise drop focus to the body
    if (newState === 'closed' && this.matches(':focus-within')) {
      this.#restoreFocus();
    }
  };

  #handlePopoverToggle = (evt: CustomEvent<IPopoverToggleEventData>): void => {
    this.open = evt.detail.newState === 'open';
  };

  #handleTriggerKeydown = (evt: KeyboardEvent): void => {
    if (evt.key !== 'ArrowDown' && evt.key !== 'ArrowUp') {
      return;
    }

    evt.preventDefault();
    const target = evt.key === 'ArrowDown' ? 'first' : 'last';
    if (this.open) {
      this._focusInitialItem(target);
    } else {
      this.#requestedFocus = target;
      this.open = true;
    }
  };

  #handleFocusOut(evt: FocusEvent): void {
    const next = evt.relatedTarget as Node | null;
    if (!this.modal || !this.open || !next || this.contains(next) || this.#activeTrigger?.contains(next) || this.#ariaTarget?.contains(next)) {
      return;
    }
    this.open = false;
  }
}
