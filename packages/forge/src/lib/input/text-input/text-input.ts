import { CUSTOM_ELEMENT_NAME_PROPERTY } from '@tylertech/forge-core';
import { customElement, property } from 'lit/decorators.js';
import { PropertyValues } from 'lit';
import { createMask, InputMask, type FactoryOpts, type FactoryReturnMasked } from 'imask';
import { BaseInputComponent } from '../base/base-input.js';
import { TEXT_INPUT_TAG_NAME, TextInputType } from './text-input-constants.js';

declare global {
  interface HTMLElementTagNameMap {
    'forge-text-input': TextInputComponent;
  }
}

/**
 * @tag forge-text-input
 *
 * @summary A single-line text input with a label, support text, and built-in validation.
 *
 * @description
 * Use a text input to collect short free-form text such as names, email addresses, or search terms.
 */
@customElement(TEXT_INPUT_TAG_NAME)
export class TextInputComponent extends BaseInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = TEXT_INPUT_TAG_NAME;

  /**
   * The type of text to collect, which determines the on-screen keyboard and the built-in validation.
   * @default 'text'
   * @attribute
   */
  @property({ reflect: true })
  public type: TextInputType = 'text';

  /**
   * Whether and how the on-screen keyboard capitalizes text as the user types, using the same tokens as the native `autocapitalize` attribute
   * (`off`, `none`, `on`, `sentences`, `words`, or `characters`). Only affects virtual keyboards.
   * @default ''
   * @attribute
   */
  @property()
  public override autocapitalize = '';

  /**
   * The name to submit the direction of the text (`ltr` or `rtl`) under when the input is part of a form, in addition to the value. Requires a `name`.
   * @default ''
   * @attribute
   */
  @property()
  public dirname = '';

  /**
   * The minimum number of characters required.
   * @default null
   * @attribute minlength
   */
  @property({ type: Number, attribute: 'minlength' })
  public minLength: number | null = null;

  /**
   * The maximum number of characters allowed.
   * @default null
   * @attribute maxlength
   */
  @property({ type: Number, attribute: 'maxlength' })
  public maxLength: number | null = null;

  /**
   * A regular expression that the value must match.
   * @default ''
   * @attribute
   */
  @property()
  public pattern = '';

  /**
   * The [IMask](https://imask.js.org/guide.html) options used to format the text as the user types. The `value` is the masked text.
   * Masks are not applied when `type` is `'email'` because browsers do not expose the caret position for that type.
   * @default null
   */
  @property({ attribute: false })
  public mask: FactoryOpts | null = null;

  #mask?: InputMask<FactoryOpts>;
  #maskedControl?: HTMLInputElement;
  #valueMasker?: { options: FactoryOpts; masked: FactoryReturnMasked<FactoryOpts> };

  public override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);
    if (changedProperties.has('value') || changedProperties.has('mask') || changedProperties.has('type')) {
      this.value = this.#applyMask(this.value);
    }
  }

  #applyMask(value: string): string {
    const options = this.type === 'email' ? null : this.mask;
    if (!options) {
      this.#valueMasker = undefined;
      return value;
    }
    let valueMasker = this.#valueMasker;
    if (!valueMasker || valueMasker.options !== options) {
      valueMasker = { options, masked: createMask(options) };
      this.#valueMasker = valueMasker;
    }
    valueMasker.masked.resolve(value);
    return valueMasker.masked.displayValue;
  }

  protected override _supportsClear(): boolean {
    return true;
  }

  protected _getInputType(): string {
    return this.type;
  }

  protected override _getFormValue(): FormData | string {
    return this._getDirnameFormValue(this.dirname);
  }

  protected override _updateControl(control: HTMLInputElement, changedProperties: PropertyValues): void {
    super._updateControl(control, changedProperties);
    this._setControlAttribute(control, 'minlength', this.minLength);
    this._setControlAttribute(control, 'maxlength', this.maxLength);
    this._setControlAttribute(control, 'pattern', this.pattern);
    this._setControlAttribute(control, 'autocapitalize', this.autocapitalize);
    this.#syncMask(control, changedProperties);
  }

  #syncMask(control: HTMLInputElement, changedProperties: PropertyValues): void {
    const options = this.type === 'email' ? null : this.mask;
    if (!options || this.#maskedControl !== control) {
      this.#destroyMask();
    }
    if (!options) {
      return;
    }
    if (!this.#mask) {
      this.#mask = new InputMask(control, options);
      this.#maskedControl = control;
      control.addEventListener('input', this.#onMaskedInput);
    } else if (changedProperties.has('mask') || changedProperties.has('type')) {
      this.#mask.updateOptions(options);
    }
    if (control.value !== this.#mask.value) {
      this.#mask.updateValue();
      this.#mask.updateControl();
    }
    if (control.value !== this.value) {
      this.value = control.value;
    }
  }

  #destroyMask(): void {
    this.#mask?.destroy();
    this.#mask = undefined;
    this.#maskedControl?.removeEventListener('input', this.#onMaskedInput);
    this.#maskedControl = undefined;
  }

  readonly #onMaskedInput = (event: Event): void => {
    this.value = (event.target as HTMLInputElement).value;
  };
}
