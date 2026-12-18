import { CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY, CUSTOM_ELEMENT_NAME_PROPERTY } from '@tylertech/forge-core';
import { html, nothing, PropertyValues, TemplateResult, unsafeCSS } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { repeat } from 'lit/directives/repeat.js';
import { ChipComponent, IChipNavigateEventData } from '../../chips/chip/index.js';
import { FormRestoreState } from '../../core/utils/form-utils.js';
import { BaseInputComponent, InputControlContext } from '../base/base-input.js';
import { INPUT_CONTROL_ID } from '../base/base-input-constants.js';
import { CHIP_INPUT_TAG_NAME } from './chip-input-constants.js';

import styles from './chip-input.scss';

const INTERACTIVE_SELECTOR = 'a[href], button, input, select, textarea, label, [role="button"], [tabindex], forge-button, forge-icon-button, forge-chip';

declare global {
  interface HTMLElementTagNameMap {
    'forge-chip-input': ChipInputComponent;
  }
}

/**
 * @tag forge-chip-input
 *
 * @summary An input that turns the text entered into it into chips, which flow inline with the text and wrap as they run out of space.
 *
 * @description
 * Use a chip input to collect a list of short values, such as tags or recipients. Text becomes a chip when the user presses
 * Enter or when focus leaves the input. Chips are removed with the remove button, or with the keyboard as if they were text: Backspace
 * at the start of the input deletes the chip before the caret, and ArrowLeft moves into the chips where Backspace or Delete removes
 * the focused chip.
 *
 * The chips are exposed through `values`. The `value` is the text that has been typed but not yet turned into a chip. Each chip is
 * submitted with the form under the input's `name`. Empty and duplicate chips are ignored.
 *
 * @csspart chips - The element that contains the chips and the native input.
 * @csspart chip - Each chip.
 *
 * @event {Event} change - Dispatches when the user adds or removes a chip.
 */
@customElement(CHIP_INPUT_TAG_NAME)
export class ChipInputComponent extends BaseInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = CHIP_INPUT_TAG_NAME;

  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY] = [ChipComponent];

  public static override styles = [super.styles, unsafeCSS(styles)];

  /**
   * The chips in the input, in the order they were added. Assign a new array to change them.
   * @default []
   */
  @property({ attribute: false })
  public values: string[] = [];

  @state() private _announcement = '';

  #initialValues: string[] = [];

  constructor() {
    super();
    this.addEventListener('focusout', this.#onFocusOut);
  }

  /** @ignore */
  public override focus(options?: FocusOptions): void {
    const control = this.#getControl();
    if (control) {
      control.focus(options);
      return;
    }
    super.focus(options);
  }

  /** @ignore */
  public override formResetCallback(): void {
    super.formResetCallback();
    this.values = [...this.#initialValues];
  }

  /** @ignore */
  public override formStateRestoreCallback(restoredState: FormRestoreState | null): void {
    this.value = '';
    this.values = restoredState instanceof FormData ? restoredState.getAll(this.name).filter((entry): entry is string => typeof entry === 'string') : [];
  }

  public override firstUpdated(changedProperties: PropertyValues): void {
    super.firstUpdated(changedProperties);
    this.#initialValues = [...this.values];
    this.renderRoot.querySelector('.container')?.addEventListener('mousedown', this.#onContainerMouseDown);
  }

  public override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    if (changedProperties.has('values') && new Set(this.values).size !== this.values.length) {
      this.values = Array.from(new Set(this.values));
    }
  }

  /** @ignore */
  public override applyListValue(value: string): void {
    this.value = value;
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.#commit();
  }

  /** @ignore */
  public override getListValue(): string {
    return '';
  }

  /** @ignore */
  public override getListSelection(): readonly string[] {
    return this.values;
  }

  /** @ignore */
  public override toggleListValue(value: string): void {
    if (this.values.includes(value)) {
      this.#remove(value);
      return;
    }
    this.applyListValue(value);
  }

  protected override _getConstraintMessage(): string {
    const datalist = this._datalist;
    const count = this.values.length;
    if (!datalist?.multiple || !count) {
      return '';
    }
    const { min, max } = datalist;
    if (min !== null && count < min) {
      return `Add at least ${min} ${min === 1 ? 'item' : 'items'}.`;
    }
    return max !== null && count > max ? `Add no more than ${max} ${max === 1 ? 'item' : 'items'}.` : '';
  }

  protected override _getFormValue(): FormData | null {
    if (!this.name || !this.values.length) {
      return null;
    }
    const data = new FormData();
    this.values.forEach(value => data.append(this.name, value));
    return data;
  }

  protected override _renderControl(context: InputControlContext): TemplateResult {
    const hasChips = this.values.length > 0;
    const dense = this.size === 'extra-small' || this.size === 'small' || this.size === 'medium';
    return html`
      <div
        class=${classMap({ chips: true, readonly: this.readonly })}
        part="chips"
        @keydown=${this.#onChipKeydown}
        @forge-chip-delete=${this.#onChipDelete}
        @forge-chip-navigate=${this.#onChipNavigate}>
        ${repeat(
          this.values,
          value => value,
          value => html`<forge-chip class="chip" part="chip" type="field" ?dense=${dense} ?disabled=${context.disabled} .value=${value}>${value}</forge-chip>`
        )}
        <input
          id=${INPUT_CONTROL_ID}
          class="control"
          part="control"
          type="text"
          placeholder=${ifDefined(hasChips ? undefined : this.placeholder || undefined)}
          autocomplete=${ifDefined(this.autocomplete || undefined)}
          aria-label=${ifDefined(context.ariaLabel)}
          aria-invalid=${ifDefined(context.invalid ? 'true' : undefined)}
          .value=${live(this.value)}
          ?disabled=${context.disabled}
          ?readonly=${this.readonly}
          ?required=${this.required && !hasChips}
          @input=${context.onInput}
          @blur=${context.onBlur}
          @keydown=${this.#onControlKeydown} />
      </div>
    `;
  }

  protected override _getInputAccessory(): TemplateResult | typeof nothing {
    return html`<span class="status" role="status">${this._announcement}</span>`;
  }

  #getControl(): HTMLInputElement | null {
    return this.renderRoot?.querySelector<HTMLInputElement>(`#${INPUT_CONTROL_ID}`) ?? null;
  }

  #getChips(): ChipComponent[] {
    return Array.from(this.renderRoot.querySelectorAll<ChipComponent>('forge-chip'));
  }

  #isEditable(): boolean {
    return !this.disabled && !this.readonly;
  }

  #setValues(values: string[], announcement: string): void {
    this.values = values;
    this._announcement = announcement;
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #commit(): void {
    const text = this.value.trim();
    this.value = '';
    if (!text || !this.#isEditable() || this.values.includes(text)) {
      return;
    }
    this.#setValues([...this.values, text], `${text} added`);
  }

  #remove(value: string): void {
    if (!this.#isEditable()) {
      return;
    }
    this.#setValues(
      this.values.filter(existing => existing !== value),
      `${value} removed`
    );
  }

  #isCaretAtStart(control: HTMLInputElement): boolean {
    return control.selectionStart === 0 && control.selectionEnd === 0;
  }

  readonly #onControlKeydown = (event: KeyboardEvent): void => {
    if (event.isComposing || event.defaultPrevented) {
      return;
    }
    const control = event.currentTarget as HTMLInputElement;
    const lastChip = this.values.at(-1);

    if (event.key === 'Enter' && control.value.trim()) {
      event.preventDefault();
      this.#commit();
      return;
    }

    if (lastChip === undefined || !this.#isCaretAtStart(control)) {
      return;
    }

    const hasModifier = event.shiftKey || event.altKey || event.ctrlKey || event.metaKey;
    if (event.key === 'Backspace' && this.#isEditable()) {
      event.preventDefault();
      this.#remove(lastChip);
    } else if (event.key === 'ArrowLeft' && !hasModifier) {
      event.preventDefault();
      this.#getChips().at(-1)?.focus();
    }
  };

  #removeChip(chip: ChipComponent): void {
    const chips = this.#getChips();
    const next = chips[chips.indexOf(chip) + 1] ?? this.#getControl();
    if (this.#isEditable()) {
      next?.focus();
    }
    this.#remove(chip.value as string);
  }

  readonly #onChipKeydown = (event: KeyboardEvent): void => {
    if ((event.key === 'Backspace' || event.key === 'Delete') && event.target instanceof ChipComponent) {
      event.preventDefault();
      this.#removeChip(event.target);
    }
  };

  readonly #onChipDelete = (event: Event): void => {
    this.#removeChip(event.target as ChipComponent);
  };

  readonly #onChipNavigate = (event: Event): void => {
    event.stopPropagation();
    const { direction } = (event as CustomEvent<IChipNavigateEventData>).detail;
    const chips = this.#getChips();
    const index = chips.indexOf(event.target as ChipComponent);
    const target = direction === 'next' ? (chips[index + 1] ?? this.#getControl()) : chips[index - 1];
    target?.focus();
  };

  readonly #onFocusOut = (): void => {
    this.#commit();
  };

  readonly #onContainerMouseDown = (event: Event): void => {
    const container = event.currentTarget as HTMLElement;
    const path = event.composedPath();
    const interactive = path.slice(0, path.indexOf(container)).some(node => node instanceof Element && node.matches(INTERACTIVE_SELECTOR));
    if (interactive || this.disabled) {
      return;
    }
    event.preventDefault();
    this.#getControl()?.focus();
  };
}
