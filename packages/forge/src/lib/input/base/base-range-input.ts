import { provide } from '@lit/context';
import { CSSResultGroup, html, PropertyValues, TemplateResult, unsafeCSS } from 'lit';
import { property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { BaseLitElement } from '../../core/base/base-lit-element.js';
import { setDefaultAria } from '../../core/utils/a11y-utils.js';
import { removeEmptyAttribute } from '../../core/utils/lit-utils.js';
import { InputEmphasis, InputLabelPosition, InputSize } from './base-input-constants.js';
import { RANGE_INPUT_CONTEXT, RANGE_INPUT_MAX_SLOT, RANGE_INPUT_MIN_SLOT, RangeInputOrientation, RangeInputState } from './base-range-input-constants.js';

import styles from './base-range-input.scss';

const LABEL_ID = 'label';
const SUPPORT_TEXT_ID = 'support-text';

type RangeInputElement = HTMLElement & Partial<Pick<HTMLInputElement, 'validity' | 'validationMessage'>> & { updateComplete?: Promise<boolean> };

const isShallowEqual = (a: RangeInputState, b: RangeInputState): boolean => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]) as Set<keyof RangeInputState>;
  return [...keys].every(key => Object.is(a[key], b[key]));
};

/**
 * The shared base for inputs that collect a range from two inputs.
 *
 * Place one input in the `min` slot and one in the `max` slot. The component is a form-associated `group` that is labelled by its
 * `label`, shows a separator between the inputs, and is invalid when either input is invalid or when the `max` input has a lower value than the `min` input.
 * Properties of the range that differ from their defaults are provided to the inputs through Lit context, and applied to the matching properties of
 * each input, so setting `disabled` or `required` on the range sets it on both inputs. Changing a property back to its default restores each input's own value.
 *
 * The inputs are separate form controls: give each input its own `name` to submit its value, or give the range a `name` to submit both
 * values as `{name}-min` and `{name}-max`. Give each input an accessible name (for example with `aria-label`), because the range's label names the group.
 *
 * @cssproperty --forge-input-label-color - The color of the label.
 * @cssproperty --forge-input-label-gap - The spacing between the label and the inputs.
 * @cssproperty --forge-input-gap - The spacing between the inputs and the separator.
 * @cssproperty --forge-input-required-content - The content shown before the label when the range is required.
 * @cssproperty --forge-input-support-text-color - The color of the support text.
 * @cssproperty --forge-input-support-text-invalid-color - The color of the validation message.
 *
 * @csspart root - The root element.
 * @csspart label - The label element.
 * @csspart inputs - The element that contains the inputs and the separator.
 * @csspart separator - The separator between the inputs.
 * @csspart support-text - The support text or validation message element.
 *
 * @slot label - Rich label content. Overrides the `label` property.
 * @slot min - The input for the start of the range.
 * @slot max - The input for the end of the range.
 * @slot support-text - Rich support content placed below the inputs. Overrides the `support-text` property, and is replaced by the validation message when the range is invalid.
 *
 * @event {Event} input - Dispatches as the user edits either input. Bubbles from the input.
 * @event {Event} change - Dispatches when the user commits a change to either input. Bubbles from the input.
 */
export abstract class BaseRangeInputComponent extends BaseLitElement {
  public static readonly formAssociated = true;

  public static override shadowRootOptions: ShadowRootInit = { ...BaseLitElement.shadowRootOptions, delegatesFocus: true };

  public static override styles: CSSResultGroup = unsafeCSS(styles);

  /**
   * The name used when submitting the values as part of a form. The values are submitted as `{name}-min` and `{name}-max`.
   * @default ''
   * @attribute
   */
  @property({ reflect: true, converter: { toAttribute: removeEmptyAttribute } })
  public name = '';

  /**
   * The visible label of the range.
   * @default ''
   * @attribute
   */
  @property()
  public label = '';

  /**
   * Helper text shown below the inputs. Replaced by the validation message when the range is invalid.
   * @default ''
   * @attribute support-text
   */
  @property({ attribute: 'support-text' })
  public supportText = '';

  /**
   * Whether both inputs are disabled.
   * @default false
   * @attribute
   */
  @property({ type: Boolean })
  public disabled = false;

  /**
   * Whether both inputs can be viewed but not edited.
   * @default false
   * @attribute
   */
  @property({ type: Boolean })
  public readonly = false;

  /**
   * Whether a value is required in both inputs for the form to be valid.
   * @default false
   * @attribute
   */
  @property({ type: Boolean })
  public required = false;

  /**
   * Whether to hide the mark that is shown before the label when the range is required.
   * @default false
   * @attribute no-required-mark
   */
  @property({ type: Boolean, attribute: 'no-required-mark' })
  public noRequiredMark = false;

  /**
   * Whether to display a warning icon in both inputs.
   * @default false
   * @attribute
   */
  @property({ type: Boolean })
  public warning = false;

  /**
   * Whether the inputs are laid out side by side (`horizontal`) or stacked (`vertical`).
   * @default 'horizontal'
   * @attribute
   */
  @property()
  public orientation: RangeInputOrientation = 'horizontal';

  /**
   * The size of both inputs.
   * @default 'medium'
   * @attribute
   */
  @property()
  public size: InputSize = 'medium';

  /**
   * The visual emphasis of both inputs.
   * @default 'default'
   * @attribute
   */
  @property()
  public emphasis: InputEmphasis = 'default';

  /**
   * Whether to style both inputs with the AI gradient background and border.
   * @default false
   * @attribute
   */
  @property({ type: Boolean })
  public ai = false;

  /**
   * The position of the label relative to the input, for both inputs.
   * @default 'block'
   * @attribute label-position
   */
  @property({ attribute: 'label-position' })
  public labelPosition: InputLabelPosition = 'block';

  /**
   * The autofill behavior of both inputs, using the same tokens as the native `autocomplete` attribute.
   * @default ''
   * @attribute
   */
  @property()
  public autocomplete = '';

  @provide({ context: RANGE_INPUT_CONTEXT })
  @state()
  private _rangeState: RangeInputState = {};

  @state() private _hasLabelSlot = false;
  @state() private _hasSupportTextSlot = false;
  @state() private _ownMessage = '';

  readonly #internals: ElementInternals;
  #formDisabled = false;
  #customMessage = '';
  #interacted = false;

  constructor() {
    super();
    this.#internals = this.attachInternals();
    this.addEventListener('invalid', this.#onInvalid);
    this.addEventListener('input', this.#scheduleValidity);
    this.addEventListener('change', this.#scheduleValidity);
    this.addEventListener('focusout', this.#onFocusOut);
  }

  /** The form that the range is associated with. */
  public get form(): HTMLFormElement | null {
    return this.#internals.form;
  }

  /** The `<label>` elements associated with the range. */
  public get labels(): NodeList {
    return this.#internals.labels;
  }

  /** The validity state of the range. */
  public get validity(): ValidityState {
    this.#syncValidity();
    return this.#internals.validity;
  }

  /** The message that describes why the range is invalid, or an empty string if it is valid. */
  public get validationMessage(): string {
    this.#syncValidity();
    return this.#internals.validationMessage;
  }

  /** Whether the range participates in constraint validation. */
  public get willValidate(): boolean {
    return this.#internals.willValidate;
  }

  /** The input in the `min` slot, or `null` when there is none. */
  public get minInput(): HTMLElement | null {
    return this.#getInput(RANGE_INPUT_MIN_SLOT);
  }

  /** The input in the `max` slot, or `null` when there is none. */
  public get maxInput(): HTMLElement | null {
    return this.#getInput(RANGE_INPUT_MAX_SLOT);
  }

  /** Returns `true` if the range and both of its inputs are valid. Dispatches an `invalid` event if not. */
  public checkValidity(): boolean {
    this.#syncValidity();
    return this.#internals.checkValidity();
  }

  /** Same as `checkValidity()`, but also shows the validation message to the user. */
  public reportValidity(): boolean {
    this.#syncValidity();
    return this.#internals.reportValidity();
  }

  /**
   * Marks the range as invalid with a custom message. Pass an empty string to clear the custom error.
   * @param message The custom validation message.
   */
  public setCustomValidity(message: string): void {
    this.#customMessage = message;
    this.#syncValidity();
  }

  /** @ignore */
  public override connectedCallback(): void {
    super.connectedCallback();
    setDefaultAria(this, this.#internals, { role: 'group' });
  }

  /** @ignore */
  public formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    this.requestUpdate();
  }

  /** @ignore */
  public formResetCallback(): void {
    this.#interacted = false;
    this.requestUpdate();
  }

  /** The text that is compared to order the values, or `null` when the input is empty or invalid. Called with the `min` and `max` inputs. */
  protected abstract _getComparableValue(input: HTMLElement): number | null;

  /** The validation message shown when the `max` input has a lower value than the `min` input. */
  protected abstract readonly _orderMessage: string;

  /** The properties provided to the inputs. Override to add the properties of a concrete range, calling `super`. */
  protected _getRangeState(): RangeInputState {
    const rangeState: RangeInputState = {};
    if (this.disabled || this.#formDisabled) {
      rangeState.disabled = true;
    }
    if (this.readonly) {
      rangeState.readonly = true;
    }
    if (this.required) {
      rangeState.required = true;
    }
    if (this.warning) {
      rangeState.warning = true;
    }
    if (this.size !== 'medium') {
      rangeState.size = this.size;
    }
    if (this.emphasis !== 'default') {
      rangeState.emphasis = this.emphasis;
    }
    if (this.ai) {
      rangeState.ai = true;
    }
    if (this.labelPosition !== 'block') {
      rangeState.labelPosition = this.labelPosition;
    }
    if (this.autocomplete) {
      rangeState.autocomplete = this.autocomplete;
    }
    return rangeState;
  }

  public override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    const next = this._getRangeState();
    if (!isShallowEqual(next, this._rangeState)) {
      this._rangeState = next;
    }
  }

  public override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    this.#syncName();
    this.#syncFormValue();
    this.#scheduleValidity();
  }

  public render(): TemplateResult {
    const hasLabel = !!this.label || this._hasLabelSlot;
    const showMessage = this.#interacted && !!this._ownMessage;
    const hasSupportText = showMessage || !!this.supportText || this._hasSupportTextSlot;

    return html`
      <div class="forge-range-input" part="root">
        <div
          id=${LABEL_ID}
          class=${classMap({ label: true, required: this.required && !this.noRequiredMark })}
          part="label"
          ?hidden=${!hasLabel}
          @click=${this.#onLabelClick}>
          <slot name="label" @slotchange=${this.#onLabelSlotChange}>${this.label}</slot>
        </div>
        <div class=${classMap({ inputs: true, [this.orientation]: true, [this.size]: true })} part="inputs">
          <slot name=${RANGE_INPUT_MIN_SLOT} @slotchange=${this.#scheduleValidity}></slot>
          <slot name=${RANGE_INPUT_MAX_SLOT} @slotchange=${this.#scheduleValidity}></slot>
        </div>
        <div
          id=${SUPPORT_TEXT_ID}
          class=${classMap({ 'support-text': true, invalid: showMessage })}
          part="support-text"
          aria-live="polite"
          ?hidden=${!hasSupportText}>
          ${showMessage ? this._ownMessage : ''}
          <span ?hidden=${showMessage}>
            <slot name="support-text" @slotchange=${this.#onSupportTextSlotChange}>${showMessage ? '' : this.supportText}</slot>
          </span>
        </div>
      </div>
    `;
  }

  #getInput(slot: string): RangeInputElement | null {
    return (Array.from(this.children).find(child => child.getAttribute('slot') === slot) as RangeInputElement | undefined) ?? null;
  }

  #syncName(): void {
    const label = this.renderRoot.querySelector<HTMLElement>(`#${LABEL_ID}`);
    const internals = this.#internals as ElementInternals & { ariaLabelledByElements?: Element[] | null };
    const supportsElements = 'ariaLabelledByElements' in this.#internals;
    const hasLabel = !!label && !label.hidden;
    const external = Array.from(this.#internals.labels) as HTMLElement[];
    if (supportsElements) {
      internals.ariaLabelledByElements = hasLabel || external.length ? [...external, ...(hasLabel ? [label] : [])] : null;
      return;
    }
    const text = [...external, ...(hasLabel ? [label] : [])]
      .map(element => element.textContent?.trim())
      .filter(Boolean)
      .join(' ');
    internals.ariaLabel = text || null;
  }

  #syncFormValue(): void {
    if (!this.name) {
      this.#internals.setFormValue(null);
      return;
    }
    const data = new FormData();
    data.append(`${this.name}-${RANGE_INPUT_MIN_SLOT}`, (this.minInput as HTMLInputElement | null)?.value ?? '');
    data.append(`${this.name}-${RANGE_INPUT_MAX_SLOT}`, (this.maxInput as HTMLInputElement | null)?.value ?? '');
    this.#internals.setFormValue(data);
  }

  #syncValidity(): void {
    const min = this.minInput as RangeInputElement | null;
    const max = this.maxInput as RangeInputElement | null;
    const invalidInput = [min, max].find(input => input?.validity && !input.validity.valid);
    let message = '';

    if (invalidInput?.validity) {
      this.#internals.setValidity(invalidInput.validity, invalidInput.validationMessage, invalidInput);
    } else {
      message = this.#customMessage || this.#getOrderMessage(min, max);
      if (message) {
        this.#internals.setValidity({ customError: true }, message, min ?? undefined);
      } else {
        this.#internals.setValidity({});
      }
    }

    if (message !== this._ownMessage) {
      this._ownMessage = message;
    }
  }

  #getOrderMessage(min: HTMLElement | null, max: HTMLElement | null): string {
    if (!min || !max) {
      return '';
    }
    const start = this._getComparableValue(min);
    const end = this._getComparableValue(max);
    return start !== null && end !== null && end < start ? this._orderMessage : '';
  }

  readonly #scheduleValidity = async (): Promise<void> => {
    const inputs = [this.minInput, this.maxInput] as RangeInputElement[];
    await Promise.all(inputs.map(input => input?.updateComplete));
    this.#syncValidity();
    this.#syncFormValue();
  };

  readonly #onLabelClick = (): void => {
    this.minInput?.focus();
  };

  readonly #onLabelSlotChange = (event: Event): void => {
    this._hasLabelSlot = (event.target as HTMLSlotElement).assignedNodes().length > 0;
  };

  readonly #onSupportTextSlotChange = (event: Event): void => {
    this._hasSupportTextSlot = (event.target as HTMLSlotElement).assignedNodes().length > 0;
  };

  readonly #onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    if (!next || (next !== this && !this.contains(next))) {
      this.#interacted = true;
      this.requestUpdate();
    }
  };

  readonly #onInvalid = (): void => {
    this.#interacted = true;
    this.requestUpdate();
  };
}
