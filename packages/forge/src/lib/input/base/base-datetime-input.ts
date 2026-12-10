import { DatetimeParseOptions, formatDate, isValidDatetimePattern, parseDate } from '@tylertech/forge-core';
import { InputMask, type FactoryOpts } from 'imask';
import { html, nothing, PropertyValues, TemplateResult, unsafeCSS } from 'lit';
import { query, state } from 'lit/decorators.js';
import { PopoverComponent } from '../../popover/popover.js';
import { BaseInputComponent, InputControl } from './base-input.js';
import { INPUT_CONTROL_ID } from './base-input-constants.js';
import { DATETIME_MASK_PLACEHOLDER_CHAR } from './datetime-mask.js';

import styles from './base-datetime-input.scss';

const FORMAT_OPTIONS = { numberingSystem: 'latn' };

const normalizeText = (text: string): string =>
  text
    .trim()
    .replace(/(^|\D)0+(?=\d)/g, '$1')
    .toLowerCase();

/**
 * The base for inputs that collect a date or time as text in a CLDR `format`.
 *
 * It masks the text to the format as the user types, reads and writes the value as a `Date`, validates that the text is a real date or
 * time, and shows an optional picker in a popover. A subclass supplies the mask, the labels, and what is shown in the picker.
 *
 * @csspart picker-button - The button that opens the picker.
 * @csspart popover - The popover that contains the picker.
 */
export abstract class BaseDatetimeInputComponent extends BaseInputComponent {
  public static override styles = [super.styles, unsafeCSS(styles)];

  /** The CLDR pattern that the value is written and read in. An invalid pattern falls back to the default of the input. */
  public abstract format: string;

  /** Used when `format` is empty or invalid. */
  protected abstract readonly _defaultFormat: string;

  /** What the value is called in validation messages, for example `date`. */
  protected abstract readonly _valueLabel: string;

  /** The accessible name of the picker button and popover. */
  protected abstract readonly _pickerLabel: string;

  /** The name of the icon in the picker button. It must be registered by the subclass. */
  protected abstract readonly _pickerIcon: string;

  /** Options for parsing the value. Strict parsing requires a complete date. */
  protected readonly _parseOptions: DatetimeParseOptions = {};

  @query('forge-popover')
  protected _popover?: PopoverComponent;

  @query('slot[name="picker"]')
  protected _pickerSlot?: HTMLSlotElement;

  @state() protected _hasPicker = false;
  @state() protected _pickerOpen = false;

  #customMessage = '';
  #mask?: InputMask<FactoryOpts>;
  #maskFormat?: string;
  #displayValue?: string;

  constructor() {
    super();
    this.addEventListener('keydown', this.#onKeydown);
    this.addEventListener('focusout', this.#onFocusOut);
  }

  /**
   * The value as a `Date`, or `null` when the input is empty or does not contain a valid value in the `format`.
   * Fields that are not in the `format` are the current day, or midnight. When set, only the fields in the `format` are used.
   */
  public get valueAsDate(): Date | null {
    return this._parse(this.value);
  }
  public set valueAsDate(date: Date | null) {
    this.value = date && !Number.isNaN(date.getTime()) ? this._format(date) : '';
  }

  /** Opens the picker. Does nothing without an element in the `picker` slot, or when the input is disabled or read only. */
  public showPicker(): void {
    const picker = this._findPicker();
    if (!picker || !this._popover || !this._isInteractive() || !this._isPickerReady(picker)) {
      return;
    }
    if (!this._pickerOpen) {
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
  }

  /** @ignore */
  public override setCustomValidity(message: string): void {
    this.#customMessage = message;
    super.setCustomValidity(message || this.#getInvalidValueMessage());
  }

  public override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);
    const previousFormat = changedProperties.get('format');
    if (this.hasUpdated && previousFormat !== undefined && this.value) {
      const date = this._parse(this.value, this._resolveFormat(previousFormat));
      if (date) {
        this.value = this._format(date);
      }
    }
  }

  public override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    if (this._pickerOpen && !this._isInteractive()) {
      this.hidePicker();
    }
  }

  /** Creates the IMask options for a valid `format`, or `null` when the format cannot be masked and the input accepts any text. */
  protected abstract _createMaskOptions(format: string): FactoryOpts | null;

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

  protected _isInteractive(): boolean {
    return !this.disabled && !this.readonly && !this.matches(':disabled');
  }

  protected _focusControl(): void {
    this.renderRoot.querySelector<HTMLElement>(`#${INPUT_CONTROL_ID}`)?.focus();
  }

  protected _resolveFormat(format = this.format): string {
    return format.trim() && isValidDatetimePattern(format) ? format : this._defaultFormat;
  }

  protected _format(date: Date): string {
    return formatDate(date, this._resolveFormat(), FORMAT_OPTIONS);
  }

  protected _parse(text: string, format = this._resolveFormat()): Date | null {
    const trimmed = text.trim();
    if (!trimmed) {
      return null;
    }
    const date = parseDate(trimmed, format, this._parseOptions);
    if (!date) {
      return null;
    }
    return normalizeText(formatDate(date, format, FORMAT_OPTIONS)) === normalizeText(trimmed) ? date : null;
  }

  protected override _getControlValue(): string {
    return this.#displayValue !== undefined && this.#stripPlaceholders(this.#displayValue) === this.value ? this.#displayValue : this.value;
  }

  protected override _supportsList(): boolean {
    return false;
  }

  protected override _updateControl(control: InputControl, changedProperties: PropertyValues): void {
    super._updateControl(control, changedProperties);
    this.#syncMask(control as HTMLInputElement);
    control.setCustomValidity(this.#customMessage || this.#getInvalidValueMessage());
  }

  protected override _getInputAccessory(): TemplateResult {
    return html`
      ${this._hasPicker
        ? html`
            <forge-icon-button
              class="picker-button"
              part="picker-button"
              density="small"
              shape="squared"
              aria-label=${this._pickerLabel}
              aria-haspopup="dialog"
              aria-expanded=${this._pickerOpen ? 'true' : 'false'}
              ?disabled=${!this._isInteractive()}
              @click=${this.#onButtonClick}>
              <forge-icon name=${this._pickerIcon}></forge-icon>
            </forge-icon-button>
          `
        : nothing}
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

  #syncMask(control: HTMLInputElement): void {
    const format = this._resolveFormat();
    const formatChanged = format !== this.#maskFormat;
    this.#maskFormat = format;

    if (formatChanged) {
      this.#destroyMask();
      const options = this._createMaskOptions(format);
      if (options) {
        this.#mask = new InputMask(control, { ...options, lazy: !this.#isControlFocused(control) });
        control.addEventListener('input', this.#onMaskedInput);
        control.addEventListener('focus', this.#onControlFocus);
        control.addEventListener('blur', this.#onControlBlur);
      }
    } else if (this.#mask && control.value !== this.#mask.value) {
      this.#mask.updateValue();
      this.#mask.updateControl();
    }

    this.#syncValueFromControl(control);
  }

  #destroyMask(): void {
    this.#mask?.destroy();
    this.#mask = undefined;
    this.#displayValue = undefined;
    const control = this.renderRoot.querySelector<HTMLInputElement>(`#${INPUT_CONTROL_ID}`);
    control?.removeEventListener('input', this.#onMaskedInput);
    control?.removeEventListener('focus', this.#onControlFocus);
    control?.removeEventListener('blur', this.#onControlBlur);
  }

  #isControlFocused(control: HTMLInputElement): boolean {
    return this.renderRoot instanceof ShadowRoot && this.renderRoot.activeElement === control;
  }

  #stripPlaceholders(text: string): string {
    const index = text.indexOf(DATETIME_MASK_PLACEHOLDER_CHAR);
    return index === -1 ? text : text.slice(0, index);
  }

  #syncValueFromControl(control: HTMLInputElement): void {
    if (!this.#mask) {
      return;
    }
    this.#displayValue = control.value;
    const value = this.#stripPlaceholders(control.value);
    if (value !== this.value) {
      this.value = value;
    }
  }

  #setPlaceholdersVisible(visible: boolean): void {
    const control = this.renderRoot.querySelector<HTMLInputElement>(`#${INPUT_CONTROL_ID}`);
    if (!this.#mask || !control) {
      return;
    }
    const pendingValue = this._getControlValue();
    if (control.value !== pendingValue) {
      control.value = pendingValue;
      this.#mask.updateValue();
    }
    const text = this.#stripPlaceholders(control.value);
    this.#mask.updateOptions({ lazy: !visible });
    this.#mask.value = text;
    if (visible) {
      control.setSelectionRange(text.length, text.length);
    }
    this.#syncValueFromControl(control);
  }

  readonly #onControlFocus = (): void => this.#setPlaceholdersVisible(true);

  readonly #onControlBlur = (): void => this.#setPlaceholdersVisible(false);

  readonly #onMaskedInput = (event: Event): void => {
    this.#syncValueFromControl(event.target as HTMLInputElement);
  };

  #getInvalidValueMessage(): string {
    return this.value.trim() && !this.valueAsDate ? `Enter a ${this._valueLabel} in the format ${this._resolveFormat()}.` : '';
  }

  readonly #onButtonClick = (): void => {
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
    if (next !== this && !(next && this.contains(next)) && !(this._pickerOpen && !next)) {
      this.#clearIncompleteValue();
    }
  };

  #clearIncompleteValue(): void {
    if (!this.value || this.valueAsDate || !this.#mask || this.#mask.masked.isComplete) {
      return;
    }
    this.value = '';
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  readonly #onPickerSlotChange = (): void => {
    this._hasPicker = !!this._findPicker();
    if (!this._hasPicker) {
      this.hidePicker();
    }
    this._onPickerSlotChange();
  };

  readonly #onPopoverToggle = (event: CustomEvent<{ newState: 'open' | 'closed' }>): void => {
    event.stopPropagation();
    if (event.detail.newState === 'closed') {
      this._pickerOpen = false;
    }
  };
}
