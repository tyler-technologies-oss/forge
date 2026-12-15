import { CUSTOM_ELEMENT_NAME_PROPERTY, tryDefine } from '@tylertech/forge-core';
import { html, nothing, PropertyValues, TemplateResult, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';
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

const ANY_STEP_SCALE = 20;

const getDecimalPlaces = (value: number | null): number => {
  if (value === null || !Number.isFinite(value)) {
    return 0;
  }
  const [mantissa, exponent = '0'] = `${value}`.split('e');
  const [, fraction = ''] = mantissa.split('.');
  return Math.max(0, fraction.length - Number(exponent));
};

const parseNumber = (value: string | null): number | null => {
  if (value === null || value.trim() === '') {
    return null;
  }
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

/**
 * @tag forge-number-input
 *
 * @summary A numeric input with optional minimum, maximum, and step constraints.
 *
 * @description
 * Use a number input to collect numeric values, such as quantities or amounts. The `value` is a string like a native input;
 * use `valueAsNumber` to read or write it as a number.
 */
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
   * Hides the spinner controls.
   */
  @property({ type: Boolean, attribute: 'no-spinner' })
  public noSpinner = false;

  #mask?: InputMask<MaskedNumberOptions>;
  #typedValue = '';
  #typing = false;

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
    this.#applyStep(control => (control.value = `${Number(control.value) + (this.step === 'any' ? n : (this.step ?? 1) * n)}`));
  }

  /**
   * Decreases the value by `step * n`, following the same rules as the native input.
   * @param n The number of steps. Defaults to `1`.
   */
  public stepDown(n = 1): void {
    this.#applyStep(control => (control.value = `${Number(control.value) - (this.step === 'any' ? n : (this.step ?? 1) * n)}`));
  }

  protected override _supportsClear(): boolean {
    return true;
  }

  protected _getInputType(): string {
    return 'text';
  }

  public override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    const constraintsChanged = ['min', 'max', 'step'].some(name => changedProperties.has(name));
    if (constraintsChanged || (changedProperties.has('value') && !this.#typing && this.value !== this.#typedValue)) {
      this.value = this.#normalize(this.value);
    }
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
    if (this.step === 'any') {
      return ANY_STEP_SCALE;
    }
    const step = this.step !== null && this.step > 0 ? this.step : 1;
    return Math.max(getDecimalPlaces(step), getDecimalPlaces(this.min));
  }

  #getMaskOptions(): MaskedNumberOptions {
    return {
      mask: Number,
      radix: '.',
      thousandsSeparator: '',
      scale: this.#getScale(),
      min: this.min ?? Number.MIN_SAFE_INTEGER,
      max: this.max ?? Number.MAX_SAFE_INTEGER,
      autofix: true,
      normalizeZeros: false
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
    }
    if (control.value !== this.value) {
      this.value = control.value;
    }
  }

  #normalize(value: string): string {
    const masked = createMask(this.#getMaskOptions());
    masked.resolve(value);
    return masked.value;
  }

  readonly #onBeforeMaskedInput = (): void => {
    this.#typing = true;
  };

  readonly #onMaskedInput = (event: Event): void => {
    this.#typing = false;
    this.#typedValue = (event.target as HTMLInputElement).value;
    this.value = this.#typedValue;
  };

  readonly #commitMask = (): void => {
    this.#mask?.updateValue();
    this.#mask?.masked.doCommit();
    this.#mask?.updateControl();
  };

  #applyStep(step: (control: HTMLInputElement) => void): void {
    if (this.disabled || this.readonly) {
      return;
    }
    const control = this.renderRoot.querySelector('input');
    if (!control) {
      return;
    }
    control.value = this.value;
    step(control);
    this.value = this.#normalize(control.value);
  }
}

tryDefine(NUMBER_INPUT_TAG_NAME, NumberInputComponent);
