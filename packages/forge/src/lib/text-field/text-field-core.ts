import { isInstanceOf } from '../core/utils/utils.js';
import { FieldLabelPosition, FIELD_CONSTANTS } from '../field/index.js';
import { BaseFieldCore, IBaseFieldCore } from '../field/base/base-field-core.js';
import { ITextFieldAdapter, TextFieldAdapter } from './text-field-adapter.js';
import {
  TextFieldInputAttributeObserver,
  TextFieldValueChangeListener,
  TEXT_FIELD_CONSTANTS,
  TextFieldObservedInputAttributes
} from './text-field-constants.js';

export interface ITextFieldCore extends IBaseFieldCore {
  readonly popoverTargetElement: HTMLElement;
  showClear: boolean;
}

export class TextFieldCore extends BaseFieldCore<ITextFieldAdapter> implements ITextFieldCore {
  private _showClear = false;
  private _inputReadonly = false;
  private _slotChangeListener: EventListener = this._onSlotChange.bind(this);
  private _inputAttributeListener: TextFieldInputAttributeObserver = this._onInputAttributeChange.bind(this);
  private _valueChangeListener: TextFieldValueChangeListener = this._onValueChange.bind(this);
  private _inputListener: EventListener = this._onInputChange.bind(this);
  private _clearButtonClickListener: EventListener = (evt: PointerEvent) => this._onClearButtonClick(evt);
  private _clearButtonMouseDownListener: EventListener = (evt: MouseEvent) => this._onClearButtonMouseDown(evt);

  constructor(protected _adapter: TextFieldAdapter) {
    super(_adapter);
  }

  public initialize(): void {
    this._adapter.tryApplyGlobalConfiguration(['labelPosition', 'variant']);
    this._adapter.addRootListener('slotchange', this._slotChangeListener);
    this._adapter.addRootListener('input', this._inputListener);
    this._initializeSlots();
  }

  public destroy(): void {
    this._adapter.removeRootListener('slotchange', this._slotChangeListener);
    this._adapter.removeRootListener('input', this._inputListener);
    this._adapter.removeValueChangeListener();
  }

  public get popoverTargetElement(): HTMLElement {
    return this._adapter.popoverTargetElement;
  }

  private _initializeSlots(): void {
    this._adapter.getAllSlotElements().forEach(slot => this._handleSlotChange(slot.name));
  }

  private _onSlotChange(evt: Event): void {
    const target = evt.target as HTMLSlotElement;
    this._handleSlotChange(target.name);
  }

  private _handleSlotChange(name: string): void {
    switch (name) {
      case 'label':
        this._adapter.tryConnectSlottedLabel();
        break;
      case '':
        this._adapter.handleDefaultSlotChange(this._inputAttributeListener);
        this._adapter.tryAddValueChangeListener(this, this._valueChangeListener);
        this._adapter.tryConnectSlottedLabel();
        this._tryFloatLabel();
        break;
    }
  }

  private _onInputAttributeChange(name: TextFieldObservedInputAttributes, value: string | null): void {
    switch (name) {
      case 'disabled':
        this.disabled = value !== null;
        break;
      case 'placeholder':
        this._tryFloatLabel();
        break;
      case 'readonly':
        this._inputReadonly = value !== null;
        this._adapter.setFieldProperty('readonly', this._inputReadonly);
        this._toggleClearButtonVisibility();
        break;
    }
  }

  private _onClearButtonClick(evt: Event): void {
    const event = new CustomEvent(TEXT_FIELD_CONSTANTS.events.CLEAR, {
      bubbles: true,
      cancelable: true,
      composed: true
    });
    this._adapter.dispatchHostEvent(event);
    if (!event.defaultPrevented) {
      this._adapter.clearInput();
    }
  }

  private _onClearButtonMouseDown(evt: MouseEvent): void {
    evt.preventDefault(); // Prevent focus change to avoid blur event
  }

  /** Responds to the `input` event from the <input> element. */
  private _onInputChange(evt: InputEvent & { target: HTMLInputElement }): void {
    let floatLabel;

    // Handle the special case where a number input allows invalid characters to be entered.
    // In this case, we need to force the label to float.
    if (isInstanceOf<InputEvent>(evt, InputEvent.name) && evt.target.type === 'number' && (evt.data != null || evt.target.validity.badInput)) {
      floatLabel = true;
    }

    this._syncValueChange({ floatLabel });
  }

  /** Called from the `value` property setter on the <input> element. */
  private _onValueChange(): void {
    this._syncValueChange();
  }

  private _syncValueChange({ floatLabel = undefined }: { floatLabel?: boolean } = {}): void {
    this._tryFloatLabel(floatLabel);
    this._toggleClearButtonVisibility();
  }

  private _toggleClearButtonVisibility(): void {
    this._adapter.toggleClearButtonVisibility(this._showClear && this._hasValue && !this.disabled && !this._inputReadonly);
  }

  public get showClear(): boolean {
    return this._showClear;
  }
  public set showClear(value: boolean) {
    if (this._showClear !== value) {
      this._showClear = value;
      this._adapter.toggleHostAttribute(TEXT_FIELD_CONSTANTS.attributes.SHOW_CLEAR, value);

      if (value) {
        this._adapter.connectClearButton(this._clearButtonClickListener, this._clearButtonMouseDownListener);
      } else {
        this._adapter.disconnectClearButton(this._clearButtonClickListener, this._clearButtonMouseDownListener);
      }
      this._toggleClearButtonVisibility();
    }
  }

  public override get invalid(): boolean {
    return super.invalid;
  }
  public override set invalid(value: boolean) {
    super.invalid = value;
    this._adapter.setInvalid(value);
  }

  public override get disabled(): boolean {
    return super.disabled;
  }
  public override set disabled(value: boolean) {
    if (this._disabled !== value) {
      this._disabled = value;
      this._adapter.toggleHostAttribute(FIELD_CONSTANTS.attributes.DISABLED, value);
      this._adapter.setFieldProperty('disabled', value);
      this._adapter.disableInput(value);
      this._toggleClearButtonVisibility();
    }
  }

  public override get labelPosition(): FieldLabelPosition {
    return super.labelPosition;
  }
  public override set labelPosition(value: FieldLabelPosition) {
    if (this._labelPosition !== value) {
      this._labelPosition = value;
      this._adapter.toggleHostAttribute(FIELD_CONSTANTS.attributes.LABEL_POSITION, true, value);
      this._adapter.setFieldProperty('labelPosition', value);
      this._tryFloatLabel();
    }
  }
}
