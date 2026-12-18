import { consume, ContextRoot, provide } from '@lit/context';
import { CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY, CUSTOM_ELEMENT_NAME_PROPERTY } from '@tylertech/forge-core';
import { html, PropertyValues, render, TemplateResult, unsafeCSS } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { SELECT_LIKE_DISABLED, SELECT_LIKE_MULTIPLE, toggleFocusIndicator } from '../../constants.js';
import { BaseLitElement } from '../../core/base/base-lit-element.js';
import { setDefaultAria } from '../../core/utils/a11y-utils.js';
import { composedPathFrom } from '../../core/utils/event-utils.js';
import { FocusGroupController } from '../../core/utils/focus-group.js';
import { FormRestoreReason, FormRestoreState } from '../../core/utils/form-utils.js';
import { KeyActionController } from '../../core/utils/key-action.js';
import { toggleState } from '../../core/utils/utils.js';
import { TIME_INPUT_TAG_NAME } from '../../input/time-input/time-input-constants.js';
import { OPTION_CONSTANTS } from '../../option/option/option-constants.js';
import { OptionComponent } from '../../option/option/option.js';
import type { OverlayPlacement } from '../../overlay/overlay-constants.js';
import { PopoverComponent } from '../../popover/popover.js';
import type { IPopoverToggleEventData } from '../../popover/popover-constants.js';
import {
  SECONDS_PER_MINUTE,
  TIME_PICKER_NEO_BAD_INPUT_MESSAGE,
  TIME_PICKER_NEO_DEFAULT_FORMAT,
  TIME_PICKER_NEO_DEFAULT_MAX,
  TIME_PICKER_NEO_DEFAULT_MIN,
  TIME_PICKER_NEO_DEFAULT_PLACEMENT,
  TIME_PICKER_NEO_INPUT_CONFIG,
  TimePickerNeoInputConfig,
  TIME_PICKER_NEO_DEFAULT_STEP,
  TIME_PICKER_NEO_NOW_ATTRIBUTE,
  TIME_PICKER_NEO_NOW_LABEL,
  TIME_PICKER_NEO_TAG_NAME,
  TIME_PICKER_NEO_TOGGLE_EVENT,
  TimePickerNeoTime,
  TimePickerNeoToggleEventData
} from './time-picker-neo-constants.js';
import { formatTime, generateTimes, parseTime, sanitizeStep, serializeTime } from './time-picker-neo-utils.js';

import styles from './time-picker-neo.scss';

interface TimePickerNeoItem {
  key: string;
  value: string;
  label: string;
  disabled: boolean;
  selected: boolean;
  now: boolean;
}

declare global {
  interface HTMLElementTagNameMap {
    'forge-time-picker-neo': TimePickerNeoComponent;
  }
  interface HTMLElementEventMap {
    'forge-time-picker-neo-toggle': CustomEvent<TimePickerNeoToggleEventData>;
  }
}

/**
 * @tag forge-time-picker-neo
 *
 * @summary A listbox of times of day to choose from, shown inline or in a popover.
 *
 * @description
 * The picker renders a `forge-option` for each time from `min` to `max`, `step` seconds apart, as light DOM children of the
 * host, and the host has the `listbox` role. Times are written and read as 24-hour `HH:mm` or `HH:mm:ss` strings in `value`,
 * `min`, `max`, `disabledTimes`, and `customTimes` (a `Date` is also accepted by the two array properties, and only its time of
 * day is used). The `format` property is a CLDR pattern that only controls how the times are displayed, including whether they
 * use 12-hour or 24-hour time.
 *
 * The picker is form-associated. Its `value` (or each of its `values` when `multiple`) is submitted under `name`. The options
 * are managed by the picker, so do not add or remove children.
 *
 * By default the list is shown inline. Set `modal` to show it in a popover that is controlled with `open` and positioned around
 * the `anchor`. Provide an accessible name with `aria-label` or `aria-labelledby`.
 *
 * @dependency forge-option
 * @dependency forge-popover
 *
 * @event {Event} input - Dispatches when the selection changes.
 * @event {Event} change - Dispatches when the selection changes. Cancel it to revert the selection.
 * @event {CustomEvent<TimePickerNeoToggleEventData>} forge-time-picker-neo-toggle - Dispatches when the popover opens or closes.
 *
 * @csspart list - The element that contains the options.
 * @csspart popover - The popover that contains the list when `modal` is set.
 *
 * @state disabled - Applied when the picker is disabled.
 * @state multiple - Applied when the picker allows multiple selection.
 * @state modal - Applied when the picker is shown in a popover.
 * @state open - Applied when the popover is open.
 *
 * @slot - The generated options.
 */
@customElement(TIME_PICKER_NEO_TAG_NAME)
export class TimePickerNeoComponent extends BaseLitElement {
  public static styles = unsafeCSS(styles);
  public static formAssociated = true;

  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = TIME_PICKER_NEO_TAG_NAME;

  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY] = [OptionComponent, PopoverComponent];

  /** @internal */
  public static contextRoot = new ContextRoot();

  /**
   * The earliest time that is listed, as a 24-hour `HH:mm` or `HH:mm:ss` string. When it is later than `max`, the times cross midnight.
   * Ignored when `customTimes` is set. Defaults to the `min` of the time input that the picker is slotted into, or `'00:00'`.
   * @default null
   * @attribute
   */
  @property()
  public min: TimePickerNeoTime | null = null;

  /**
   * The latest time that is listed, as a 24-hour `HH:mm` or `HH:mm:ss` string. Ignored when `customTimes` is set. Defaults to the
   * `max` of the time input that the picker is slotted into, or `'23:59:59'`.
   * @default null
   * @attribute
   */
  @property()
  public max: TimePickerNeoTime | null = null;

  /**
   * The number of seconds between listed times. At most 5000 times are listed. Ignored when `customTimes` is set. Defaults to the
   * `step` of the time input that the picker is slotted into, or `1800`.
   * @default null
   * @attribute
   */
  @property({ type: Number })
  public step: number | null = null;

  /**
   * The CLDR pattern that the times are displayed in, for example `HH:mm` for 24-hour time or `h:mm:ss a` for 12-hour time with
   * seconds. An invalid pattern falls back to the default. Defaults to the `format` of the time input that the picker is slotted
   * into, or `'h:mm a'`.
   * @default null
   * @attribute
   */
  @property()
  public format: string | null = null;

  /**
   * Whether the picker is disabled.
   * @default false
   * @attribute
   */
  @provide({ context: SELECT_LIKE_DISABLED })
  @property({ type: Boolean })
  public disabled = false;

  /**
   * Whether more than one time can be selected. The selection is then held in `values`.
   * @default false
   * @attribute
   */
  @provide({ context: SELECT_LIKE_MULTIPLE })
  @property({ type: Boolean })
  public multiple = false;

  /**
   * Times that are listed but cannot be selected. A time that is not listed is ignored.
   * @default []
   */
  @property({ attribute: false })
  public disabledTimes: TimePickerNeoTime[] = [];

  /**
   * The times to list, in the order given, instead of the times generated from `min`, `max`, and `step`. Invalid and duplicate
   * times are dropped.
   * @default []
   */
  @property({ attribute: false })
  public customTimes: TimePickerNeoTime[] = [];

  /**
   * Whether a "Now" option is listed first. Selecting it selects the current time, to the minute (or to the second when `step`
   * is not a whole number of minutes).
   * @default false
   * @attribute
   */
  @property({ type: Boolean })
  public now = false;

  /**
   * Whether the list is shown in a popover, positioned around the `anchor`, instead of inline.
   * @default false
   * @attribute
   */
  @property({ type: Boolean, reflect: true })
  public modal = false;

  /**
   * Whether the popover is open. Only applies when `modal` is set. The popover closes when a time is selected (unless `multiple`),
   * and when the user dismisses it.
   * @default false
   * @attribute
   */
  @property({ type: Boolean, reflect: true })
  public open = false;

  /**
   * The id of the element that the popover is anchored to. When there is no anchor, the previous sibling element is used.
   * The anchor receives `aria-haspopup="listbox"` and an `aria-expanded` state.
   * @default null
   * @attribute
   */
  @property()
  public anchor: string | null = null;

  /**
   * The element that the popover is anchored to. Takes precedence over `anchor`.
   * @default null
   */
  @property({ attribute: false })
  public anchorElement: HTMLElement | null = null;

  /**
   * The placement of the popover relative to the anchor.
   * @default 'bottom-start'
   * @attribute
   */
  @property()
  public placement: OverlayPlacement = TIME_PICKER_NEO_DEFAULT_PLACEMENT;

  /**
   * The name of the picker, submitted with form data.
   * @default ''
   * @attribute
   */
  @property({ reflect: true })
  public name = '';

  /**
   * Whether a time must be selected for the picker to be valid.
   * @default false
   * @attribute
   */
  @property({ type: Boolean })
  public required = false;

  /**
   * The selected times, as 24-hour `HH:mm` or `HH:mm:ss` strings. Only the first is kept unless `multiple` is set.
   * @default []
   */
  @property({ attribute: false })
  public values: string[] = [];

  /**
   * The selected time, as a 24-hour `HH:mm` or `HH:mm:ss` string. When `multiple`, this is the first of `values`.
   * @default ''
   * @attribute
   */
  @property()
  public set value(value: string) {
    this.values = value ? [value] : [];
  }
  public get value(): string {
    return this.values[0] ?? '';
  }

  @consume({ context: TIME_PICKER_NEO_INPUT_CONFIG, subscribe: true })
  @state()
  private _inputConfig?: TimePickerNeoInputConfig;

  @query('forge-popover')
  private _popover?: PopoverComponent;

  readonly #internals: ElementInternals;
  readonly #validationHelper = document.createElement('input');
  #defaultValues: string[] = [];
  #ariaAnchor: HTMLElement | null = null;
  #returnFocusTo: HTMLElement | null = null;

  readonly #focusGroup = new FocusGroupController<OptionComponent>(this, {
    selector: OPTION_CONSTANTS.elementName,
    orientation: 'vertical',
    wrap: true,
    useActiveDescendant: true,
    onFocusChange: args => {
      args.newElement[toggleFocusIndicator](args.focusVisible);
      args.oldElement?.[toggleFocusIndicator](false);
      args.newElement.scrollIntoView({ block: 'nearest' });
    }
  });

  constructor() {
    super();
    this.#internals = this.attachInternals();
    this.#validationHelper.type = 'time';
    new KeyActionController(this, {
      actions: [
        { key: ['ArrowUp', 'ArrowDown'], handler: evt => this.#focusGroup.fromEvent(evt, { focusVisible: true }), allowRepeat: true, allowDefault: true },
        { key: ['Home', 'End'], handler: evt => this.#focusGroup.fromEvent(evt, { focusVisible: true }) },
        { key: [' ', 'Enter'], handler: () => this.#handleSelectKey() },
        {
          key: [
            { key: 'a', modifier: 'ctrl' },
            { key: 'a', modifier: 'meta' }
          ],
          handler: evt => this.#handleSelectAllKey(evt)
        },
        { key: 'Escape', handler: () => this.#handleEscapeKey(), allowDefault: true }
      ],
      searchHandler: searchString => this.#handleTypeAhead(searchString)
    });
    this.addEventListener('blur', () => this.#focusGroup.currentElement?.[toggleFocusIndicator](false));
    this.addEventListener('focusout', evt => this.#handleFocusOut(evt));
  }

  public override connectedCallback(): void {
    // Attach the time input's context root first so the settings reach this picker even when it is upgraded before the input
    const timeInput = this.closest(TIME_INPUT_TAG_NAME);
    if (timeInput) {
      TimePickerNeoComponent.contextRoot.attach(timeInput);
    }
    super.connectedCallback();
    setDefaultAria(this, this.#internals, {
      role: 'listbox',
      ariaOrientation: 'vertical',
      ariaMultiSelectable: this.multiple ? 'true' : null,
      ariaDisabled: this.disabled ? 'true' : null
    });
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#updateAnchorAria(null);
  }

  public override firstUpdated(): void {
    this.#defaultValues = [...this.values];
  }

  public override willUpdate(changedProperties: PropertyValues<this>): void {
    if (changedProperties.has('multiple')) {
      setDefaultAria(this, this.#internals, { ariaMultiSelectable: this.multiple ? 'true' : null });
      toggleState(this.#internals, 'multiple', this.multiple);
      if (!this.multiple && this.values.length > 1) {
        this.values = [this.values[0]];
      }
    }

    if (changedProperties.has('disabled')) {
      setDefaultAria(this, this.#internals, { ariaDisabled: this.disabled ? 'true' : null });
      toggleState(this.#internals, 'disabled', this.disabled);
      if (this.disabled) {
        this.open = false;
      }
    }

    if (changedProperties.has('modal') || changedProperties.has('open') || changedProperties.has('disabled')) {
      const hidden = this.modal && !this.open;
      setDefaultAria(this, this.#internals, { ariaHidden: hidden ? 'true' : null });
      this.tabIndex = this.disabled || hidden ? -1 : 0;
      toggleState(this.#internals, 'modal', this.modal);
      toggleState(this.#internals, 'open', this.open);
    }

    this.#updateFormValue();
    render(this.#renderOptions(), this, { host: this });
  }

  public override updated(changedProperties: PropertyValues<this>): void {
    if (!this.modal) {
      this.#updateAnchorAria(null);
      return;
    }

    const popover = this._popover;
    if (!popover) {
      return;
    }
    const anchorElement = this.#resolveAnchor();
    popover.anchorElement = anchorElement as HTMLElement;
    this.#updateAnchorAria(anchorElement);
    if (popover.open !== this.open) {
      popover.open = this.open;
    }
    if (changedProperties.has('open') && this.open !== !!changedProperties.get('open')) {
      this.#handleOpenChange();
    }
  }

  public render(): TemplateResult {
    const list = html`
      <div class="list" part="list" @click=${this.#handleClick}>
        <slot></slot>
      </div>
    `;
    if (!this.modal) {
      return list;
    }
    return html`
      <forge-popover class="popover" part="popover" trigger-type="manual" placement=${this.placement} @forge-popover-toggle=${this.#handlePopoverToggle}>
        ${list}
      </forge-popover>
    `;
  }

  // *****
  // Options
  // *****

  get #optionElements(): OptionComponent[] {
    return Array.from(this.querySelectorAll<OptionComponent>(OPTION_CONSTANTS.elementName));
  }

  get #times(): number[] {
    const custom = Array.from(new Set((this.customTimes ?? []).map(time => parseTime(time)).filter((time): time is number => time !== null)));
    if (custom.length) {
      return custom;
    }
    const min = this.#minTime;
    const max = this.#maxTime;
    return min === null || max === null ? [] : generateTimes(min, max, this.#stepSeconds);
  }

  get #minTime(): number | null {
    return this.min ? parseTime(this.min) : (parseTime(this._inputConfig?.min) ?? parseTime(TIME_PICKER_NEO_DEFAULT_MIN));
  }

  get #maxTime(): number | null {
    return this.max ? parseTime(this.max) : (parseTime(this._inputConfig?.max) ?? parseTime(TIME_PICKER_NEO_DEFAULT_MAX));
  }

  get #stepSeconds(): number {
    return this.step ?? this._inputConfig?.step ?? TIME_PICKER_NEO_DEFAULT_STEP;
  }

  get #timeFormat(): string {
    return this.format || this._inputConfig?.format || TIME_PICKER_NEO_DEFAULT_FORMAT;
  }

  get #usesSeconds(): boolean {
    return this.customTimes?.length ? this.#times.some(time => time % SECONDS_PER_MINUTE) : sanitizeStep(this.#stepSeconds) % SECONDS_PER_MINUTE !== 0;
  }

  #currentTime(): number {
    const now = new Date();
    const time = parseTime(now) ?? 0;
    return this.#usesSeconds ? time : time - (time % SECONDS_PER_MINUTE);
  }

  #selectedTimes(): Set<number> {
    return new Set(this.values.map(value => parseTime(value)).filter((time): time is number => time !== null));
  }

  #renderOptions(): TemplateResult {
    const selected = this.#selectedTimes();
    const disabledTimes = new Set((this.disabledTimes ?? []).map(time => parseTime(time)));
    const items: TimePickerNeoItem[] = this.#times.map(time => {
      const value = serializeTime(time);
      return { key: value, value, label: formatTime(time, this.#timeFormat), disabled: disabledTimes.has(time), selected: selected.has(time), now: false };
    });
    if (this.now) {
      items.unshift({ key: 'now', value: '', label: TIME_PICKER_NEO_NOW_LABEL, disabled: false, selected: false, now: true });
    }
    return html`${repeat(
      items,
      item => item.key,
      item => html`
        <forge-option .value=${item.value} .selected=${item.selected} ?disabled=${item.disabled} ?data-now=${item.now}> ${item.label} </forge-option>
      `
    )}`;
  }

  // *****
  // Selection
  // *****

  #optionIsSelectable(option: OptionComponent): boolean {
    return !option.disabled && !this.disabled;
  }

  #selectOption(option: OptionComponent): void {
    if (!this.#optionIsSelectable(option)) {
      return;
    }
    const isNow = option.hasAttribute(TIME_PICKER_NEO_NOW_ATTRIBUTE);
    const time = isNow ? this.#currentTime() : parseTime(option.value);
    if (time === null) {
      return;
    }

    const previousValues = this.values;
    const selected = this.#selectedTimes();
    if (this.multiple) {
      const next = new Set(selected);
      if (next.has(time) && !isNow) {
        next.delete(time);
      } else {
        next.add(time);
      }
      this.values = Array.from(next)
        .sort((a, b) => a - b)
        .map(serializeTime);
    } else {
      this.values = [serializeTime(time)];
    }

    this.#dispatchEvent('input', false);
    if (!this.#dispatchEvent('change', true)) {
      this.values = previousValues;
      return;
    }

    if (!this.multiple && this.modal) {
      this.open = false;
    }
  }

  #dispatchEvent(type: 'input' | 'change', cancelable: boolean): boolean {
    return this.dispatchEvent(new Event(type, { bubbles: true, cancelable, composed: true }));
  }

  // *****
  // Popover
  // *****

  #resolveAnchor(): HTMLElement | null {
    if (this.anchorElement) {
      return this.anchorElement;
    }
    if (this.anchor) {
      const root = this.getRootNode() as Document | ShadowRoot;
      const element = root.getElementById?.(this.anchor);
      if (element) {
        return element;
      }
    }
    return this.previousElementSibling as HTMLElement | null;
  }

  #updateAnchorAria(anchor: HTMLElement | null): void {
    if (this.#ariaAnchor === anchor) {
      return;
    }
    this.#ariaAnchor?.removeAttribute('aria-haspopup');
    this.#ariaAnchor = anchor && !anchor.hasAttribute('aria-haspopup') ? anchor : null;
    this.#ariaAnchor?.setAttribute('aria-haspopup', 'listbox');
  }

  #handlePopoverToggle(evt: CustomEvent<IPopoverToggleEventData>): void {
    this.open = evt.detail.newState === 'open';
  }

  #handleOpenChange(): void {
    const oldState = this.open ? 'closed' : 'open';
    if (this.open) {
      const active = this.ownerDocument.activeElement as HTMLElement | null;
      this.#returnFocusTo = active && active !== this ? active : null;
      this.focusSelected();
    } else if (this.matches(':focus-within')) {
      (this.#returnFocusTo ?? this.#ariaAnchor)?.focus();
    }
    this.dispatchEvent(
      new CustomEvent<TimePickerNeoToggleEventData>(TIME_PICKER_NEO_TOGGLE_EVENT, {
        detail: { newState: this.open ? 'open' : 'closed', oldState },
        bubbles: true,
        composed: true
      })
    );
  }

  /** Focuses the picker, with the selected time (or the first enabled time) as the active option. */
  public focusSelected(): void {
    this.focus({ preventScroll: true });
    const options = this.#optionElements.filter(option => !option.disabled);
    const target = options.find(option => option.selected) ?? options[0];
    if (target) {
      this.#focusGroup.focus(target, { focusVisible: true });
      target.scrollIntoView({ block: 'center' });
    }
  }

  #handleFocusOut(evt: FocusEvent): void {
    const next = evt.relatedTarget as Node | null;
    if (!this.modal || !this.open || !next || this.contains(next) || this.#ariaAnchor?.contains(next)) {
      return;
    }
    this.open = false;
  }

  // *****
  // Event Handlers
  // *****

  #handleClick(evt: PointerEvent): void {
    const option = composedPathFrom(this, evt).find(el => el.matches?.(OPTION_CONSTANTS.elementName)) as OptionComponent | undefined;
    if (!option || !this.#optionIsSelectable(option)) {
      return;
    }
    this.#focusGroup.focus(option, { focusVisible: false });
    this.#selectOption(option);
  }

  #handleSelectKey(): void {
    const active = this.#focusGroup.currentElement;
    if (active) {
      this.#selectOption(active);
    }
  }

  #handleSelectAllKey(evt: KeyboardEvent): void {
    if (!this.multiple || this.disabled) {
      return;
    }
    evt.preventDefault();
    const previousValues = this.values;
    const selectable = this.#optionElements.filter(option => !option.disabled && !option.hasAttribute(TIME_PICKER_NEO_NOW_ATTRIBUTE));
    const times = selectable.map(option => parseTime(option.value)).filter((time): time is number => time !== null);
    const selected = this.#selectedTimes();
    this.values = times.every(time => selected.has(time)) ? [] : times.map(serializeTime);

    this.#dispatchEvent('input', false);
    if (!this.#dispatchEvent('change', true)) {
      this.values = previousValues;
    }
  }

  #handleEscapeKey(): boolean | void {
    if (!this.modal || !this.open) {
      return true;
    }
    this.open = false;
  }

  #handleTypeAhead(searchString: string): void {
    const match = this.#optionElements.find(option => !option.disabled && option.textContent?.trim().toLowerCase().startsWith(searchString.toLowerCase()));
    if (match) {
      this.#focusGroup.focus(match, { focusVisible: true });
    }
  }

  // *****
  // Form Association
  // *****

  public get form(): HTMLFormElement | null {
    return this.#internals.form;
  }

  public get labels(): NodeList {
    return this.#internals.labels;
  }

  public get validity(): ValidityState {
    return this.#internals.validity;
  }

  public get validationMessage(): string {
    return this.#internals.validationMessage;
  }

  public get willValidate(): boolean {
    return this.#internals.willValidate;
  }

  public checkValidity(): boolean {
    return this.#internals.checkValidity();
  }

  public reportValidity(): boolean {
    return this.#internals.reportValidity();
  }

  public setCustomValidity(error: string): void {
    this.#internals.setValidity({ customError: !!error }, error);
  }

  public formDisabledCallback(disabled: boolean): void {
    this.disabled = disabled;
  }

  public formResetCallback(): void {
    this.values = [...this.#defaultValues];
  }

  public formStateRestoreCallback(restoredState: FormRestoreState | null, _reason: FormRestoreReason): void {
    if (restoredState instanceof FormData) {
      this.values = restoredState.getAll('value') as string[];
    }
  }

  #updateFormValue(): void {
    const times = this.values.map(value => ({ value, time: parseTime(value) }));
    const submitted = times.map(({ value, time }) => (time === null ? value : serializeTime(time)));

    const formValue = submitted.length && this.name ? new FormData() : null;
    submitted.forEach(value => formValue?.append(this.name, value));
    const restoreState = new FormData();
    submitted.forEach(value => restoreState.append('value', value));
    this.#internals.setFormValue(formValue, restoreState);

    const { customError } = this.#internals.validity;
    const usesBounds = !this.customTimes?.length;
    const min = usesBounds ? this.#minTime : null;
    const max = usesBounds ? this.#maxTime : null;
    const crossesMidnight = min !== null && max !== null && min > max;
    const badInput = times.find(({ time }) => time === null);
    const underflow = times.find(({ time }) => min !== null && time !== null && time < min && (!crossesMidnight || time > (max as number)));
    const overflow = times.find(({ time }) => max !== null && time !== null && time > max && (!crossesMidnight || time < (min as number)));
    const valueMissing = this.required && !this.values.length;

    const flags = { valueMissing, badInput: !!badInput, rangeUnderflow: !!underflow, rangeOverflow: !!overflow, customError };
    if (customError) {
      this.#internals.setValidity(flags, this.#internals.validationMessage);
      return;
    }
    const invalid = valueMissing || flags.badInput || flags.rangeUnderflow || flags.rangeOverflow;
    this.#internals.setValidity(flags, invalid ? this.#getValidationMessage(flags, underflow?.value ?? overflow?.value) : '');
  }

  #getValidationMessage(flags: { valueMissing: boolean; badInput: boolean; rangeUnderflow: boolean; rangeOverflow: boolean }, offending?: string): string {
    if (flags.badInput) {
      return TIME_PICKER_NEO_BAD_INPUT_MESSAGE;
    }
    this.#validationHelper.required = this.required;
    const [min, max] = [this.#minTime, this.#maxTime];
    this.#validationHelper.min = min === null ? '' : serializeTime(min);
    this.#validationHelper.max = max === null ? '' : serializeTime(max);
    this.#validationHelper.value = offending ?? '';
    return this.#validationHelper.validationMessage;
  }
}
