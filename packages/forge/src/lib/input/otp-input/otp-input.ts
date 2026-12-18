import { CUSTOM_ELEMENT_NAME_PROPERTY } from '@tylertech/forge-core';
import { html, PropertyValues, TemplateResult, unsafeCSS } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { BaseInputComponent, InputControl, InputControlContext } from '../base/base-input.js';
import { OTP_INPUT_DEFAULT_LENGTH, OTP_INPUT_TAG_NAME, OtpInputType } from './otp-input-constants.js';

import styles from './otp-input.scss';

declare global {
  interface HTMLElementTagNameMap {
    'forge-otp-input': OtpInputComponent;
  }
}

const REJECTED_CHARACTERS: Record<OtpInputType, RegExp | null> = {
  numeric: /[^0-9]/g,
  alphanumeric: /[^a-zA-Z0-9]/g,
  text: null
};

/**
 * @tag forge-otp-input
 *
 * @summary An input for a one-time passcode that shows each character in its own cell.
 *
 * @description
 * Use an OTP input to collect a short verification code, such as one sent by text message or email. The code is shown as `length` separate cells,
 * but is entered into a single native input, so typing, pasting, autofill from a text message, and form participation all work like any other input.
 *
 * The user can type or paste the code, move between the cells with the arrow keys or by clicking, and replace a single character by selecting
 * its cell and typing. Characters that are not allowed by `type` are ignored, and the value never exceeds `length`. A partially entered
 * code is invalid.
 *
 * @csspart otp - The element that contains the cells and the native input.
 * @csspart cell - Each cell, which shows a single character of the value.
 */
@customElement(OTP_INPUT_TAG_NAME)
export class OtpInputComponent extends BaseInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = OTP_INPUT_TAG_NAME;

  public static override styles = [super.styles, unsafeCSS(styles)];

  /**
   * The number of characters in the code, and the number of cells that are shown. Values below one are treated as one.
   * @default 4
   * @attribute
   */
  @property({ type: Number })
  public length = OTP_INPUT_DEFAULT_LENGTH;

  /**
   * The characters that are allowed. `numeric` allows digits, `alphanumeric` allows letters and digits, and `text` allows any character.
   * Also selects the on-screen keyboard on touch devices.
   * @default 'numeric'
   * @attribute
   */
  @property()
  public type: OtpInputType = 'numeric';

  /**
   * The autofill behavior, using the same tokens as the native `autocomplete` attribute. Defaults to `one-time-code` so that browsers can offer codes from text messages.
   * @default 'one-time-code'
   * @attribute
   */
  @property()
  public override autocomplete = 'one-time-code';

  @query('.control') private readonly _field?: HTMLInputElement;
  @query('.cells') private readonly _cells?: HTMLElement;

  @state() private _focused = false;
  @state() private _selectionStart = 0;
  @state() private _selectionEnd = 0;

  #context?: InputControlContext;

  constructor() {
    super();
    this.addEventListener('focusin', this.#onFocusIn);
    this.addEventListener('focusout', this.#onFocusOut);
    this.addEventListener('keydown', this.#onKeydown);
    this.addEventListener('keyup', this.#syncSelection);
    this.addEventListener('click', this.#onClick);
  }

  public override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    if (changedProperties.has('value') || changedProperties.has('length') || changedProperties.has('type')) {
      const value = this.#sanitize(this.value ?? '');
      if (value !== this.value) {
        this.value = value;
      }
    }
  }

  protected override _supportsList(): boolean {
    return false;
  }

  protected override _getValueFromControl(text: string): string {
    return this.#sanitize(text);
  }

  protected override _getConstraintMessage(): string {
    const length = this.#getLength();
    return this.value && this.value.length < length ? `Enter all ${length} characters.` : '';
  }

  protected override _getConstraintFlags(): ValidityStateFlags {
    return this._getConstraintMessage() ? { tooShort: true } : {};
  }

  protected override _updateControl(control: InputControl, changedProperties: PropertyValues): void {
    super._updateControl(control, changedProperties);
    this._setControlAttribute(control, 'inputmode', this.type === 'numeric' ? 'numeric' : null);
  }

  protected override _aiStylesContainer(): boolean {
    return false;
  }

  protected override _renderControl(context: InputControlContext): TemplateResult {
    this.#context = context;
    const placeholder = [...this.placeholder];
    const collapsed = this._selectionStart === this._selectionEnd;
    const cells = Array.from({ length: this.#getLength() }, (_, index) => {
      const character = this.value[index] ?? '';
      const hint = placeholder.length === 1 ? placeholder[0] : (placeholder[index] ?? '');
      const active =
        this._focused && !context.disabled && (collapsed ? index === this._selectionStart : index >= this._selectionStart && index < this._selectionEnd);
      const classes = { cell: true, active, caret: active && collapsed && !this.readonly, placeholder: !character, ai: this.ai };
      return html`<div class=${classMap(classes)} part="cell">${character || hint}</div>`;
    });

    return html`
      <div class="otp" part="otp">
        <div class="cells" aria-hidden="true">${cells}</div>
        ${super._renderControl({ ...context, onInput: this.#onInput })}
      </div>
    `;
  }

  #getLength(): number {
    const length = Math.floor(Number(this.length));
    return length >= 1 ? length : 1;
  }

  #sanitize(text: string): string {
    return this.#filter(text).slice(0, this.#getLength());
  }

  #filter(text: string): string {
    const rejected = this.type in REJECTED_CHARACTERS ? REJECTED_CHARACTERS[this.type] : REJECTED_CHARACTERS.numeric;
    return rejected ? text.replace(rejected, '') : text;
  }

  /**
   * Places the selection so that the cell at `index` is the one being edited: an existing character is selected, so that typing replaces it,
   * and the cell after the last character gets a collapsed caret.
   */
  #activate(index: number): void {
    const field = this._field;
    if (!field) {
      return;
    }
    const { length } = field.value;
    const target = Math.max(0, Math.min(index, length, this.#getLength() - 1));
    if (target < length) {
      field.setSelectionRange(target, target + 1);
    } else {
      field.setSelectionRange(length, length);
    }
    this.#syncSelection();
  }

  readonly #syncSelection = (): void => {
    const field = this._field;
    this._selectionStart = field?.selectionStart ?? 0;
    this._selectionEnd = field?.selectionEnd ?? 0;
  };

  readonly #onInput = (event: Event): void => {
    const field = event.target as HTMLInputElement;
    const previous = this.value;
    const caret = field.selectionStart ?? field.value.length;
    const caretAfterFilter = this.#filter(field.value.slice(0, caret)).length;

    this.#context?.onInput(event);
    if (field.value !== this.value) {
      field.value = this.value;
    }
    if (this.value === previous) {
      event.stopPropagation();
    }
    this.#activate(caretAfterFilter);
  };

  readonly #onFocusIn = (): void => {
    this._focused = true;
    const length = this._field?.value.length ?? 0;
    this.#activate(length);
  };

  readonly #onFocusOut = (): void => {
    this._focused = false;
  };

  readonly #onClick = (event: MouseEvent): void => {
    if (!this.#isFromControl(event) || this.disabled) {
      return;
    }
    const cells = Array.from(this._cells?.children ?? []);
    const distances = cells.map(cell => {
      const { left, width } = cell.getBoundingClientRect();
      return Math.abs(event.clientX - (left + width / 2));
    });
    this.#activate(distances.indexOf(Math.min(...distances)));
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    const field = this._field;
    if (
      !field ||
      event.defaultPrevented ||
      event.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      !this.#isFromControl(event)
    ) {
      return;
    }

    const rtl = getComputedStyle(this).direction === 'rtl';
    const current = field.selectionStart ?? 0;
    switch (event.key) {
      case 'ArrowLeft':
        this.#activate(current + (rtl ? 1 : -1));
        break;
      case 'ArrowRight':
        this.#activate(current + (rtl ? -1 : 1));
        break;
      case 'Home':
        this.#activate(0);
        break;
      case 'End':
        this.#activate(field.value.length);
        break;
      case 'ArrowUp':
      case 'ArrowDown':
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  #isFromControl(event: Event): boolean {
    return event.composedPath()[0] === this._field;
  }
}
