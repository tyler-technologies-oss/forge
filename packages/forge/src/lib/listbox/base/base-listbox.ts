import { consume, provide } from '@lit/context';
import { PropertyValues, TemplateResult } from 'lit';
import { property, state } from 'lit/decorators.js';
import { ExperimentalFocusOptions, toggleFocusIndicator } from '../../constants.js';
import { BaseLitElement } from '../../core/base/base-lit-element.js';
import { setDefaultAria } from '../../core/utils/a11y-utils.js';
import { composedPathFrom } from '../../core/utils/event-utils.js';
import { FocusGroupController } from '../../core/utils/focus-group.js';
import { KeyActionController } from '../../core/utils/key-action.js';
import { INPUT_SIZE, InputSize } from '../../input/base/base-input-constants.js';
import { OPTION_CONSTANTS } from '../../option/option/option-constants.js';
import { LISTBOX_SIZE, ListboxSize } from '../listbox-constants.js';

/** The minimum shape of an element that can be navigated and activated by a listbox. */
export type ListboxItem = HTMLElement & { [toggleFocusIndicator]?: (active?: boolean) => void };

/**
 * The base class for components that present a navigable list of items.
 *
 * It provides the shared keyboard support (arrow keys, `Home`/`End`, `Enter`/`Space`, type-ahead, and the
 * multi-selection shortcuts), and leaves what it means to activate or select an item to the derived class.
 * It is intentionally unaware of values, forms, and styles.
 *
 * DOM focus stays on the host and the active item is tracked with `aria-activedescendant`. Which elements are items
 * is configured by the static `_itemSelector`.
 *
 * Keyboard behavior is built from the protected hooks below, so a derived class customizes it by overriding a hook
 * rather than replacing a handler. Handlers for additional keys can be appended to `_keyActions.actions`.
 */
export abstract class BaseListboxComponent<TItem extends ListboxItem = ListboxItem> extends BaseLitElement {
  /** The selector that matches the items of the list. */
  protected static _itemSelector: string = OPTION_CONSTANTS.elementName;

  /**
   * The size of the options, which matches the sizes of an input. When it is not set, the size of the input that the list is attached
   * to is used, or `medium` when there is no input.
   * @default null
   * @attribute
   */
  @property()
  public size: ListboxSize | null = null;

  @consume({ context: INPUT_SIZE, subscribe: true })
  @state()
  protected _inputSize?: InputSize;

  @provide({ context: LISTBOX_SIZE })
  @state()
  protected _size: ListboxSize = 'medium';

  protected readonly _internals: ElementInternals;
  protected readonly _keyActions: KeyActionController;

  /** The item that range selection (`Shift` + `Space`) extends from. Set by the derived class when it selects an item. */
  protected _selectionAnchor?: TItem;

  readonly #focusGroup: FocusGroupController<TItem>;

  constructor() {
    super();
    this._internals = this.attachInternals();

    const { _itemSelector: selector } = this.constructor as typeof BaseListboxComponent;
    this.#focusGroup = new FocusGroupController<TItem>(this, {
      selector,
      orientation: 'vertical',
      wrap: true,
      useActiveDescendant: true,
      onFocusChange: args => {
        args.newElement[toggleFocusIndicator]?.(args.focusVisible);
        args.oldElement?.[toggleFocusIndicator]?.(false);
        args.newElement.scrollIntoView({ block: 'nearest' });
      }
    });
    this.addEventListener('blur', () => this.#focusGroup.currentElement?.[toggleFocusIndicator]?.(false));

    this._keyActions = new KeyActionController(this, {
      actions: [
        {
          key: [
            { key: 'ArrowDown', modifier: 'shift' },
            { key: 'ArrowUp', modifier: 'shift' }
          ],
          handler: evt => this._handleShiftArrowKey(evt),
          allowRepeat: true
        },
        { key: ['ArrowUp', 'ArrowDown'], handler: evt => this._handleArrowKey(evt), allowRepeat: true },
        {
          key: [
            { key: 'Home', modifier: ['ctrl', 'shift'] },
            { key: 'Home', modifier: ['meta', 'shift'] },
            { key: 'End', modifier: ['ctrl', 'shift'] },
            { key: 'End', modifier: ['meta', 'shift'] }
          ],
          handler: evt => this._handleShiftHomeEndKey(evt)
        },
        { key: ['Home', 'End'], handler: evt => this._handleHomeEndKey(evt) },
        { key: { key: ' ', modifier: 'shift' }, handler: evt => this._handleShiftSpaceKey(evt) },
        { key: [' ', 'Enter'], handler: evt => this._handleActivateKey(evt) },
        {
          key: [
            { key: 'a', modifier: 'ctrl' },
            { key: 'a', modifier: 'meta' }
          ],
          handler: evt => this._handleSelectAllKey(evt)
        },
        { key: 'Escape', handler: evt => this._handleEscapeKey(evt), allowDefault: true }
      ],
      searchHandler: search => this._handleSearch(search)
    });
  }

  public override connectedCallback(): void {
    super.connectedCallback();
    setDefaultAria(this, this._internals, { role: 'listbox', ariaOrientation: 'vertical' });
  }

  public override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);
    this._size = this.size ?? this._inputSize ?? 'medium';
  }

  public render(): TemplateResult {
    return this._renderList();
  }

  // *****
  // Hooks
  // *****

  /** Whether more than one item can be selected, which enables the multi-selection shortcuts. */
  protected _isMultiple(): boolean {
    return false;
  }

  /** Whether the user can currently change the selection. */
  protected _isSelectionAllowed(): boolean {
    return true;
  }

  /** Renders the element that contains the items. Click events on it are handled by `_handleClick`. */
  protected abstract _renderList(): TemplateResult;

  /** Called when the user activates an item with a click, `Enter`, or `Space`. */
  protected abstract _activateItem(item: TItem): void;

  /** Called to select every selectable item, or to clear the selection when they are all selected. */
  protected _selectAll(): void {}

  /** Called to add all selectable items from `from` to `to`, inclusive, to the selection. */
  protected _selectRange(_from: TItem, _to: TItem): void {}

  /** Called when `Escape` is pressed. Return `true` to leave the event unhandled. */
  protected _handleEscapeKey(_evt: KeyboardEvent): boolean | void {
    return true;
  }

  protected _isItemDisabled(item: TItem): boolean {
    return (item as { disabled?: boolean }).disabled === true;
  }

  protected _isItemSelectable(item: TItem): boolean {
    return !this._isItemDisabled(item) && this._isSelectionAllowed();
  }

  protected _getItemLabel(item: TItem): string {
    return item.textContent?.trim() ?? '';
  }

  /** Gets all items in document order. */
  protected _getItems(): TItem[] {
    const { _itemSelector: selector } = this.constructor as typeof BaseListboxComponent;
    return Array.from(this.querySelectorAll<TItem>(selector));
  }

  /** Gets the item that is currently active. */
  protected _getActiveItem(): TItem | null {
    return this.#focusGroup.currentElement;
  }

  protected _getItemFromEvent(evt: Event): TItem | undefined {
    const { _itemSelector: selector } = this.constructor as typeof BaseListboxComponent;
    return composedPathFrom(this, evt).find(el => el.matches?.(selector)) as TItem | undefined;
  }

  /** Makes the item the active item. */
  protected _focusItem(item: TItem, options: ExperimentalFocusOptions = { focusVisible: true }): void {
    this.#focusGroup.focus(item, options);
  }

  /** Finds the item that the type-ahead search string should move to. */
  protected _findSearchMatch(search: string): TItem | undefined {
    const normalized = search.toLowerCase();
    return this._getItems().find(item => !this._isItemDisabled(item) && this._getItemLabel(item).toLowerCase().startsWith(normalized));
  }

  // *****
  // Event Handlers
  // *****

  protected _handleClick(evt: Event): void {
    const item = this._getItemFromEvent(evt);
    if (!item || !this._isItemSelectable(item)) {
      return;
    }

    this._focusItem(item, { focusVisible: false });
    this._activateItem(item);
  }

  protected _handleArrowKey(evt: KeyboardEvent): void {
    this.#moveFocus(evt.key === 'ArrowDown' ? 1 : -1);
  }

  protected _handleHomeEndKey(evt: KeyboardEvent): void {
    const items = this._getItems();
    const target = evt.key === 'Home' ? items[0] : items.at(-1);
    if (target) {
      this._focusItem(target);
    }
  }

  protected _handleActivateKey(evt: KeyboardEvent): void {
    const active = this._getActiveItem();
    if (active && !this._isItemDisabled(active)) {
      this._activateItem(active);
    }
  }

  protected _handleShiftArrowKey(evt: KeyboardEvent): boolean | void {
    if (!this._isMultiple() || !this._isSelectionAllowed()) {
      return true;
    }

    const active = this.#moveFocus(evt.key === 'ArrowDown' ? 1 : -1);
    if (active && this._isItemSelectable(active)) {
      this._activateItem(active);
    }
  }

  protected _handleShiftSpaceKey(evt: KeyboardEvent): boolean | void {
    if (!this._isMultiple() || !this._isSelectionAllowed()) {
      return true;
    }

    const active = this._getActiveItem();
    if (active && this._isItemSelectable(active)) {
      this._selectRange(this._selectionAnchor ?? active, active);
    }
  }

  protected _handleShiftHomeEndKey(evt: KeyboardEvent): boolean | void {
    if (!this._isMultiple() || !this._isSelectionAllowed()) {
      return true;
    }

    const active = this._getActiveItem();
    const items = this._getItems();
    const target = evt.key === 'Home' ? items[0] : items.at(-1);
    if (!active || !target) {
      return;
    }

    this._selectRange(active, target);
    this._focusItem(target);
  }

  protected _handleSelectAllKey(evt: KeyboardEvent): void {
    if (!this._isMultiple() || !this._isSelectionAllowed()) {
      return;
    }

    evt.preventDefault();
    this._selectAll();
  }

  protected _handleSearch(search: string): void {
    const match = this._findSearchMatch(search);
    if (match) {
      this._focusItem(match);
    }
  }

  /** Moves focus to the next or previous navigable item, wrapping at the ends. Returns the item that is then active. */
  #moveFocus(offset: 1 | -1): TItem | null {
    const active = this._getActiveItem();
    const items = this._getItems();
    if (!items.length) {
      return null;
    }

    const index = active ? items.indexOf(active) : -1;
    const target = index === -1 ? items[0] : items[(index + offset + items.length) % items.length];
    this._focusItem(target);
    return target;
  }
}
