import { CUSTOM_ELEMENT_NAME_PROPERTY } from '@tylertech/forge-core';
import { html, nothing, PropertyValues, TemplateResult, unsafeCSS } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { BaseInputComponent } from '../base/base-input.js';
import { NUMBER_INPUT_TAG_NAME, NumberInputStep } from './number-input-constants.js';
import { IconRegistry } from '../../icon/index.js';
import { tylIconKeyboardArrowUp } from '@tylertech/tyler-icons';
import { createMask, InputMask, type MaskedNumberOptions } from 'imask';

import '../../icon/icon.js';

import styles from './number-input.scss';

declare global {
  interface HTMLElementTagNameMap {
    'forge-number-input': NumberInputComponent;
  }
}

const UNLIMITED_SCALE = Number.MAX_SAFE_INTEGER;
const UNMASKED_RADIX = '.';
const MAX_STEP_PRECISION = 15;
const MASK_OPTION_PROPERTIES = [
  'min',
  'max',
  'step',
  'constrain',
  'fractionalDigits',
  'thousandsSeparator',
  'padZeros',
  'trimZeros',
  'radix',
  'mapToRadix',
  'autofix'
];

const parseNumber = (value: string | null): number | null => {
  if (value === null || value.trim() === '') {
    return null;
  }
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

const countDecimals = (value: number): number => {
  const [mantissa, exponent] = `${value}`.split('e');
  const fractionDigits = mantissa.split('.')[1]?.length ?? 0;
  return Math.max(0, fractionDigits - Number(exponent ?? 0));
};

const getScale = (...values: number[]): number => 10 ** Math.min(Math.max(...values.map(countDecimals)), MAX_STEP_PRECISION);

/**
 * @tag forge-number-input
 *
 * @summary A numeric input with optional minimum, maximum, and step constraints.
 *
 * @description
 * Use a number input to collect numeric values, such as quantities or amounts. The `value` is a string like a native input;
 * use `valueAsNumber` to read or write it as a number.
 */
@customElement(NUMBER_INPUT_TAG_NAME)
export class NumberInputComponent extends BaseInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = NUMBER_INPUT_TAG_NAME;

  public static override styles = [super.styles, unsafeCSS(styles)];

  static {
    IconRegistry.define([tylIconKeyboardArrowUp]);
  }

  /**
   * The smallest value allowed.
   * @default null
   * @attribute
   */
  @property({ type: Number })
  public min: number | null = null;

  /**
   * The largest value allowed.
   * @default null
   * @attribute
   */
  @property({ type: Number })
  public max: number | null = null;

  /**
   * The granularity that the value must adhere to, or `'any'` to allow any decimal value. Defaults to `1` when unset.
   * @default null
   * @attribute
   */
  @property({ converter: { fromAttribute: (value: string | null): NumberInputStep | null => (value === 'any' ? 'any' : parseNumber(value)) } })
  public step: NumberInputStep | null = null;

  /**
   * Whether `min` and `max` limit what can be entered. When `false`, a value outside the range can still be entered but is invalid.
   * @default false
   * @attribute
   */
  @property({ type: Boolean })
  public constrain = false;

  /**
   * The maximum number of digits after the decimal mark. Any number of fractional digits is allowed when unset.
   * @default null
   * @attribute fractional-digits
   */
  @property({ type: Number, attribute: 'fractional-digits' })
  public fractionalDigits: number | null = null;

  /**
   * The character that separates groups of thousands in the displayed text. The `value` never contains it.
   * @default ''
   * @attribute thousands-separator
   */
  @property({ attribute: 'thousands-separator' })
  public thousandsSeparator = '';

  /**
   * Whether to pad the fractional digits with zeros up to `fractionalDigits` when the change is committed. Has no effect when `fractionalDigits` is unset.
   * @default false
   * @attribute pad-zeros
   */
  @property({ type: Boolean, attribute: 'pad-zeros' })
  public padZeros = false;

  /**
   * Whether to remove insignificant leading and trailing zeros when the change is committed.
   * @default false
   * @attribute trim-zeros
   */
  @property({ type: Boolean, attribute: 'trim-zeros' })
  public trimZeros = false;

  /**
   * The character that separates the integer part from the fractional part in the displayed text. The `value` always uses `.`.
   * @default '.'
   * @attribute
   */
  @property()
  public radix = '.';

  /** The characters that the user can type in place of `radix`. */
  @property({ attribute: false })
  public mapToRadix: string[] = [UNMASKED_RADIX];

  /**
   * Whether a typed number outside of `min` and `max` is replaced with the nearest limit instead of being rejected. Only applies when `constrain` is set.
   * Pass `'pad'` to also pad the number with zeros up to the limit.
   * @default true
   * @attribute
   */
  @property({ converter: { fromAttribute: (value: string | null): boolean | 'pad' => (value === 'pad' ? 'pad' : value !== 'false') } })
  public autofix: boolean | 'pad' = true;

  /**
   * Hides the spinner controls.
   */
  @property({ type: Boolean, attribute: 'no-spinner' })
  public noSpinner = false;

  #mask?: InputMask<MaskedNumberOptions>;
  #display = '';
  #displayedValue = '';
  #typing = false;
  #pendingChange = false;

  constructor() {
    super();
    this.addEventListener('keydown', this.#onKeydown);
  }

  /** The value as a number, or `NaN` when the input is empty or does not contain a valid number. */
  public get valueAsNumber(): number {
    return this.value === '' ? NaN : Number(this.value);
  }
  public set valueAsNumber(value: number) {
    this.value = Number.isNaN(value) ? '' : `${value}`;
  }

  /**
   * Increases the value by `step * n`, following the same rules as the native input.
   * @param n The number of steps. Defaults to `1`.
   */
  public stepUp(n = 1): void {
    this.#applyStep(n);
  }

  /**
   * Decreases the value by `step * n`, following the same rules as the native input.
   * @param n The number of steps. Defaults to `1`.
   */
  public stepDown(n = 1): void {
    this.#applyStep(-n);
  }

  protected override _supportsClear(): boolean {
    return true;
  }

  protected _getInputType(): string {
    return 'text';
  }

  public override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    const maskChanged = MASK_OPTION_PROPERTIES.some(name => changedProperties.has(name));
    if (maskChanged || (changedProperties.has('value') && !this.#typing && this.value !== this.#displayedValue)) {
      this.#applyValue();
    }
  }

  protected override _getControlValue(): string {
    if (this.#typing) {
      return this.renderRoot.querySelector('input')?.value ?? this.value;
    }
    return this.value === this.#displayedValue ? this.#display : this.#format(this.value);
  }

  protected override _getValueFromControl(text: string): string {
    return this.#toValue(text);
  }

  protected override _getConstraintMessage(): string {
    return this.#getConstraintViolation().message;
  }

  protected override _getConstraintFlags(): ValidityStateFlags {
    return this.#getConstraintViolation().flags;
  }

  protected override _updateControl(control: HTMLInputElement, changedProperties: PropertyValues): void {
    super._updateControl(control, changedProperties);
    this._setControlAttribute(control, 'inputmode', this.#getScale() > 0 ? 'decimal' : 'numeric');
    this._setControlAttribute(control, 'min', this.min);
    this._setControlAttribute(control, 'max', this.max);
    this._setControlAttribute(control, 'step', this.step);
    this._setControlAttribute(control, 'role', 'spinbutton');
    this._setControlAttribute(control, 'aria-valuemin', this.min);
    this._setControlAttribute(control, 'aria-valuemax', this.max);
    this._setControlAttribute(control, 'aria-valuenow', Number.isNaN(this.valueAsNumber) ? null : this.valueAsNumber);
    this.#syncMask(control);
  }

  #getConstraintViolation(): { message: string; flags: ValidityStateFlags } {
    const current = this.valueAsNumber;
    if (Number.isNaN(current)) {
      return { message: '', flags: {} };
    }
    if (this.min !== null && current < this.min) {
      return { message: `Value must be greater than or equal to ${this.min}.`, flags: { rangeUnderflow: true } };
    }
    if (this.max !== null && current > this.max) {
      return { message: `Value must be less than or equal to ${this.max}.`, flags: { rangeOverflow: true } };
    }
    if (this.step !== 'any') {
      const stepSize = this.#getStepSize();
      const base = this.#getStepBase();
      const scale = getScale(current, stepSize, base);
      if ((Math.round(current * scale) - Math.round(base * scale)) % Math.round(stepSize * scale) !== 0) {
        return { message: `Value must be a multiple of ${stepSize}.`, flags: { stepMismatch: true } };
      }
    }
    return { message: '', flags: {} };
  }

  #getStepBase(): number {
    return this.min ?? parseNumber(this.getAttribute('value')) ?? 0;
  }

  #getStepSize(): number {
    return this.step !== null && this.step !== 'any' && this.step > 0 ? this.step : 1;
  }

  protected override _getInputAccessory(): TemplateResult | typeof nothing {
    return this.noSpinner
      ? nothing
      : html`
          <div class="spinner" part="spinner">
            <forge-icon class="spinner-icon spinner-up" name="keyboard_arrow_up" @click=${() => this.stepUp()}></forge-icon>
            <forge-icon class="spinner-icon spinner-down" name="keyboard_arrow_up" @click=${() => this.stepDown()}></forge-icon>
          </div>
        `;
  }

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (this.noSpinner || this.disabled || this.readonly || event.defaultPrevented) {
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.stepUp();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.stepDown();
    }
  };

  #getScale(): number {
    return this.fractionalDigits === null ? UNLIMITED_SCALE : Math.max(0, Math.floor(this.fractionalDigits));
  }

  #getMaskOptions(): MaskedNumberOptions {
    return {
      mask: Number,
      radix: this.radix,
      mapToRadix: this.mapToRadix,
      thousandsSeparator: this.thousandsSeparator,
      scale: this.#getScale(),
      min: (this.constrain ? this.min : null) ?? Number.MIN_SAFE_INTEGER,
      max: (this.constrain ? this.max : null) ?? Number.MAX_SAFE_INTEGER,
      autofix: this.autofix,
      normalizeZeros: this.trimZeros,
      padFractionalZeros: this.fractionalDigits !== null && this.padZeros
    };
  }

  #syncMask(control: HTMLInputElement): void {
    if (this.#mask) {
      this.#mask.updateOptions(this.#getMaskOptions());
      if (control.value !== this.#mask.value) {
        this.#mask.updateValue();
      }
    } else {
      this.#mask = new InputMask(control, this.#getMaskOptions());
      control.addEventListener('input', this.#onBeforeMaskedInput, { capture: true });
      control.addEventListener('input', this.#onMaskedInput);
      control.addEventListener('change', this.#commitMask, { capture: true });
      control.addEventListener('blur', this.#onStepBlur);
    }
  }

  #toValue(text: string): string {
    const withoutSeparators = this.thousandsSeparator ? text.split(this.thousandsSeparator).join('') : text;
    return this.radix === UNMASKED_RADIX ? withoutSeparators : withoutSeparators.replace(this.radix, UNMASKED_RADIX);
  }

  #format(value: string): string {
    const masked = createMask(this.#getMaskOptions());
    masked.rawInputValue = value.replace(UNMASKED_RADIX, this.radix);
    return masked.value;
  }

  #setDisplay(text: string): void {
    this.#display = text;
    this.#displayedValue = this.#toValue(text);
    this.value = this.#displayedValue;
  }

  #applyValue(): void {
    this.#setDisplay(this.#format(this.value));
  }

  readonly #onBeforeMaskedInput = (): void => {
    this.#typing = true;
  };

  readonly #onMaskedInput = (event: Event): void => {
    this.#typing = false;
    this.#setDisplay((event.target as HTMLInputElement).value);
  };

  readonly #onStepBlur = (): void => {
    if (!this.#pendingChange) {
      return;
    }
    this.#pendingChange = false;
    this.dispatchEvent(new Event('change', { bubbles: true }));
  };

  readonly #commitMask = (): void => {
    this.#pendingChange = false;
    this.#mask?.updateValue();
    this.#mask?.masked.doCommit();
    this.#mask?.updateControl();
    const control = this.renderRoot.querySelector('input');
    if (control) {
      this.#setDisplay(control.value);
    }
  };

  #getSteppedValue(current: number, count: number): number | null {
    const isAny = this.step === 'any';
    const stepSize = isAny ? 1 : this.#getStepSize();
    const base = this.#getStepBase();
    const scale = getScale(current, stepSize, base, this.max ?? 0);
    const scaledStep = Math.round(stepSize * scale);
    const scaledBase = Math.round(base * scale);
    const scaledCurrent = Math.round(current * scale);
    const align = (scaledValue: number, round: (steps: number) => number): number =>
      isAny ? scaledValue : scaledBase + round((scaledValue - scaledBase) / scaledStep) * scaledStep;

    let next = align(scaledCurrent, Math.round) + scaledStep * count;
    if (this.min !== null && next < Math.round(this.min * scale)) {
      next = align(Math.round(this.min * scale), Math.ceil);
    }
    if (this.max !== null && next > Math.round(this.max * scale)) {
      next = align(Math.round(this.max * scale), Math.floor);
    }
    if ((count > 0 && next < scaledCurrent) || (count < 0 && next > scaledCurrent)) {
      return null;
    }
    return next / scale;
  }

  #applyStep(count: number): void {
    if (this.disabled || this.readonly) {
      return;
    }
    const next = this.#getSteppedValue(Number(this.value), count);
    if (next === null) {
      return;
    }
    const value = this.#toValue(this.#format(`${next}`));
    if (value === this.value) {
      return;
    }
    this.value = value;
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.#pendingChange = this.renderRoot.querySelector('input') === (this.renderRoot as ShadowRoot).activeElement;
  }
}
