import { DatetimeParseOptions, formatDate, isValidDatetimePattern, parseDate } from '@tylertech/forge-core';
import { createMask, InputMask, type FactoryOpts, type FactoryReturnMasked } from 'imask';
import { html, PropertyValues, TemplateResult, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';
import { InputControl } from './base-input.js';
import { BasePickerInputComponent } from './base-picker-input.js';
import { INPUT_CONTROL_ID } from './base-input-constants.js';
import { DATETIME_STEP_UNIT_MS, DatetimeConstraintType, parseDatetimeConstraint, toDatetimeConstraintValue } from './datetime-constraints.js';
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
 * time, and shows an optional picker in a popover (see `BasePickerInputComponent`). A subclass supplies the mask, the labels, and what is shown in the picker.
 *
 * @csspart picker-button - The button that opens the picker.
 */
export abstract class BaseDatetimeInputComponent extends BasePickerInputComponent {
  public static override styles = [super.styles, unsafeCSS(styles)];

  /** The CLDR pattern that the value is written and read in. An invalid pattern falls back to the default of the input. */
  public abstract format: string;

  /** Used when `format` is empty or invalid. */
  protected abstract readonly _defaultFormat: string;

  /** What the value is called in validation messages, for example `date`. */
  protected abstract readonly _valueLabel: string;

  /** The name of the icon in the picker button. It must be registered by the subclass. */
  protected abstract readonly _pickerIcon: string;

  /** The kind of value that `min`, `max`, and `step` apply to. */
  protected abstract readonly _constraintType: DatetimeConstraintType;

  /** The unit that `step` is measured in, as shown in validation messages. */
  protected abstract readonly _stepUnit: string;

  /**
   * The earliest value allowed. A string must be in the ISO form of the native input of the same type (`yyyy-MM-dd` for a date, `HH:mm` or `HH:mm:ss` for a time,
   * and `yyyy-MM-ddTHH:mm` or `yyyy-MM-ddTHH:mm:ss` for a date and time). Only the part of a `Date` that matters to the input is used. An empty input is always within range.
   * @default null
   * @attribute
   */
  @property()
  public min: Date | string | null = null;

  /**
   * The latest value allowed, in the same forms as `min`. For a time, a `max` that is earlier than the `min` describes a range that crosses midnight.
   * @default null
   * @attribute
   */
  @property()
  public max: Date | string | null = null;

  /**
   * The granularity that the value must adhere to, counted from `min` (or from midnight when there is no `min`): in days for a date, and in seconds for a time or
   * a date and time. There is no step constraint unless it is set.
   * @default null
   * @attribute
   */
  @property({ type: Number })
  public step: number | null = null;

  /** Options for parsing the value. Strict parsing requires a complete date. */
  protected readonly _parseOptions: DatetimeParseOptions = {};

  #mask?: InputMask<FactoryOpts>;
  #maskFormat?: string;
  #displayValue?: string;
  #valueMasker?: { format: string; masked: FactoryReturnMasked<FactoryOpts> | null };

  constructor() {
    super();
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

  public override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);
    const previousFormat = changedProperties.get('format');
    if (this.hasUpdated && previousFormat !== undefined && this.value) {
      const date = this._parse(this.value, this._resolveFormat(previousFormat));
      if (date) {
        this.value = this._format(date);
      }
    }
    if (changedProperties.has('value') || changedProperties.has('format')) {
      this.value = this.#applyMask(this.value);
    }
  }

  #applyMask(value: string): string {
    const format = this._resolveFormat();
    if (this.#valueMasker?.format !== format) {
      const options = this._createMaskOptions(format);
      this.#valueMasker = { format, masked: options ? createMask({ ...options, lazy: true }) : null };
    }
    const masked = this.#valueMasker.masked;
    if (!masked || !value) {
      return value;
    }
    masked.resolve(value);
    return this.#stripPlaceholders(masked.value);
  }

  /** Creates the IMask options for a valid `format`, or `null` when the format cannot be masked and the input accepts any text. */
  protected abstract _createMaskOptions(format: string): FactoryOpts | null;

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

  protected override _updateControl(control: InputControl, changedProperties: PropertyValues): void {
    super._updateControl(control, changedProperties);
    this.#syncMask(control as HTMLInputElement);
  }

  protected override _getConstraintMessage(): string {
    return this.#getInvalidValueMessage() || this.#getRangeMessage() || this.#getStepMessage();
  }

  protected override _renderPickerButton(): TemplateResult {
    return html`
      <forge-icon-button
        class="picker-button"
        part="picker-button"
        density="small"
        shape="squared"
        aria-label=${this._pickerLabel}
        aria-haspopup="dialog"
        aria-expanded=${this._pickerOpen ? 'true' : 'false'}
        ?disabled=${!this._isInteractive()}
        @click=${this._onPickerButtonClick}>
        <forge-icon name=${this._pickerIcon}></forge-icon>
      </forge-icon-button>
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

  #getConstraintDate(value: Date | string | null): Date | null {
    return parseDatetimeConstraint(value, this._constraintType);
  }

  #getRangeMessage(): string {
    const date = this.valueAsDate;
    const min = this.#getConstraintDate(this.min);
    const max = this.#getConstraintDate(this.max);
    if (!date || (!min && !max)) {
      return '';
    }
    const type = this._constraintType;
    const value = toDatetimeConstraintValue(date, type);
    const minValue = min ? toDatetimeConstraintValue(min, type) : null;
    const maxValue = max ? toDatetimeConstraintValue(max, type) : null;
    const label = this._valueLabel;

    if (type === 'time' && min && max && minValue !== null && maxValue !== null && minValue > maxValue) {
      return value >= minValue || value <= maxValue ? '' : `Enter a ${label} between ${this._format(min)} and ${this._format(max)}.`;
    }
    if (min && minValue !== null && value < minValue) {
      return `Enter a ${label} no earlier than ${this._format(min)}.`;
    }
    return max && maxValue !== null && value > maxValue ? `Enter a ${label} no later than ${this._format(max)}.` : '';
  }

  #getStepMessage(): string {
    const date = this.valueAsDate;
    const step = Number(this.step);
    if (!date || !(step > 0)) {
      return '';
    }
    const type = this._constraintType;
    const min = this.#getConstraintDate(this.min);
    const origin = min ? toDatetimeConstraintValue(min, type) : 0;
    const offset = toDatetimeConstraintValue(date, type) - origin;
    if (Number.isInteger(offset / (step * DATETIME_STEP_UNIT_MS[type]))) {
      return '';
    }
    return `Enter a ${this._valueLabel} in steps of ${step} ${this._stepUnit}${step === 1 ? '' : 's'}${min ? ` from ${this._format(min)}` : ''}.`;
  }

  readonly #onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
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
}
