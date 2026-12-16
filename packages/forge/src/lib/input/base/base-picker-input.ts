import { html, nothing, PropertyValues, TemplateResult } from 'lit';
import { query, state } from 'lit/decorators.js';
import { PopoverComponent } from '../../popover/popover.js';
import { BaseInputComponent } from './base-input.js';
import { INPUT_CONTROL_ID } from './base-input-constants.js';

/**
 * The base for inputs that show an optional picker in a popover.
 *
 * The picker is whatever element is placed in the `picker` slot. When there is one, the input shows a button at its end (supplied by
 * the subclass) that toggles the popover, and the down arrow key opens it while the native control has focus. The popover closes on
 * the escape key, and when focus moves outside of the input. A subclass decides which slotted element is the picker, how it is
 * focused, and what the button looks like.
 *
 * Subclasses must also list `PopoverComponent` in their `CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY`.
 *
 * @csspart popover - The popover that contains the picker.
 *
 * @slot picker - The picker that is shown in a popover.
 */
export abstract class BasePickerInputComponent extends BaseInputComponent {
  /** The accessible name of the picker button and popover. */
  protected abstract readonly _pickerLabel: string;

  @query('forge-popover')
  protected _popover?: PopoverComponent;

  @query('slot[name="picker"]')
  protected _pickerSlot?: HTMLSlotElement;

  @state() protected _hasPicker = false;
  @state() protected _pickerOpen = false;

  constructor() {
    super();
    this.addEventListener('keydown', this.#onKeydown);
    this.addEventListener('focusout', this.#onFocusOut);
  }

  /** Opens the picker. Does nothing without a picker in the `picker` slot, or when the input is disabled or read only. */
  public showPicker(): void {
    const picker = this._findPicker();
    if (!picker || !this._popover || !this._isInteractive() || !this._isPickerReady(picker)) {
      return;
    }
    if (!this._pickerOpen) {
      this._onPickerOpening();
      this._popover.anchorElement = this.renderRoot.querySelector<HTMLElement>('[part="container"]') ?? this;
      this._popover.open = true;
      this._pickerOpen = true;
    }
    this._focusPicker(picker);
  }

  /** Closes the picker. */
  public hidePicker(): void {
    if (!this._pickerOpen) {
      return;
    }
    this._pickerOpen = false;
    if (this._popover) {
      this._popover.open = false;
    }
    this._onPickerClosed();
  }

  public override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    if (this._pickerOpen && !this._isInteractive()) {
      this.hidePicker();
    }
  }

  /** Renders the button that toggles the picker. Only called when there is a picker. Use `_onPickerButtonClick` as its click handler. */
  protected abstract _renderPickerButton(): TemplateResult;

  /** Renders what is shown at the end of the input when there is no picker. Nothing by default. */
  protected _renderWithoutPicker(): TemplateResult | typeof nothing {
    return nothing;
  }

  /** Finds the element in the `picker` slot that is shown in the popover. */
  protected _findPicker(): HTMLElement | undefined {
    return this._pickerSlot?.assignedElements({ flatten: true }).find((element): element is HTMLElement => element instanceof HTMLElement);
  }

  /** Whether the picker element can be opened, for example because it has been upgraded. */
  protected _isPickerReady(picker: HTMLElement): boolean {
    return true;
  }

  /** Called each time the picker is shown. Moves focus to the picker by default. */
  protected _focusPicker(picker: HTMLElement): void {
    picker.focus();
  }

  /** Called after the elements in the `picker` slot change. */
  protected _onPickerSlotChange(): void {}

  /** Called just before the picker opens. */
  protected _onPickerOpening(): void {}

  /** Called after the picker closes, whether from `hidePicker()` or because the user dismissed it. */
  protected _onPickerClosed(): void {}

  protected override _supportsClear(): boolean {
    return true;
  }

  protected _isInteractive(): boolean {
    return !this.disabled && !this.readonly && !this.matches(':disabled');
  }

  protected _focusControl(): void {
    this.renderRoot.querySelector<HTMLElement>(`#${INPUT_CONTROL_ID}`)?.focus();
  }

  protected override _getInputAccessory(): TemplateResult {
    return html`
      ${this._hasPicker ? this._renderPickerButton() : this._renderWithoutPicker()}
      <forge-popover
        class="popover"
        part="popover"
        trigger-type="manual"
        placement="bottom-start"
        anchor-accessibility="none"
        role="dialog"
        aria-label=${this._pickerLabel}
        @forge-popover-toggle=${this.#onPopoverToggle}>
        <slot name="picker" @slotchange=${this.#onPickerSlotChange}></slot>
      </forge-popover>
    `;
  }

  protected readonly _onPickerButtonClick = (): void => {
    if (this._pickerOpen) {
      this.hidePicker();
      return;
    }
    this.showPicker();
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this._pickerOpen) {
      this._focusControl();
      return;
    }
    if (event.key !== 'ArrowDown' || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    const fromControl = (event.composedPath()[0] as Element | undefined)?.id === INPUT_CONTROL_ID;
    if (!fromControl || !this._hasPicker || !this._isInteractive()) {
      return;
    }
    event.preventDefault();
    this.showPicker();
  };

  readonly #onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    if (this._pickerOpen && next && next !== this && !this.contains(next)) {
      this.hidePicker();
    }
  };

  readonly #onPickerSlotChange = (): void => {
    this._hasPicker = !!this._findPicker();
    if (!this._hasPicker) {
      this.hidePicker();
    }
    this._onPickerSlotChange();
  };

  readonly #onPopoverToggle = (event: CustomEvent<{ newState: 'open' | 'closed' }>): void => {
    event.stopPropagation();
    if (event.detail.newState === 'closed' && this._pickerOpen) {
      this._pickerOpen = false;
      this._onPickerClosed();
    }
  };
}
