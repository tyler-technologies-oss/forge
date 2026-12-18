import { provide } from '@lit/context';
import { CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY, CUSTOM_ELEMENT_NAME_PROPERTY } from '@tylertech/forge-core';
import { html, PropertyValues, TemplateResult, unsafeCSS } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { SELECT_LIKE_MULTIPLE, toggleFocusIndicator } from '../../constants.js';
import { BaseModalListboxComponent } from '../../listbox/base/base-modal-listbox.js';
import { OptionComponent } from '../../option/option/option.js';
import { PopoverComponent } from '../../popover/popover.js';
import type { BaseInputComponent } from '../base/base-input.js';
import { INPUT_CONTROL_ID } from '../base/base-input-constants.js';
import { DATALIST_TAG_NAME, DatalistInputState, DatalistOptionConfig, DatalistOptionsCallback } from './datalist-constants.js';

import styles from './datalist.scss';

declare global {
  interface HTMLElementTagNameMap {
    'forge-datalist': DatalistComponent;
  }
}

const OPTION_TAG_NAME = 'forge-option';

/**
 * @tag forge-datalist
 *
 * @summary A list of suggested values that appears below an input as the user types.
 *
 * @description
 * Associate a datalist with an input by setting the input's `list` attribute to the `id` of the datalist. The `id` is resolved in
 * the same root (the document or shadow root) as the input, and a single datalist can be shared by several inputs.
 *
 * Suggestions are `<forge-option>` elements placed inside the datalist. The option's `value` is inserted into the input when it is
 * selected, and its content is the text that is displayed (the value is displayed when the option has no content). Static options
 * are filtered as the user types, by matching the input's value against each option's value and text.
 *
 * To generate the suggestions from the input's value instead, set the `optionsCallback` property. Options returned by the callback
 * are displayed as-is, without any further filtering, and replace any slotted options.
 *
 * Set `nonNarrowing` to keep every option visible while the user types. Instead of filtering, the first option that starts with the typed
 * text becomes the active option.
 *
 * Set `exclusive` to restrict the input to the values of the options. The first option is active when the suggestions open, and a value
 * that matches no option is cleared when the input loses focus or Enter is pressed.
 *
 * The option whose value matches the input's value is marked as selected.
 *
 * Selecting a suggestion updates the input's `value` and dispatches `input` and `change` events from the input. A chip input adds the
 * suggestion as a chip instead. A datalist works with every input except the textarea, password, select and file inputs.
 *
 * Set `multiple` to let the user pick several suggestions from one chip input: the suggestions stay open after one is picked, a picked suggestion is
 * marked as selected (and picking it again removes its chip), and `min` and `max` limit how many chips there can be. Inputs that hold a single value
 * ignore `multiple`.
 *
 * The options are sized to match the input that they are suggested for, unless `size` is set on the datalist.
 *
 * The suggestions are shown in a popover that is anchored to the input that is currently active, so `modal`, `open`, and `anchorElement`
 * are managed by the datalist. The input keeps focus the whole time, and sets `aria-expanded` and the active option on its own control.
 *
 * @dependency forge-option
 * @dependency forge-popover
 *
 * @csspart popover - The popover element.
 * @csspart list - The element that contains the options.
 *
 * @slot - The `<forge-option>` elements to suggest.
 */
@customElement(DATALIST_TAG_NAME)
export class DatalistComponent extends BaseModalListboxComponent<OptionComponent> {
  public static styles = unsafeCSS(styles);

  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = DATALIST_TAG_NAME;

  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY] = [OptionComponent, PopoverComponent];

  /**
   * Generates the options from the current value of the input. Takes precedence over slotted options.
   *
   * The callback may return a promise. When the value changes before a pending result resolves, the pending result is discarded.
   * @default undefined
   */
  @property({ attribute: false })
  public optionsCallback?: DatalistOptionsCallback;

  /**
   * Whether the associated input only accepts a value that matches an enabled option. The first option is made active whenever the
   * suggestions open. When the input commits a value that matches no option (it loses focus or Enter is pressed), the value is
   * cleared and `input` and `change` events are dispatched from the input.
   * @default false
   */
  @property({ type: Boolean, reflect: true })
  public exclusive = false;

  /**
   * Whether typing keeps every option in the list instead of filtering out the ones that don't match. As the user types, the first option
   * that starts with the typed text becomes the active option.
   * @default false
   * @attribute non-narrowing
   */
  @property({ type: Boolean, reflect: true, attribute: 'non-narrowing' })
  public nonNarrowing = false;

  /**
   * Whether more than one suggestion can be selected. The suggestions stay open when one is picked, and picking a selected suggestion deselects it. Only
   * inputs that hold more than one value (the chip input) support it.
   * @default false
   * @attribute
   */
  @provide({ context: SELECT_LIKE_MULTIPLE })
  @property({ type: Boolean, reflect: true })
  public multiple = false;

  /**
   * The minimum number of selections that the input must hold when `multiple` is `true`. An input without any selections is only invalid when it is `required`.
   * @default null
   * @attribute
   */
  @property({ type: Number })
  public min: number | null = null;

  /**
   * The maximum number of selections that the input can hold when `multiple` is `true`. Suggestions can't be picked once the maximum is reached.
   * @default null
   * @attribute
   */
  @property({ type: Number })
  public max: number | null = null;

  @query('.list')
  private _list!: HTMLElement;

  readonly #inputs = new Set<BaseInputComponent>();
  readonly #generated = new Set<HTMLElement>();
  readonly #observer = new MutationObserver(() => this.#onMutation());
  #activeInput: BaseInputComponent | null = null;
  #activeOption: HTMLElement | null = null;
  #selecting = false;
  #requestId = 0;
  #optionIdCounter = 0;

  constructor() {
    super();
    this.modal = true;
    this.initialFocus = 'none';
    this.addEventListener('forge-popover-toggle', evt => evt.stopPropagation());
  }

  /** @ignore */
  public attachInput(input: BaseInputComponent): void {
    if (this.#inputs.has(input)) {
      return;
    }
    this.#inputs.add(input);
    if (this.isConnected) {
      this.#listen(input);
    }
  }

  /** @ignore */
  public detachInput(input: BaseInputComponent): void {
    if (!this.#inputs.delete(input)) {
      return;
    }
    this.#unlisten(input);
    if (this.#activeInput === input) {
      this.#close();
      this.#activeInput = null;
    }
  }

  /** @ignore */
  public getInputState(input: BaseInputComponent): DatalistInputState {
    const active = this.open && this.#activeInput === input;
    return { expanded: active, activeOption: active ? this.#activeOption : null };
  }

  public override connectedCallback(): void {
    super.connectedCallback();
    this.removeAttribute('tabindex');
    this.#inputs.forEach(input => this.#listen(input));
    this.#observer.observe(this, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['value', 'disabled'] });
    this.#requestInputUpdates();
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer.disconnect();
    this.#inputs.forEach(input => this.#unlisten(input));
    this.#close();
  }

  public override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);
    if (changedProperties.has('multiple')) {
      this._internals.ariaMultiSelectable = this.multiple ? 'true' : null;
    }
  }

  public override updated(changedProperties: PropertyValues<this>): void {
    super.updated(changedProperties);
    if (changedProperties.has('open') && changedProperties.get('open') !== undefined) {
      if (!this.open) {
        this.#setActiveOption(null);
      }
      this.#notifyInputs();
    }
    if (this.hasUpdated && (changedProperties.has('multiple') || changedProperties.has('min') || changedProperties.has('max'))) {
      this.#syncSelection();
      this.#notifyInputs();
    }
    if (changedProperties.has('optionsCallback') && changedProperties.get('optionsCallback') !== undefined && this.open && this.#activeInput) {
      this.#show(this.#activeInput);
    }
    if (this.hasUpdated && changedProperties.has('nonNarrowing') && this.open && this.#activeInput && !this.optionsCallback) {
      this.#applyFilter(this.#activeInput.value);
    }
  }

  protected override _renderList(): TemplateResult {
    return html`
      <div class="list" part="list" @mousedown=${this.#onMouseDown} @click=${this._handleClick}>
        <slot></slot>
      </div>
    `;
  }

  protected override _activateItem(option: OptionComponent): void {
    this.#select(option);
  }

  protected override _handleClick(event: Event): void {
    const option = this._getItemFromEvent(event);
    if (option) {
      this._activateItem(option);
    }
  }

  protected override _getAriaTarget(): null {
    return null;
  }

  #listen(input: BaseInputComponent): void {
    input.addEventListener('input', this.#onInput);
    input.addEventListener('change', this.#onChange);
    input.addEventListener('keydown', this.#onKeydown, true);
    input.addEventListener('focusin', this.#onFocusIn);
    input.addEventListener('focusout', this.#onFocusOut);
  }

  #unlisten(input: BaseInputComponent): void {
    input.removeEventListener('focusin', this.#onFocusIn);
    input.removeEventListener('input', this.#onInput);
    input.removeEventListener('change', this.#onChange);
    input.removeEventListener('keydown', this.#onKeydown, true);
    input.removeEventListener('focusout', this.#onFocusOut);
  }

  #isFromControl(event: Event): boolean {
    return (event.composedPath()[0] as Element | undefined)?.id === INPUT_CONTROL_ID;
  }

  #requestInputUpdates(): void {
    const root = this.getRootNode() as Document | ShadowRoot;
    if (!this.id || !('querySelectorAll' in root)) {
      return;
    }
    root.querySelectorAll<BaseInputComponent>(`[list="${CSS.escape(this.id)}"]`).forEach(input => input.requestUpdate?.());
  }

  #getOptions(): OptionComponent[] {
    return Array.from(this.children).filter((child): child is OptionComponent => child.localName === OPTION_TAG_NAME);
  }

  #getValue(option: OptionComponent): string {
    return `${option.value ?? option.getAttribute('value') ?? option.textContent?.trim() ?? ''}`;
  }

  #syncSelection(): void {
    const input = this.#activeInput;
    const value = input?.getListValue();
    const selection = this.multiple ? (input?.getListSelection() ?? []) : value ? [value] : [];
    for (const option of this.#getOptions()) {
      option.selected = selection.includes(this.#getValue(option));
    }
  }

  #getSelectableOptions(): OptionComponent[] {
    return this.#getOptions().filter(option => !option.hidden && !option.disabled);
  }

  #replaceGeneratedOptions(configs: Array<DatalistOptionConfig | string>): void {
    this.#generated.forEach(option => option.remove());
    this.#generated.clear();

    for (const config of configs) {
      const { value, label, secondaryLabel, disabled } = typeof config === 'string' ? { value: config } : config;
      const option = document.createElement(OPTION_TAG_NAME) as OptionComponent;
      option.value = value;
      option.disabled = !!disabled;
      option.textContent = label ?? value;
      if (secondaryLabel) {
        const secondary = document.createElement('span');
        secondary.slot = 'secondary';
        secondary.textContent = secondaryLabel;
        option.append(secondary);
      }
      this.#generated.add(option);
      this.append(option);
    }
  }

  #applyFilter(text: string): void {
    const normalized = text.trim().toLowerCase();
    for (const option of this.#getOptions()) {
      if (!option.id) {
        option.id = `${DATALIST_TAG_NAME}-option-${++this.#optionIdCounter}`;
      }
      if (this.#generated.has(option)) {
        option.hidden = false;
        continue;
      }
      if (this.optionsCallback) {
        option.hidden = true;
        continue;
      }
      if (this.nonNarrowing) {
        option.hidden = false;
        continue;
      }
      const optionText = option.textContent?.trim().toLowerCase() ?? '';
      option.hidden = !!normalized && !this.#getValue(option).toLowerCase().includes(normalized) && !optionText.includes(normalized);
    }
  }

  #findPrefixMatch(text: string): OptionComponent | undefined {
    const normalized = text.trim().toLowerCase();
    if (!normalized) {
      return undefined;
    }
    return this.#getSelectableOptions().find(option => {
      const optionText = option.textContent?.trim().toLowerCase() ?? '';
      return optionText.startsWith(normalized) || this.#getValue(option).toLowerCase().startsWith(normalized);
    });
  }

  async #show(input: BaseInputComponent, activate?: 'first' | 'last' | 'match'): Promise<void> {
    if (input.disabled || input.readonly) {
      return;
    }

    const requestId = ++this.#requestId;
    this.#activeInput = input;
    this._inputSize = input.size;

    if (this.optionsCallback) {
      const configs = await Promise.resolve(this.optionsCallback(input.value)).catch(() => []);
      if (requestId !== this.#requestId) {
        return;
      }
      this.#replaceGeneratedOptions(configs);
    } else if (this.#generated.size) {
      this.#replaceGeneratedOptions([]);
    }

    this.#applyFilter(input.value);
    this.#syncSelection();
    this.#setActiveOption(null);

    if (!this.#getOptions().some(option => !option.hidden)) {
      this.#close();
      return;
    }

    await this.updateComplete;
    if (requestId !== this.#requestId) {
      return;
    }
    this.#openPopover(input);

    const target = activate ?? (this.exclusive ? 'first' : undefined);
    if (target === 'match') {
      const match = this.#findPrefixMatch(input.value) ?? (this.exclusive ? this.#getSelectableOptions()[0] : undefined);
      this.#setActiveOption(match ?? null);
    } else if (target) {
      const selectable = this.#getSelectableOptions();
      this.#setActiveOption((target === 'first' ? selectable[0] : selectable[selectable.length - 1]) ?? null);
    }
  }

  #openPopover(input: BaseInputComponent): void {
    const anchor = input.shadowRoot?.querySelector<HTMLElement>('[part="container"]') ?? input;
    this._list.style.minInlineSize = `${anchor.getBoundingClientRect().width}px`;
    this._internals.ariaLabel = input.label || input.getAttribute('aria-label') || null;
    this.anchorElement = anchor;
    this.open = true;
    this.#notifyInputs();
  }

  #close(): void {
    this.#requestId++;
    this.#setActiveOption(null);
    if (!this.open) {
      return;
    }
    this.open = false;
    this.#notifyInputs();
  }

  #setActiveOption(option: HTMLElement | null): void {
    if (option === this.#activeOption) {
      return;
    }
    (this.#activeOption as OptionComponent | null)?.[toggleFocusIndicator](false);
    this.#activeOption = option;
    if (option) {
      (option as OptionComponent)[toggleFocusIndicator](true);
      option.scrollIntoView({ block: 'nearest' });
    }
    this.#notifyInputs();
  }

  #moveActiveOption(offset: 1 | -1): void {
    const selectable = this.#getSelectableOptions();
    if (!selectable.length) {
      return;
    }
    const index = this.#activeOption ? selectable.indexOf(this.#activeOption as OptionComponent) : -1;
    const next = index === -1 ? (offset === 1 ? 0 : selectable.length - 1) : (index + offset + selectable.length) % selectable.length;
    this.#setActiveOption(selectable[next]);
  }

  #select(option: OptionComponent): void {
    const input = this.#activeInput;
    if (!input || option.disabled) {
      return;
    }
    if (this.multiple) {
      this.#toggle(input, option);
      return;
    }
    this.#setInputValue(input, this.#getValue(option));
    this.#close();
  }

  #toggle(input: BaseInputComponent, option: OptionComponent): void {
    const value = this.#getValue(option);
    const limitReached = this.max !== null && input.getListSelection().length >= this.max;
    if (limitReached && !input.getListSelection().includes(value)) {
      return;
    }
    this.#selecting = true;
    input.toggleListValue(value);
    this.#selecting = false;
    if (this.optionsCallback) {
      this.#show(input);
      return;
    }
    this.#applyFilter(input.value);
    this.#syncSelection();
  }

  #setInputValue(input: BaseInputComponent, value: string): void {
    this.#selecting = true;
    input.applyListValue(value);
    this.#selecting = false;
  }

  async #enforceExclusive(input: BaseInputComponent): Promise<void> {
    const { value } = input;
    if (!this.exclusive || !value) {
      return;
    }

    let accepted: boolean;
    if (this.optionsCallback) {
      const configs = await Promise.resolve(this.optionsCallback(value)).catch((): Array<DatalistOptionConfig | string> => []);
      accepted = configs.some(config => {
        const { value: optionValue, disabled } = typeof config === 'string' ? { value: config, disabled: false } : config;
        return !disabled && optionValue === value;
      });
    } else {
      accepted = this.#getOptions().some(option => !option.disabled && this.#getValue(option) === value);
    }

    if (!accepted && input.value === value) {
      this.#setInputValue(input, '');
    }
  }

  #notifyInputs(): void {
    this.#inputs.forEach(input => input.requestUpdate());
  }

  #onMutation(): void {
    if (this.open && this.#activeInput && !this.optionsCallback) {
      this.#applyFilter(this.#activeInput.value);
      if (!this.#getOptions().some(option => !option.hidden)) {
        this.#close();
      }
    }
  }

  readonly #onInput = (event: Event): void => {
    if (this.#selecting || !this.#isFromControl(event)) {
      return;
    }
    this.#show(event.currentTarget as BaseInputComponent, this.nonNarrowing ? 'match' : undefined);
  };

  readonly #onChange = (event: Event): void => {
    if (this.open && this.#activeInput === event.currentTarget) {
      this.#syncSelection();
    }
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (!this.#isFromControl(event)) {
      return;
    }
    const input = event.currentTarget as BaseInputComponent;
    const isActiveInput = this.open && this.#activeInput === input;

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        if (isActiveInput) {
          this.#moveActiveOption(event.key === 'ArrowDown' ? 1 : -1);
        } else {
          this.#show(input, event.key === 'ArrowDown' ? 'first' : 'last');
        }
        break;
      }
      case 'Enter': {
        if (isActiveInput && this.#activeOption) {
          event.preventDefault();
          this.#select(this.#activeOption as OptionComponent);
        } else {
          this.#enforceExclusive(input);
        }
        break;
      }
    }
  };

  readonly #onFocusIn = (event: FocusEvent): void => {
    if (!this.#isFromControl(event)) {
      return;
    }
    const input = event.currentTarget as BaseInputComponent;
    if (this.open && this.#activeInput === input) {
      return;
    }
    this.#show(input);
  };

  readonly #onFocusOut = (event: FocusEvent): void => {
    this.#enforceExclusive(event.currentTarget as BaseInputComponent);
    this.#close();
  };

  readonly #onMouseDown = (event: MouseEvent): void => {
    event.preventDefault();
  };
}
