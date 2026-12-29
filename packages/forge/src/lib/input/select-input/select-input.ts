import { provide } from '@lit/context';
import { CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY, CUSTOM_ELEMENT_NAME_PROPERTY } from '@tylertech/forge-core';
import { html, nothing, PropertyValues, TemplateResult, unsafeCSS } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { SELECT_LIKE_MULTIPLE, toggleFocusIndicator } from '../../constants.js';
import { DividerComponent } from '../../divider/divider.js';
import { OptionGroupComponent } from '../../option/option-group/option-group.js';
import { OptionComponent } from '../../option/option/option.js';
import { PopoverComponent } from '../../popover/popover.js';
import type { FormRestoreState } from '../../core/utils/form-utils.js';
import { BaseInputComponent, InputControl, InputControlContext } from '../base/base-input.js';
import { INPUT_CONTROL_ID } from '../base/base-input-constants.js';
import { LISTBOX_SIZE, ListboxSize } from '../../listbox/listbox-constants.js';
import { SELECT_INPUT_LISTBOX_ID, SELECT_INPUT_OPTION_TAG_NAME, SELECT_INPUT_TAG_NAME, SELECT_INPUT_TYPE_AHEAD_RESET_MS } from './select-input-constants.js';

import styles from './select-input.scss';

const INTERACTIVE_SELECTOR = 'a[href], button, select, textarea, label, [role="button"], [tabindex], forge-button, forge-icon-button';

declare global {
  interface HTMLElementTagNameMap {
    'forge-select-input': SelectInputComponent;
  }
}

const getDefaultSlotText = (option: Element): string =>
  Array.from(option.childNodes)
    .filter(node => node.nodeType === Node.TEXT_NODE || (node instanceof Element && !node.hasAttribute('slot')))
    .map(node => node.textContent ?? '')
    .join('')
    .replace(/\s+/g, ' ')
    .trim();

const getOptionLabel = (option: OptionComponent): string => option.label ?? getDefaultSlotText(option);

const getOptionValue = (option: OptionComponent): string => `${option.value ?? option.getAttribute('value') ?? getOptionLabel(option)}`;

const MULTIPLE_LABEL_SEPARATOR = ', ';

const isPrintableKey = (event: KeyboardEvent): boolean => event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;

/**
 * @tag forge-select-input
 *
 * @summary An input that lets the user choose one value from a list of options that open in a dropdown.
 *
 * @description
 * Use a select input to choose a single value from a known set of options. Place `<forge-option>` elements in the default slot, and
 * optionally organize them with `<forge-option-group>` elements and separate them with `<forge-divider>` elements. The `value` is
 * the `value` of the selected option (or its text when the option has no `value`), and is submitted with the form. The text of the
 * selected option is shown in the input; when no option matches the `value`, nothing is selected and the `placeholder` is shown.
 *
 * The options are never edited by the user, so the input cannot hold anything but the value of an option. An option with an empty
 * `value` is a regular option: selecting it makes the `value` an empty string, which still satisfies `required`.
 *
 * The dropdown opens when the input is clicked, or with the arrow keys, Enter, or Space. While it is open the arrow keys, Home, and
 * End move the active option, Enter or Space selects it, Escape closes the dropdown without changing the value, and Tab selects the
 * active option as focus moves on. Typing characters moves the active option to the next option whose text starts with them.
 *
 * Choosing an option dispatches `input` and `change` events. Changing the `value` programmatically does not.
 *
 * Set `multiple` to let the user choose any number of options. The chosen values are held in `values` (in the order the options appear)
 * and `value` is the first of them. The dropdown stays open while options are toggled with the mouse, Enter, or Space, and the
 * text of every selected option is shown in the input, separated by commas. Each value is submitted with the form under the same
 * `name`, and `required` is satisfied when at least one option is selected.
 *
 * @dependency forge-option
 * @dependency forge-option-group
 * @dependency forge-divider
 * @dependency forge-popover
 *
 * @csspart popover - The popover that contains the options.
 * @csspart list - The element that contains the options.
 *
 * @slot - The `<forge-option>`, `<forge-option-group>`, and `<forge-divider>` elements to choose from.
 */
@customElement(SELECT_INPUT_TAG_NAME)
export class SelectInputComponent extends BaseInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = SELECT_INPUT_TAG_NAME;

  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY] = [OptionComponent, OptionGroupComponent, DividerComponent, PopoverComponent];

  public static override styles = [super.styles, unsafeCSS(styles)];

  /**
   * Whether more than one option can be selected at once. When `true`, the selection is held in `values`.
   * @default false
   * @attribute
   */
  @provide({ context: SELECT_LIKE_MULTIPLE })
  @property({ type: Boolean, reflect: true })
  public multiple = false;

  /**
   * The minimum number of options that must be selected when `multiple` is `true`. An empty selection is only invalid when `required` is set.
   * @default null
   * @attribute
   */
  @property({ type: Number })
  public min: number | null = null;

  /**
   * The maximum number of options that can be selected when `multiple` is `true`. Options can't be selected once the maximum is reached.
   * @default null
   * @attribute
   */
  @property({ type: Number })
  public max: number | null = null;

  /**
   * The values of the selected options when `multiple` is `true`. The first value is mirrored by `value`.
   * @default []
   */
  @property({ attribute: false })
  public values: string[] = [];

  @provide({ context: LISTBOX_SIZE })
  @state()
  private _listboxSize: ListboxSize = 'medium';

  @state() private _open = false;

  @query('forge-popover') private _popover?: PopoverComponent;
  @query('.list') private _list?: HTMLElement;

  readonly #observer = new MutationObserver(() => this.requestUpdate());
  #activeOption: OptionComponent | null = null;
  #scrollActiveOption = false;
  #typeAheadBuffer = '';
  #typeAheadTimer?: ReturnType<typeof setTimeout>;
  #initialValues: string[] = [];

  constructor() {
    super();
    this.addEventListener('forge-option-update', this.#onOptionUpdate);
    this.addEventListener('focusout', this.#onFocusOut);
  }

  /** Whether the dropdown is open. */
  public get open(): boolean {
    return this._open;
  }

  /** The option that is currently selected, or `null` when no option matches the `value`. When `multiple`, the first selected option. */
  public get selectedOption(): OptionComponent | null {
    return this.#getSelectedOption() ?? null;
  }

  /** The options that are currently selected, in the order they appear. Holds at most one option unless `multiple` is `true`. */
  public get selectedOptions(): OptionComponent[] {
    return this.#getSelectedOptions();
  }

  /** @ignore */
  public override connectedCallback(): void {
    super.connectedCallback();
    this.#observer.observe(this, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['value', 'disabled', 'label'] });
  }

  /** @ignore */
  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer.disconnect();
    this.#closeList();
  }

  /** @ignore */
  public override formResetCallback(): void {
    super.formResetCallback();
    if (this.multiple) {
      this.values = [...this.#initialValues];
    }
    this.#closeList();
  }

  /** @ignore */
  public override formStateRestoreCallback(restoredState: FormRestoreState | null): void {
    if (this.multiple) {
      this.values = restoredState instanceof FormData ? restoredState.getAll(this.name).filter((entry): entry is string => typeof entry === 'string') : [];
      return;
    }
    super.formStateRestoreCallback(restoredState);
  }

  public override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    this._listboxSize = this.size;
    if (!this.multiple) {
      return;
    }
    if (changedProperties.get('values') !== undefined) {
      this.value = this.values[0] ?? '';
    } else if ((changedProperties.has('value') || changedProperties.has('multiple')) && this.value !== (this.values[0] ?? '')) {
      this.values = this.value ? [this.value] : [];
    }
  }

  public override firstUpdated(changedProperties: PropertyValues): void {
    super.firstUpdated(changedProperties);
    this.#initialValues = [...this.values];
    this.renderRoot.querySelector('.container')?.addEventListener('click', this.#onContainerClick);
  }

  public override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    this.#syncSelectedOption();
    this.#syncPopover();
  }

  protected override _supportsList(): boolean {
    return false;
  }

  protected override _getConstraintMessage(): string {
    const count = this.multiple ? this.#getSelectedOptions().length : 0;
    if (count && this.min !== null && count < this.min) {
      return `Select at least ${this.min} ${this.min === 1 ? 'option' : 'options'}.`;
    }
    return this.max !== null && count > this.max ? `Select no more than ${this.max} ${this.max === 1 ? 'option' : 'options'}.` : '';
  }

  protected override _getControlValue(): string {
    return this.#getSelectedOptions().map(getOptionLabel).join(MULTIPLE_LABEL_SEPARATOR);
  }

  protected override _getFormValue(): FormData | string | null {
    const selected = this.#getSelectedOptions();
    if (!selected.length) {
      return null;
    }
    if (!this.multiple) {
      return this.value;
    }
    if (!this.name) {
      return null;
    }
    const data = new FormData();
    selected.forEach(option => data.append(this.name, getOptionValue(option)));
    return data;
  }

  protected override _renderControl(context: InputControlContext): TemplateResult {
    return html`
      <input
        id=${INPUT_CONTROL_ID}
        class="control"
        part="control"
        type="text"
        role="combobox"
        inputmode="none"
        autocomplete="off"
        spellcheck="false"
        placeholder=${ifDefined(this.placeholder || undefined)}
        aria-label=${ifDefined(context.ariaLabel)}
        aria-invalid=${ifDefined(context.invalid ? 'true' : undefined)}
        .value=${live(this._getControlValue())}
        ?disabled=${context.disabled}
        ?readonly=${this.readonly}
        ?required=${this.required}
        @beforeinput=${this.#onBeforeInput}
        @input=${this.#onInput}
        @keydown=${this.#onKeydown}
        @blur=${context.onBlur} />
    `;
  }

  protected override _updateControl(control: InputControl, changedProperties: PropertyValues): void {
    super._updateControl(control, changedProperties);
    control.setAttribute('aria-haspopup', 'listbox');
    control.setAttribute('aria-expanded', `${this._open}`);
    control.setAttribute('aria-controls', SELECT_INPUT_LISTBOX_ID);
    if ('ariaActiveDescendantElement' in control) {
      control.ariaActiveDescendantElement = this._open ? this.#activeOption : null;
    }
  }

  protected override _getInputAccessory(): TemplateResult | typeof nothing {
    return html`
      <forge-icon class=${classMap({ 'list-icon': true, expanded: this._open })} part="list-icon" name="arrow_drop_down" aria-hidden="true"></forge-icon>
      <forge-popover
        class="popover"
        part="popover"
        trigger-type="manual"
        placement="bottom-start"
        anchor-accessibility="none"
        @forge-popover-toggle=${this.#onPopoverToggle}>
        <div
          id=${SELECT_INPUT_LISTBOX_ID}
          class="list"
          part="list"
          role="listbox"
          tabindex="-1"
          aria-multiselectable=${ifDefined(this.multiple ? 'true' : undefined)}
          aria-label=${ifDefined(this.label || this.getAttribute('aria-label') || undefined)}
          @mousedown=${this.#onListMouseDown}
          @click=${this.#onListClick}>
          <slot></slot>
        </div>
      </forge-popover>
    `;
  }

  #getControl(): HTMLInputElement | null {
    return this.renderRoot?.querySelector<HTMLInputElement>(`#${INPUT_CONTROL_ID}`) ?? null;
  }

  #isInteractive(): boolean {
    const control = this.#getControl();
    return !!control && !control.disabled && !control.readOnly;
  }

  #getOptions(): OptionComponent[] {
    return Array.from(this.querySelectorAll<OptionComponent>(SELECT_INPUT_OPTION_TAG_NAME));
  }

  #getSelectableOptions(): OptionComponent[] {
    return this.#getOptions().filter(option => !option.disabled);
  }

  #getSelectedOptions(): OptionComponent[] {
    const options = this.#getOptions();
    if (!this.multiple) {
      const selected = options.find(option => getOptionValue(option) === this.value);
      return selected ? [selected] : [];
    }
    return options.filter(option => this.values.includes(getOptionValue(option)));
  }

  #getSelectedOption(): OptionComponent | undefined {
    return this.#getSelectedOptions()[0];
  }

  #syncSelectedOption(): void {
    const selected = new Set(this.#getSelectedOptions());
    for (const option of this.#getOptions()) {
      const isSelected = selected.has(option);
      if (option.selected !== isSelected) {
        option.selected = isSelected;
      }
    }
  }

  #syncPopover(): void {
    const popover = this._popover;
    const container = this.renderRoot.querySelector<HTMLElement>('.container');
    if (!popover || !container) {
      return;
    }
    if (this._open && !popover.open) {
      if (this._list) {
        this._list.style.minInlineSize = `${container.getBoundingClientRect().width}px`;
      }
      popover.anchorElement = container;
      popover.open = true;
    } else if (!this._open && popover.open) {
      popover.open = false;
    }
    if (this._open && this.#scrollActiveOption) {
      this.#scrollActiveOption = false;
      this.#activeOption?.scrollIntoView({ block: 'nearest' });
    }
  }

  #setActiveOption(option: OptionComponent | null): void {
    if (option === this.#activeOption) {
      return;
    }
    this.#activeOption?.[toggleFocusIndicator](false);
    this.#activeOption = option;
    option?.[toggleFocusIndicator](true);
    this.#scrollActiveOption = !!option;
    this.requestUpdate();
  }

  #openList(target: 'selected' | 'first' | 'last' = 'selected'): void {
    if (!this.#isInteractive() || !this.#getOptions().length) {
      return;
    }
    const selectable = this.#getSelectableOptions();
    const selected = this.#getSelectedOptions().find(option => !option.disabled);
    const options = {
      first: selectable[0],
      last: selectable.at(-1),
      selected: selected ?? selectable[0]
    };
    this._open = true;
    this.#setActiveOption(options[target] ?? null);
  }

  #closeList(): void {
    this.#setActiveOption(null);
    this.#resetTypeAhead();
    this._open = false;
  }

  #moveActiveOption(offset: 1 | -1): void {
    const selectable = this.#getSelectableOptions();
    if (!selectable.length) {
      return;
    }
    const index = this.#activeOption ? selectable.indexOf(this.#activeOption) : -1;
    const next = index === -1 ? (offset === 1 ? 0 : selectable.length - 1) : (index + offset + selectable.length) % selectable.length;
    this.#setActiveOption(selectable[next]);
  }

  #toggle(option: OptionComponent): void {
    const value = getOptionValue(option);
    const selected = new Set(this.#getSelectedOptions().map(getOptionValue));
    this.#setActiveOption(option);
    if (!selected.delete(value)) {
      if (this.max !== null && selected.size >= this.max) {
        return;
      }
      selected.add(value);
    }
    this.values = this.#getOptions()
      .map(getOptionValue)
      .filter((optionValue, index, all) => selected.has(optionValue) && all.indexOf(optionValue) === index);
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #choose(option: OptionComponent): void {
    if (option.disabled) {
      return;
    }
    if (this.multiple) {
      this.#toggle(option);
      return;
    }
    const value = getOptionValue(option);
    this.#closeList();
    if (value === this.value) {
      return;
    }
    this.value = value;
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #commitActiveOption(): void {
    if (this.#activeOption) {
      this.#choose(this.#activeOption);
    } else {
      this.#closeList();
    }
  }

  #resetTypeAhead(): void {
    clearTimeout(this.#typeAheadTimer);
    this.#typeAheadBuffer = '';
  }

  #typeAhead(character: string): void {
    clearTimeout(this.#typeAheadTimer);
    this.#typeAheadTimer = setTimeout(() => this.#resetTypeAhead(), SELECT_INPUT_TYPE_AHEAD_RESET_MS);
    this.#typeAheadBuffer += character.toLowerCase();

    const [first] = this.#typeAheadBuffer;
    const repeated = this.#typeAheadBuffer.length > 1 && [...this.#typeAheadBuffer].every(typed => typed === first);
    const search = repeated ? first : this.#typeAheadBuffer;
    const selectable = this.#getSelectableOptions();
    const current = this.#activeOption ? selectable.indexOf(this.#activeOption) : -1;
    const start = repeated ? current + 1 : Math.max(current, 0);
    const ordered = [...selectable.slice(start), ...selectable.slice(0, start)];
    const match = ordered.find(option => getOptionLabel(option).toLowerCase().startsWith(search));
    if (match) {
      this.#setActiveOption(match);
    }
  }

  #handleClosedKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.#openList();
        break;
      case 'Home':
      case 'End':
        event.preventDefault();
        this.#openList(event.key === 'Home' ? 'first' : 'last');
        break;
      default:
        if (isPrintableKey(event)) {
          event.preventDefault();
          this.#openList();
          this.#typeAhead(event.key);
        }
    }
  }

  #handleOpenKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        this.#moveActiveOption(event.key === 'ArrowDown' ? 1 : -1);
        break;
      case 'Home':
      case 'End': {
        event.preventDefault();
        const selectable = this.#getSelectableOptions();
        this.#setActiveOption((event.key === 'Home' ? selectable[0] : selectable.at(-1)) ?? null);
        break;
      }
      case 'Enter':
      case ' ':
        if (event.key === ' ' && this.#typeAheadBuffer) {
          event.preventDefault();
          this.#typeAhead(event.key);
          break;
        }
        event.preventDefault();
        this.#commitActiveOption();
        break;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        this.#closeList();
        break;
      case 'Tab':
        if (this.multiple) {
          this.#closeList();
        } else {
          this.#commitActiveOption();
        }
        break;
      default:
        if (isPrintableKey(event)) {
          event.preventDefault();
          this.#typeAhead(event.key);
        }
    }
  }

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.isComposing || !this.#isInteractive()) {
      return;
    }
    if (this._open) {
      this.#handleOpenKeydown(event);
    } else {
      this.#handleClosedKeydown(event);
    }
  };

  readonly #onBeforeInput = (event: Event): void => {
    event.preventDefault();
  };

  readonly #onInput = (event: Event): void => {
    (event.target as HTMLInputElement).value = this._getControlValue();
  };

  readonly #onOptionUpdate = (): void => {
    this.requestUpdate();
  };

  readonly #onFocusOut = (): void => {
    this.#closeList();
  };

  readonly #onPopoverToggle = (event: CustomEvent<{ newState: 'open' | 'closed' }>): void => {
    event.stopPropagation();
    if (event.detail.newState === 'closed' && this._open) {
      this.#closeList();
    }
  };

  readonly #onListMouseDown = (event: MouseEvent): void => {
    event.preventDefault();
  };

  readonly #onListClick = (event: MouseEvent): void => {
    const option = event
      .composedPath()
      .find((target): target is OptionComponent => target instanceof HTMLElement && target.localName === SELECT_INPUT_OPTION_TAG_NAME);
    if (option) {
      this.#choose(option);
    }
  };

  readonly #onContainerClick = (event: Event): void => {
    const container = event.currentTarget as HTMLElement;
    const path = event.composedPath();
    const insideList = !!this._popover && path.includes(this._popover);
    const interactive = path
      .slice(0, path.indexOf(container))
      .some(node => node instanceof Element && node.id !== INPUT_CONTROL_ID && node.matches(INTERACTIVE_SELECTOR));
    if (insideList || interactive) {
      return;
    }
    if (this._open) {
      this.#closeList();
    } else {
      this.#openList();
    }
  };
}
