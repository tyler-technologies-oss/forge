import { consume, ContextRoot, provide } from '@lit/context';
import { tylIconAiSparkleOutline, tylIconArrowDropDown, tylIconClose, tylIconError, tylIconWarning } from '@tylertech/tyler-icons';
import { CSSResultGroup, html, nothing, PropertyValues, TemplateResult, unsafeCSS } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { BaseLitElement } from '../../core/base/base-lit-element.js';
import { FormRestoreState } from '../../core/utils/form-utils.js';
import { hideWhenEmpty, removeEmptyAttribute } from '../../core/utils/lit-utils.js';
import { IconRegistry } from '../../icon/index.js';
import { DATALIST_TAG_NAME } from '../datalist/datalist-constants.js';
import type { DatalistComponent } from '../datalist/datalist.js';
import {
  INPUT_SIZE,
  InputSize,
  INPUT_ARIA_REFERENCE_ATTRIBUTES,
  INPUT_CONTROL_ID,
  INPUT_FORWARDED_ARIA_ATTRIBUTES,
  INPUT_SUPPORT_TEXT_ID,
  InputAriaReferenceAttribute,
  InputEmphasis,
  InputLabelPosition
} from './base-input-constants.js';
import { RANGE_INPUT_CONTEXT, RANGE_INPUT_TAG_SUFFIX, RangeInputState } from './base-range-input-constants.js';

import '../../icon/index.js';
import '../../icon-button/icon-button.js';

import styles from './base-input.scss';

/** The native element that a Forge input wraps. */
export type InputControl = HTMLInputElement | HTMLTextAreaElement;

/** The state and handlers that the base input passes to `_renderControl()`. */
export interface InputControlContext {
  disabled: boolean;
  invalid: boolean;
  ariaLabel: string | undefined;
  onInput: (event: Event) => void;
  onChange: (event: Event) => void;
  onBlur: (event: Event) => void;
}

/**
 * The shared base for all Forge input components.
 *
 * Renders a native control (an `<input>` unless `_renderControl()` is overridden) inside of the shadow root and wraps it with a label, start/end slots, and support text. Handles
 * form association, constraint validation, and the standard events so that concrete inputs only need to describe what makes
 * them different (their input `type` and any type-specific constraints).
 *
 * @cssproperty --forge-input-background - The background color of the container.
 * @cssproperty --forge-input-color - The text color of the input.
 * @cssproperty --forge-input-placeholder-color - The color of the placeholder text.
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
 * @cssproperty --forge-input-required-content - The content shown before the label when the input is required.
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
 * @csspart control - The native input or textarea element.
 * @csspart end - The container for the end slot.
 * @csspart clear - The button that clears the value, shown when `clear` is set and the input has a value.
 * @csspart ai-icon - The sparkle icon shown when `ai` is set.
 * @csspart list-icon - The dropdown icon shown when the input has a `list`.
 * @csspart support-text - The support text or validation message element.
 *
 * @slot label - Rich label content. Overrides the `label` property.
 * @slot support-text - Rich support content placed below the input. Overrides the `support-text` property, and is replaced by the validation message when the input is invalid.
 * @slot start - Content placed before the input, such as an icon.
 * @slot end - Content placed after the input, such as an icon button.
 *
 * ARIA attributes can be set on the host without the `aria-` prefix (for example `expanded` or `haspopup`) and are forwarded to the
 * native input as their `aria-*` equivalent.
 *
 * The `labelledby`, `describedby`, `controls`, and `activedescendant` attributes take element IDs that are resolved in the host's
 * own root (the document or shadow root that contains the input), so they work across the shadow boundary. IDs are resolved
 * each time the input updates, so the referenced elements should exist by then.
 *
 * Labels that are associated with the host (a `<label for>` that targets its `id`, or a wrapping `<label>`) also label the native input,
 * together with the input's own label. An explicit `labelledby` or `aria-label` takes precedence over them.
 *
 * @event {Event} input - Dispatches as the user edits the value.
 * @event {Event} change - Dispatches when the user commits a change to the value.
 */
export abstract class BaseInputComponent extends BaseLitElement {
  public static readonly formAssociated = true;

  public static override shadowRootOptions: ShadowRootInit = { ...BaseLitElement.shadowRootOptions, delegatesFocus: true };

  public static override styles: CSSResultGroup = unsafeCSS(styles);

  /** Lets an input that upgrades before its range input still receive the range's context. */
  private static readonly _rangeContextRoot = new ContextRoot();

  public static override get observedAttributes(): string[] {
    return [...super.observedAttributes, ...INPUT_FORWARDED_ARIA_ATTRIBUTES, ...INPUT_ARIA_REFERENCE_ATTRIBUTES];
  }

  static {
    IconRegistry.define([tylIconAiSparkleOutline, tylIconArrowDropDown, tylIconClose, tylIconError, tylIconWarning]);
  }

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
   * The position of the label relative to the input.
   * @default 'block'
   * @attribute label-position
   */
  @property({ attribute: 'label-position' })
  public labelPosition: InputLabelPosition = 'block';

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
  @property({ type: Boolean })
  public disabled = false;

  /**
   * Whether the value can be viewed but not edited.
   * @default false
   * @attribute
   */
  @property({ type: Boolean })
  public readonly = false;

  /**
   * Whether a value is required for the form to be valid.
   * @default false
   * @attribute
   */
  @property({ type: Boolean })
  public required = false;

  /**
   * Whether to hide the mark that is shown before the label when the input is required.
   * @default false
   * @attribute no-required-mark
   */
  @property({ type: Boolean, attribute: 'no-required-mark' })
  public noRequiredMark = false;

  /**
   * The size of the input. Listboxes within the input, such as a picker, use the same size unless they set their own.
   * @default 'medium'
   * @attribute
   */
  @provide({ context: INPUT_SIZE })
  @property()
  public size: InputSize = 'medium';

  /**
   * The visual emphasis of the container. `ghost` replaces the outline around the container with a bottom outline.
   * @default 'default'
   * @attribute
   */
  @property()
  public emphasis: InputEmphasis = 'default';

  /**
   * Whether to style the input with the AI gradient background and border, to indicate that the input is related to AI.
   * @default false
   * @attribute
   */
  @property({ type: Boolean })
  public ai = false;

  /**
   * Whether to emphasize the input's label.
   * @default false
   * @attribute
   */
  @property({ type: Boolean })
  public strong = false;

  /**
   * Whether to display a warning icon for the input.
   * @default false
   * @attribute
   */
  @property({ type: Boolean })
  public warning = false;

  /**
   * The `id` of a `<forge-datalist>` that suggests values for the input. The datalist is looked up in the same root as the input.
   * Adds a dropdown icon to the input. Not supported by the textarea, password, select or file inputs. On a chip input a selected option becomes a chip, and on an input with a picker the down arrow key opens the datalist instead of the picker.
   * @default ''
   * @attribute
   */
  @property()
  public list = '';

  /**
   * Whether to show a button that clears the value. The button is only shown while the input has a value, and never when the input is disabled or read only.
   * Supported by the text, number, file, color, date, time, datetime, and search inputs.
   * @default false
   * @attribute
   */
  @property({ type: Boolean })
  public clear = false;

  @query(`#${INPUT_CONTROL_ID}`) private _control?: InputControl;

  @state() private _hasLabelSlot = false;
  @state() private _hasSupportTextSlot = false;

  readonly #internals: ElementInternals;
  readonly #rangeOriginals = new Map<keyof RangeInputState, unknown>();
  #formDisabled = false;
  #customMessage = '';
  #interacted = false;
  #renderedMessage = '';
  #hasSupportText = false;
  #hasLabel = false;
  #datalist: DatalistComponent | null = null;
  #hadList = false;

  constructor() {
    super();
    this.#internals = this.attachInternals();
    this.addEventListener('invalid', this.#onInvalid);
  }

  /** @ignore Applies the properties of a parent range input. Properties that this input does not have are ignored. */
  @consume({ context: RANGE_INPUT_CONTEXT, subscribe: true })
  private set _rangeState(rangeState: RangeInputState | undefined) {
    this.#applyRangeState(rangeState ?? {});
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
    this.#customMessage = message;
    this._control?.setCustomValidity(message || this._getConstraintMessage());
    this.#syncValidity();
  }

  /** Selects all of the text in the input. */
  public select(): void {
    this._control?.select();
  }

  /** @ignore */
  public override connectedCallback(): void {
    if (this.parentElement?.localName.endsWith(RANGE_INPUT_TAG_SUFFIX)) {
      BaseInputComponent._rangeContextRoot.attach(this.parentElement);
    }
    super.connectedCallback();
    if (this.hasUpdated) {
      this.requestUpdate();
    }
  }

  /** @ignore */
  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#datalist?.detachInput(this);
    this.#datalist = null;
  }

  /** @ignore */
  public override attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    super.attributeChangedCallback(name, oldValue, newValue);
    if ((INPUT_FORWARDED_ARIA_ATTRIBUTES as readonly string[]).includes(name) || (INPUT_ARIA_REFERENCE_ATTRIBUTES as readonly string[]).includes(name)) {
      this.requestUpdate();
    }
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
  public formStateRestoreCallback(restoredState: FormRestoreState | null): void {
    const restored = restoredState instanceof FormData ? restoredState.get(this.name) : restoredState;
    this.value = typeof restored === 'string' ? restored : '';
  }

  /** The native `type` of the underlying input. Not used when `_renderControl()` is overridden. */
  protected _getInputType(): string {
    return 'text';
  }

  /**
   * Renders the native control. Override to render something other than an `<input>`; the element must use the given `id`
   * (`INPUT_CONTROL_ID`), `class="control"`, and `part="control"`, and wire up the handlers from the context.
   * @param context The state and event handlers owned by the base input.
   */
  protected _renderControl(context: InputControlContext): TemplateResult {
    return html`
      <input
        id=${INPUT_CONTROL_ID}
        class="control"
        part="control"
        type=${this._getInputType()}
        name=${ifDefined(this.name || undefined)}
        placeholder=${ifDefined(this.placeholder || undefined)}
        autocomplete=${ifDefined(this.autocomplete || undefined)}
        aria-label=${ifDefined(context.ariaLabel)}
        aria-invalid=${ifDefined(context.invalid ? 'true' : undefined)}
        .value=${live(this._getControlValue())}
        ?disabled=${context.disabled}
        ?readonly=${this.readonly}
        ?required=${this.required}
        @input=${context.onInput}
        @change=${context.onChange}
        @blur=${context.onBlur} />
    `;
  }

  /**
   * Applies attributes that are specific to a concrete input to the native input. Called after every update, before validity is evaluated.
   * @param control The native control element.
   * @param changedProperties The properties that changed in this update.
   */
  protected _updateControl(control: InputControl, changedProperties: PropertyValues): void {}

  /**
   * Sets an attribute on the native input, or removes it when the value is empty.
   * @param control The native control element.
   * @param name The attribute name.
   * @param value The attribute value.
   */
  protected _setControlAttribute(control: InputControl, name: string, value: string | number | null | undefined): void {
    if (value === null || value === undefined || value === '') {
      control.removeAttribute(name);
      return;
    }
    control.setAttribute(name, `${value}`);
  }

  /** The text shown in the native control. Override when the control displays something other than `value`, such as a mask. */
  protected _getControlValue(): string {
    return this.value;
  }

  /** Converts the text in the native control to `value`. Override when `value` differs from the displayed text, such as a formatted number. */
  protected _getValueFromControl(text: string): string {
    return text;
  }

  /** The value submitted with the form. Override when the submitted value is not the string `value`. */
  protected _getFormValue(): File | FormData | string | null {
    return this.value;
  }

  /**
   * The message that explains why the value violates a constraint that the native control cannot check itself, or an empty string when it does not.
   * Evaluated after every update. A message set with `setCustomValidity()` takes precedence.
   */
  protected _getConstraintMessage(): string {
    return '';
  }

  /**
   * The validity flags to report, in place of `customError`, while `_getConstraintMessage()` returns a message. Lets a constraint that the
   * native control cannot check, such as `min` on a text control, surface as the matching flag (`rangeUnderflow`, `stepMismatch`, ...).
   */
  protected _getConstraintFlags(): ValidityStateFlags {
    return {};
  }

  /**
   * The form value for an input that supports `dirname`: the value, plus the direction of the text (`ltr` or `rtl`) under the `dirname` name,
   * like a native input does. Falls back to the plain value when there is no `dirname` or `name`.
   * @param dirname The name to submit the text direction under.
   */
  protected _getDirnameFormValue(dirname: string): FormData | string {
    if (!dirname || !this.name || !this._control) {
      return this.value;
    }
    const data = new FormData();
    data.append(this.name, this.value);
    data.append(dirname, getComputedStyle(this._control).direction === 'rtl' ? 'rtl' : 'ltr');
    return data;
  }

  /** @ignore The value that a datalist that is not `multiple` marks its matching option as selected for. Inputs that hold more than one value return an empty string. */
  public getListValue(): string {
    return `${this.value ?? ''}`;
  }

  /** @ignore The values that are selected through a datalist with `multiple`. Only inputs that hold more than one value return anything. */
  public getListSelection(): readonly string[] {
    return [];
  }

  /** @ignore Selects or, if it is already selected, deselects a value from a datalist with `multiple`. Inputs that hold a single value simply apply it. */
  public toggleListValue(value: string): void {
    this.applyListValue(value);
  }

  /** The datalist that the input is currently associated with through `list`, if any. */
  protected get _datalist(): DatalistComponent | null {
    return this.#datalist;
  }

  /**
   * @ignore
   * Applies the value of a datalist option that the user selected, or the empty value when a datalist rejects the current value.
   */
  public applyListValue(value: string): void {
    this.value = value;
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /** Whether the input can be associated with a datalist through `list`. */
  protected _supportsList(): boolean {
    return true;
  }

  /** Whether `ai` styles the container. Override to return `false` when the input draws its own surface, and style it with `ai` instead. */
  protected _aiStylesContainer(): boolean {
    return true;
  }

  /** Whether the input can show a clear button through `clear`. */
  protected _supportsClear(): boolean {
    return false;
  }

  /** The accessible name of the clear button. */
  protected _getClearLabel(): string {
    return 'Clear';
  }

  /** Clears the value and dispatches `input` and `change` events, as if the user had removed it. */
  protected _clear(): void {
    this.value = '';
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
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

    this.#forwardAriaAttributes(control);
    this.#syncAriaReferences(control);
    this.#syncList(control);
    this._updateControl(control, changedProperties);
    control.setCustomValidity(this.#customMessage || this._getConstraintMessage());
    this.#internals.setFormValue(this._getFormValue());
    this.#syncValidity();

    if (this.#interacted && control.validationMessage !== this.#renderedMessage) {
      // The native control only reports its validity after it has been updated, so the message can only be rendered by a follow-up update.
      queueMicrotask(() => this.requestUpdate());
    }
  }

  public render(): TemplateResult {
    const control = this._control;
    const showInvalid = this.#interacted && !!control && !control.validity.valid;
    const message = control?.validationMessage ?? '';
    const hasLabel = !!this.label || this._hasLabelSlot;
    const disabled = this.disabled || this.#formDisabled;
    this.#renderedMessage = message;
    this.#hasLabel = hasLabel;
    this.#hasSupportText = showInvalid ? !!message : !!this.supportText || this._hasSupportTextSlot;

    return html`
      <div class=${classMap({ 'forge-input': true, inline: this.labelPosition === 'inline', 'no-label': !hasLabel })} part="root">
        <label
          class=${classMap({ label: true, strong: this.strong, required: this.required && !this.noRequiredMark })}
          part="label"
          for=${INPUT_CONTROL_ID}
          ?hidden=${!hasLabel}>
          <slot name="label" @slotchange=${this.#onLabelSlotChange}>${this.label}</slot>
        </label>
        <div
          class=${classMap({
            container: true,
            [this.size]: true,
            ghost: this.emphasis === 'ghost',
            ai: this.ai && this._aiStylesContainer(),
            disabled,
            invalid: showInvalid,
            readonly: this.readonly
          })}
          part="container">
          <div class="start" part="start" ${hideWhenEmpty()}><slot name="start"></slot></div>
          ${this._renderControl({
            disabled,
            invalid: showInvalid,
            ariaLabel: hasLabel ? undefined : this.#getAccessibleName(),
            onInput: this.#onInput,
            onChange: this.#onChange,
            onBlur: this.#onBlur
          })}
          <div class="end" part="end" ${hideWhenEmpty()}><slot name="end"></slot></div>
          ${this.ai ? html`<forge-icon class="ai-icon" part="ai-icon" name="ai_sparkle_outline" aria-hidden="true"></forge-icon>` : nothing}
          ${showInvalid ? html`<forge-icon class="invalid-icon" name="error"></forge-icon>` : nothing}
          ${this.warning ? html`<forge-icon class="warning-icon" name="warning"></forge-icon>` : nothing} ${this.#renderClearButton(disabled)}
          ${this._getInputAccessory()} ${this.#renderListIcon()}
        </div>
        <div
          id=${INPUT_SUPPORT_TEXT_ID}
          class=${classMap({ 'support-text': true, invalid: showInvalid })}
          part="support-text"
          aria-live="polite"
          ?hidden=${!this.#hasSupportText}>
          ${showInvalid ? message : nothing}
          <span ?hidden=${showInvalid}>
            <slot name="support-text" @slotchange=${this.#onSupportTextSlotChange}>${showInvalid ? nothing : this.supportText}</slot>
          </span>
        </div>
      </div>
    `;
  }

  #renderClearButton(disabled: boolean): TemplateResult | typeof nothing {
    if (!this.clear || !this._supportsClear() || !this.value || disabled || this.readonly) {
      return nothing;
    }
    return html`
      <forge-icon-button class="clear" part="clear" density="small" shape="squared" aria-label=${this._getClearLabel()} @click=${this.#onClearClick}>
        <forge-icon name="close"></forge-icon>
      </forge-icon-button>
    `;
  }

  #renderListIcon(): TemplateResult | typeof nothing {
    if (!this.list || !this._supportsList()) {
      return nothing;
    }
    const expanded = this.#datalist?.getInputState(this).expanded ?? false;
    return html`<forge-icon class=${classMap({ 'list-icon': true, expanded })} part="list-icon" name="arrow_drop_down" aria-hidden="true"></forge-icon>`;
  }

  #applyRangeState(rangeState: RangeInputState): void {
    const target = this as unknown as Record<string, unknown>;
    for (const key of this.#rangeOriginals.keys()) {
      if (!(key in rangeState)) {
        target[key] = this.#rangeOriginals.get(key);
        this.#rangeOriginals.delete(key);
      }
    }
    for (const [key, value] of Object.entries(rangeState) as Array<[keyof RangeInputState, unknown]>) {
      if (!(key in this)) {
        continue;
      }
      if (!this.#rangeOriginals.has(key)) {
        this.#rangeOriginals.set(key, target[key]);
      }
      target[key] = value;
    }
  }

  #getAccessibleName(): string | undefined {
    const ariaLabel = this.getAttribute('aria-label');
    if (ariaLabel) {
      return ariaLabel;
    }
    if ('ariaLabelledByElements' in HTMLInputElement.prototype) {
      return undefined;
    }
    const labelText = Array.from(this.#internals.labels)
      .map(label => label.textContent?.trim())
      .filter(Boolean)
      .join(' ');
    return labelText || undefined;
  }

  #forwardAriaAttributes(control: InputControl): void {
    for (const name of INPUT_FORWARDED_ARIA_ATTRIBUTES) {
      this._setControlAttribute(control, `aria-${name}`, this.getAttribute(name));
    }
  }

  #syncAriaReferences(control: InputControl): void {
    for (const name of INPUT_ARIA_REFERENCE_ATTRIBUTES) {
      const elements = name === 'labelledby' ? this.#resolveLabelledBy() : this.#resolveReferences(name);
      if (name === 'describedby' && this.#hasSupportText) {
        const supportText = this.renderRoot.querySelector(`#${INPUT_SUPPORT_TEXT_ID}`);
        if (supportText) {
          elements.push(supportText);
        }
      }
      this.#setReferences(control, name, elements);
    }
  }

  #resolveList(): DatalistComponent | null {
    const root = this.getRootNode();
    if (!this.list || !this._supportsList()) {
      return null;
    }
    if (!(root instanceof Document) && !(root instanceof ShadowRoot)) {
      return null;
    }
    const element = root.getElementById(this.list) as DatalistComponent | null;
    return element?.localName === DATALIST_TAG_NAME && typeof element.attachInput === 'function' ? element : null;
  }

  #syncList(control: InputControl): void {
    const datalist = this.#resolveList();
    if (datalist !== this.#datalist) {
      this.#datalist?.detachInput(this);
      this.#datalist = datalist;
      datalist?.attachInput(this);
    }

    if (!datalist) {
      if (this.#hadList) {
        this.#hadList = false;
        control.removeAttribute('role');
        control.removeAttribute('aria-autocomplete');
      }
      return;
    }

    const { expanded, activeOption } = datalist.getInputState(this);
    this.#hadList = true;
    control.setAttribute('role', 'combobox');
    control.setAttribute('aria-autocomplete', 'list');
    control.setAttribute('aria-expanded', `${expanded}`);
    this.#setReferences(control, 'controls', [datalist]);
    this.#setReferences(control, 'activedescendant', activeOption ? [activeOption] : []);
  }

  #resolveLabelledBy(): Element[] {
    const referenced = this.#resolveReferences('labelledby');
    if (referenced.length || this.getAttribute('aria-label') || !('ariaLabelledByElements' in HTMLInputElement.prototype)) {
      return referenced;
    }
    const external = Array.from(this.#internals.labels) as Element[];
    if (!external.length) {
      return [];
    }
    const internal = this.#hasLabel ? this.renderRoot.querySelector('.label') : null;
    return internal ? [...external, internal] : external;
  }

  #resolveReferences(name: InputAriaReferenceAttribute): Element[] {
    const root = this.getRootNode();
    if (!(root instanceof Document) && !(root instanceof ShadowRoot)) {
      return [];
    }
    const ids = this.getAttribute(name)?.split(/\s+/).filter(Boolean) ?? [];
    return ids.map(id => root.getElementById(id)).filter((element): element is HTMLElement => !!element);
  }

  #setReferences(control: InputControl, name: InputAriaReferenceAttribute, elements: Element[]): void {
    if (name === 'activedescendant') {
      if ('ariaActiveDescendantElement' in control) {
        control.ariaActiveDescendantElement = elements[0] ?? null;
        return;
      }
    } else if (name === 'controls' && 'ariaControlsElements' in control) {
      control.ariaControlsElements = elements.length ? elements : null;
      return;
    } else if (name === 'describedby' && 'ariaDescribedByElements' in control) {
      control.ariaDescribedByElements = elements.length ? elements : null;
      return;
    } else if (name === 'labelledby' && 'ariaLabelledByElements' in control) {
      control.ariaLabelledByElements = elements.length ? elements : null;
      return;
    }
    this._setControlAttribute(control, `aria-${name}`, elements.map(element => element.id).join(' '));
  }

  #syncValidity(): void {
    const control = this._control;
    if (!control) {
      return;
    }
    if (control.validity.valid || !control.willValidate) {
      this.#internals.setValidity({});
      return;
    }
    const flags = this.#customMessage ? {} : this._getConstraintFlags();
    if (!Object.keys(flags).length) {
      this.#internals.setValidity(control.validity, control.validationMessage, control);
      return;
    }
    const { validity } = control;
    this.#internals.setValidity(
      {
        valueMissing: validity.valueMissing,
        typeMismatch: validity.typeMismatch,
        patternMismatch: validity.patternMismatch,
        tooLong: validity.tooLong,
        tooShort: validity.tooShort,
        badInput: validity.badInput,
        ...flags
      },
      control.validationMessage,
      control
    );
  }

  readonly #onLabelSlotChange = (event: Event): void => {
    this._hasLabelSlot = (event.target as HTMLSlotElement).assignedNodes().length > 0;
  };

  readonly #onSupportTextSlotChange = (event: Event): void => {
    this._hasSupportTextSlot = (event.target as HTMLSlotElement).assignedNodes().length > 0;
  };

  readonly #onInput = (event: Event): void => {
    this.value = this._getValueFromControl((event.target as InputControl).value);
  };

  readonly #onChange = (event: Event): void => {
    this.value = this._getValueFromControl((event.target as InputControl).value);
    this.dispatchEvent(new Event('change', { bubbles: true }));
  };

  readonly #onClearClick = (): void => {
    this._clear();
    this._control?.focus();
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
