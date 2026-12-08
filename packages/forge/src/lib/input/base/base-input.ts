import { html, nothing, PropertyValues, TemplateResult, unsafeCSS } from 'lit';
import { property, query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { BaseLitElement } from '../../core/base/base-lit-element.js';
import { FormRestoreState } from '../../core/utils/form-utils.js';
import { hideWhenEmpty, removeEmptyAttribute } from '../../core/utils/lit-utils.js';
import { INPUT_CONTROL_ID, INPUT_SUPPORT_TEXT_ID } from './base-input-constants.js';

import styles from './base-input.scss';

/**
 * The shared base for all Forge input components.
 *
 * Renders a native `<input>` inside of the shadow root and wraps it with a label, start/end slots, and support text. Handles
 * form association, constraint validation, and the standard events so that concrete inputs only need to describe what makes
 * them different (their input `type` and any type-specific constraints).
 *
 * @cssproperty --forge-input-background - The background color of the container.
 * @cssproperty --forge-input-color - The text color of the input.
 * @cssproperty --forge-input-placeholder-color - The color of the placeholder text.
 * @cssproperty --forge-input-shape - The border radius of the container.
 * @cssproperty --forge-input-height - The block size of the container.
 * @cssproperty --forge-input-dense-height - The block size of the container when dense.
 * @cssproperty --forge-input-padding-inline - The inline padding of the container.
 * @cssproperty --forge-input-gap - The spacing between the input and the start/end content.
 * @cssproperty --forge-input-outline-style - The style of the container outline.
 * @cssproperty --forge-input-outline-width - The width of the container outline.
 * @cssproperty --forge-input-outline-color - The color of the container outline.
 * @cssproperty --forge-input-outline-color-hover - The color of the container outline when hovered.
 * @cssproperty --forge-input-focus-color - The color of the focus indicator.
 * @cssproperty --forge-input-focus-indicator-width - The width of the focus indicator.
 * @cssproperty --forge-input-invalid-color - The color of the container outline and focus indicator when invalid.
 * @cssproperty --forge-input-label-color - The color of the label.
 * @cssproperty --forge-input-label-gap - The spacing between the label and the container.
 * @cssproperty --forge-input-required-content - The content shown after the label when the input is required.
 * @cssproperty --forge-input-required-padding - The spacing between the label and the required content.
 * @cssproperty --forge-input-support-text-color - The color of the support text.
 * @cssproperty --forge-input-support-text-invalid-color - The color of the validation message.
 * @cssproperty --forge-input-support-text-padding-inline - The inline padding of the support text.
 * @cssproperty --forge-input-disabled-background - The background color of the container when disabled.
 * @cssproperty --forge-input-disabled-opacity - The opacity of the container when disabled.
 * @cssproperty --forge-input-disabled-cursor - The cursor of the container when disabled.
 *
 * @csspart root - The root element.
 * @csspart label - The label element.
 * @csspart container - The element that contains the input and the start/end content.
 * @csspart start - The container for the start slot.
 * @csspart control - The native input element.
 * @csspart end - The container for the end slot.
 * @csspart support-text - The support text or validation message element.
 *
 * @slot start - Content placed before the input, such as an icon.
 * @slot end - Content placed after the input, such as an icon button.
 *
 * @event {Event} input - Dispatches as the user edits the value.
 * @event {Event} change - Dispatches when the user commits a change to the value.
 */
export abstract class BaseInputComponent extends BaseLitElement {
  public static readonly formAssociated = true;

  public static override shadowRootOptions: ShadowRootInit = { ...BaseLitElement.shadowRootOptions, delegatesFocus: true };

  public static override styles = unsafeCSS(styles);

  /**
   * The name used when submitting the value as part of a form.
   * @default ''
   * @attribute
   */
  @property({ reflect: true, converter: { toAttribute: removeEmptyAttribute } })
  public name = '';

  /**
   * The current value.
   * @default ''
   * @attribute
   */
  @property()
  public value = '';

  /**
   * The visible label.
   * @default ''
   * @attribute
   */
  @property()
  public label = '';

  /**
   * Helper text shown below the input. Replaced by the validation message when the input is invalid.
   * @default ''
   * @attribute support-text
   */
  @property({ attribute: 'support-text' })
  public supportText = '';

  /**
   * Hint text shown when the input is empty.
   * @default ''
   * @attribute
   */
  @property()
  public placeholder = '';

  /**
   * The autofill behavior, using the same tokens as the native `autocomplete` attribute.
   * @default ''
   * @attribute
   */
  @property()
  public autocomplete = '';

  /**
   * Whether the input is disabled.
   * @default false
   * @attribute
   */
  @property({ type: Boolean, reflect: true })
  public disabled = false;

  /**
   * Whether the value can be viewed but not edited.
   * @default false
   * @attribute
   */
  @property({ type: Boolean, reflect: true })
  public readonly = false;

  /**
   * Whether a value is required for the form to be valid.
   * @default false
   * @attribute
   */
  @property({ type: Boolean, reflect: true })
  public required = false;

  /**
   * Whether to render the input in a compact style.
   * @default false
   * @attribute
   */
  @property({ type: Boolean, reflect: true })
  public dense = false;

  @query(`#${INPUT_CONTROL_ID}`) private _control?: HTMLInputElement;

  readonly #internals: ElementInternals;
  #formDisabled = false;
  #interacted = false;
  #renderedMessage = '';

  constructor() {
    super();
    this.#internals = this.attachInternals();
    this.addEventListener('invalid', this.#onInvalid);
  }

  /** The form that the input is associated with. */
  public get form(): HTMLFormElement | null {
    return this.#internals.form;
  }

  /** The `<label>` elements associated with the input. */
  public get labels(): NodeList {
    return this.#internals.labels;
  }

  /** The default value, as set by the `value` attribute. Used when the form is reset. */
  public get defaultValue(): string {
    return this.getAttribute('value') ?? '';
  }
  public set defaultValue(value: string) {
    this.setAttribute('value', value);
  }

  /** The validity state of the input. */
  public get validity(): ValidityState {
    return this.#internals.validity;
  }

  /** The message that describes why the input is invalid, or an empty string if it is valid. */
  public get validationMessage(): string {
    return this.#internals.validationMessage;
  }

  /** Whether the input participates in constraint validation. */
  public get willValidate(): boolean {
    return this.#internals.willValidate;
  }

  /** Returns `true` if the input satisfies its constraints. Dispatches an `invalid` event if it does not. */
  public checkValidity(): boolean {
    return this.#internals.checkValidity();
  }

  /** Same as `checkValidity()`, but also shows the validation message to the user. */
  public reportValidity(): boolean {
    return this.#internals.reportValidity();
  }

  /**
   * Marks the input as invalid with a custom message. Pass an empty string to clear the custom error.
   * @param message The custom validation message.
   */
  public setCustomValidity(message: string): void {
    this._control?.setCustomValidity(message);
    this.#syncValidity();
  }

  /** Selects all of the text in the input. */
  public select(): void {
    this._control?.select();
  }

  /** @ignore */
  public formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    this.requestUpdate();
  }

  /** @ignore */
  public formResetCallback(): void {
    this.#interacted = false;
    this.value = this.defaultValue;
  }

  /** @ignore */
  public formStateRestoreCallback(state: FormRestoreState | null): void {
    this.value = typeof state === 'string' ? state : '';
  }

  /** The native `type` of the underlying input. */
  protected abstract _getInputType(): string;

  /**
   * Applies attributes that are specific to a concrete input to the native input. Called after every update, before validity is evaluated.
   * @param control The native input element.
   * @param changedProperties The properties that changed in this update.
   */
  protected _updateControl(control: HTMLInputElement, changedProperties: PropertyValues): void {}

  /**
   * Sets an attribute on the native input, or removes it when the value is empty.
   * @param control The native input element.
   * @param name The attribute name.
   * @param value The attribute value.
   */
  protected _setControlAttribute(control: HTMLInputElement, name: string, value: string | number | null | undefined): void {
    if (value === null || value === undefined || value === '') {
      control.removeAttribute(name);
      return;
    }
    control.setAttribute(name, `${value}`);
  }

  protected _getInputAccessory(): TemplateResult | typeof nothing {
    return nothing;
  }

  public override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);

    const control = this._control;
    if (!control) {
      return;
    }

    this._updateControl(control, changedProperties);
    this.#internals.setFormValue(this.value);
    this.#syncValidity();

    if (this.#interacted && control.validationMessage !== this.#renderedMessage) {
      this.requestUpdate();
    }
  }

  public render(): TemplateResult {
    const control = this._control;
    const showInvalid = this.#interacted && !!control && !control.validity.valid;
    const message = control?.validationMessage ?? '';
    const supportText = showInvalid ? message : this.supportText;
    const disabled = this.disabled || this.#formDisabled;
    this.#renderedMessage = message;

    return html`
      <div class="forge-input" part="root">
        ${this.label
          ? html`<label class=${classMap({ label: true, required: this.required })} part="label" for=${INPUT_CONTROL_ID}>${this.label}</label>`
          : nothing}
        <div class=${classMap({ container: true, dense: this.dense, disabled, invalid: showInvalid })} part="container">
          <div class="start" part="start" ${hideWhenEmpty()}><slot name="start"></slot></div>
          <input
            id=${INPUT_CONTROL_ID}
            class="control"
            part="control"
            type=${this._getInputType()}
            name=${ifDefined(this.name || undefined)}
            placeholder=${ifDefined(this.placeholder || undefined)}
            autocomplete=${ifDefined(this.autocomplete || undefined)}
            aria-label=${ifDefined(this.label ? undefined : this.#getAccessibleName())}
            aria-describedby=${ifDefined(supportText ? INPUT_SUPPORT_TEXT_ID : undefined)}
            aria-invalid=${ifDefined(showInvalid ? 'true' : undefined)}
            .value=${live(this.value)}
            ?disabled=${disabled}
            ?readonly=${this.readonly}
            ?required=${this.required}
            @input=${this.#onInput}
            @change=${this.#onChange}
            @blur=${this.#onBlur} />
          <div class="end" part="end" ${hideWhenEmpty()}><slot name="end"></slot></div>
          ${this._getInputAccessory()}
        </div>
        <div
          id=${INPUT_SUPPORT_TEXT_ID}
          class=${classMap({ 'support-text': true, invalid: showInvalid })}
          part="support-text"
          aria-live="polite"
          ?hidden=${!supportText}>
          ${supportText}
        </div>
      </div>
    `;
  }

  #getAccessibleName(): string | undefined {
    const ariaLabel = this.getAttribute('aria-label');
    if (ariaLabel) {
      return ariaLabel;
    }
    const labelText = Array.from(this.#internals.labels)
      .map(label => label.textContent?.trim())
      .filter(Boolean)
      .join(' ');
    return labelText || undefined;
  }

  #syncValidity(): void {
    const control = this._control;
    if (!control) {
      return;
    }
    if (control.validity.valid) {
      this.#internals.setValidity({});
      return;
    }
    this.#internals.setValidity(control.validity, control.validationMessage, control);
  }

  readonly #onInput = (event: Event): void => {
    this.value = (event.target as HTMLInputElement).value;
  };

  readonly #onChange = (event: Event): void => {
    this.value = (event.target as HTMLInputElement).value;
    this.dispatchEvent(new Event('change', { bubbles: true }));
  };

  readonly #onBlur = (): void => {
    this.#interacted = true;
    this.requestUpdate();
  };

  readonly #onInvalid = (): void => {
    this.#interacted = true;
    this.requestUpdate();
  };
}
