import {
  CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY,
  CUSTOM_ELEMENT_NAME_PROPERTY,
  formatDate,
  isValidDatetimePattern,
  parseDate,
  tryDefine
} from '@tylertech/forge-core';
import { tylIconCalendarToday } from '@tylertech/tyler-icons';
import { InputMask, type FactoryOpts } from 'imask';
import { html, nothing, PropertyValues, TemplateResult, unsafeCSS } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import type { CalendarComponent } from '../../calendar/calendar.js';
import type { ICalendarDateSelectEventData } from '../../calendar/calendar-constants.js';
import { IconRegistry } from '../../icon/index.js';
import { IconButtonComponent } from '../../icon-button/index.js';
import { PopoverComponent } from '../../popover/popover.js';
import { BaseInputComponent, InputControl } from '../base/base-input.js';
import { INPUT_CONTROL_ID } from '../base/base-input-constants.js';
import { createDateInputMaskOptions, DATE_INPUT_PLACEHOLDER_CHAR } from './date-input-mask.js';
import { DATE_INPUT_CALENDAR_TAG_NAME, DATE_INPUT_DEFAULT_FORMAT, DATE_INPUT_PICKER_LABEL, DATE_INPUT_TAG_NAME } from './date-input-constants.js';

import styles from './date-input.scss';

declare global {
  interface HTMLElementTagNameMap {
    'forge-date-input': DateInputComponent;
  }
}

const FORMAT_OPTIONS = { numberingSystem: 'latn' };

const normalizeDateText = (text: string): string =>
  text
    .trim()
    .replace(/(^|\D)0+(?=\d)/g, '$1')
    .toLowerCase();

const isSameDay = (a: Date, b: Date): boolean => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const getToday = (): Date => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

/**
 * @tag forge-date-input
 *
 * @summary An input for typing a date in a configurable format, with an optional calendar picker.
 *
 * @description
 * Use a date input to collect a date. The user types the date as text, and the `format` property (a CLDR pattern such as `MM/dd/yyyy`
 * or `d MMM yyyy`) controls how it is written and read. The `value` is that text, exactly as it appears in the input, and is
 * submitted with the form. Use `valueAsDate` to read or write it as a `Date`. The input is invalid when it contains text that is not
 * a real date in the `format`. An incomplete date is cleared when focus leaves the input. Changing the `format` rewrites the current value in the new format.
 *
 * Text is masked to the `format` as the user types: only the characters that fit the next part of the date are accepted, separators are
 * inserted automatically, and months and days are limited to their valid range. A format that contains parts other than the day, month,
 * and year (or a month in the narrow style) is not masked, and accepts any text.
 *
 * The input has no picker by default. Place a `<forge-calendar>` in the `picker` slot to add one: a button that opens the calendar in
 * a popover is then shown at the end of the input, and the down arrow key opens it while the input has focus. The calendar follows the
 * value of the input, and selecting a date in the calendar updates the value, closes the popover, and returns focus to the input. The
 * calendar's own `min`, `max`, and disabled date settings only affect the picker; they do not constrain what can be typed.
 *
 * @dependency forge-icon-button
 * @dependency forge-popover
 *
 * @csspart picker-button - The button that opens the picker.
 * @csspart popover - The popover that contains the picker.
 *
 * @slot picker - A `<forge-calendar>` that is shown in a popover to pick a date.
 */
export class DateInputComponent extends BaseInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = DATE_INPUT_TAG_NAME;

  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY] = [IconButtonComponent, PopoverComponent];

  public static override styles = [super.styles, unsafeCSS(styles)];

  static {
    IconRegistry.define([tylIconCalendarToday]);
  }

  /**
   * The CLDR pattern that the date is written and read in, for example `yyyy-MM-dd`. An invalid pattern falls back to the default.
   * @default 'MM/dd/yyyy'
   * @attribute
   */
  @property()
  public format = DATE_INPUT_DEFAULT_FORMAT;

  @query('forge-popover')
  private _popover?: PopoverComponent;

  @query('slot[name="picker"]')
  private _pickerSlot?: HTMLSlotElement;

  @state() private _hasPicker = false;
  @state() private _pickerOpen = false;

  #customMessage = '';
  #mask?: InputMask<FactoryOpts>;
  #maskFormat?: string;
  #displayValue?: string;

  constructor() {
    super();
    this.addEventListener('keydown', this.#onKeydown);
    this.addEventListener('focusout', this.#onFocusOut);
  }

  /** The value as a `Date` at midnight local time, or `null` when the input is empty or does not contain a valid date. */
  public get valueAsDate(): Date | null {
    return this.#parse(this.value);
  }
  public set valueAsDate(date: Date | null) {
    this.value = date && !Number.isNaN(date.getTime()) ? this.#format(date) : '';
  }

  /** Opens the picker and moves focus to the calendar. Does nothing without a calendar in the `picker` slot, or when the input is disabled or read only. */
  public showPicker(): void {
    const calendar = this.#getCalendar();
    if (!calendar || !this._popover || !this.#isInteractive()) {
      return;
    }
    if (!this._pickerOpen) {
      this._popover.anchorElement = this.renderRoot.querySelector<HTMLElement>('[part="container"]') ?? this;
      this._popover.open = true;
      this._pickerOpen = true;
    }
    calendar.goToDate(this.valueAsDate ?? getToday(), true);
  }

  /** Closes the picker. */
  public hidePicker(): void {
    if (!this._pickerOpen) {
      return;
    }
    this._pickerOpen = false;
    if (this._popover) {
      this._popover.open = false;
    }
  }

  /** @ignore */
  public override setCustomValidity(message: string): void {
    this.#customMessage = message;
    super.setCustomValidity(message || this.#getInvalidDateMessage());
  }

  public override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);
    const previousFormat = changedProperties.get('format');
    if (this.hasUpdated && previousFormat !== undefined && this.value) {
      const date = this.#parse(this.value, this.#resolveFormat(previousFormat));
      if (date) {
        this.value = this.#format(date);
      }
    }
  }

  public override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    if (this._pickerOpen && !this.#isInteractive()) {
      this.hidePicker();
    }
    this.#syncCalendar();
  }

  protected override _getControlValue(): string {
    return this.#displayValue !== undefined && this.#stripPlaceholders(this.#displayValue) === this.value ? this.#displayValue : this.value;
  }

  protected override _supportsList(): boolean {
    return false;
  }

  protected override _updateControl(control: InputControl, changedProperties: PropertyValues): void {
    super._updateControl(control, changedProperties);
    this.#syncMask(control as HTMLInputElement);
    control.setCustomValidity(this.#customMessage || this.#getInvalidDateMessage());
  }

  protected override _getInputAccessory(): TemplateResult {
    return html`
      ${this._hasPicker
        ? html`
            <forge-icon-button
              class="picker-button"
              part="picker-button"
              density="small"
              shape="squared"
              aria-label=${DATE_INPUT_PICKER_LABEL}
              aria-haspopup="dialog"
              aria-expanded=${this._pickerOpen ? 'true' : 'false'}
              ?disabled=${!this.#isInteractive()}
              @click=${this.#onButtonClick}>
              <forge-icon name="calendar_today"></forge-icon>
            </forge-icon-button>
          `
        : nothing}
      <forge-popover
        class="popover"
        part="popover"
        trigger-type="manual"
        placement="bottom-start"
        anchor-accessibility="none"
        role="dialog"
        aria-label=${DATE_INPUT_PICKER_LABEL}
        @forge-popover-toggle=${this.#onPopoverToggle}
        @forge-calendar-date-select=${this.#onDateSelect}>
        <slot name="picker" @slotchange=${this.#onPickerSlotChange}></slot>
      </forge-popover>
    `;
  }

  #syncMask(control: HTMLInputElement): void {
    const format = this.#resolveFormat();
    const formatChanged = format !== this.#maskFormat;
    this.#maskFormat = format;

    if (formatChanged) {
      this.#destroyMask();
      const options = createDateInputMaskOptions(format);
      if (options) {
        this.#mask = new InputMask(control, { ...options, lazy: !this.#isControlFocused(control) });
        control.addEventListener('input', this.#onMaskedInput);
        control.addEventListener('focus', this.#onControlFocus);
        control.addEventListener('blur', this.#onControlBlur);
      }
    } else if (this.#mask && control.value !== this.#mask.value) {
      this.#mask.updateValue();
      this.#mask.updateControl();
    }

    this.#syncValueFromControl(control);
  }

  #destroyMask(): void {
    this.#mask?.destroy();
    this.#mask = undefined;
    this.#displayValue = undefined;
    const control = this.renderRoot.querySelector<HTMLInputElement>(`#${INPUT_CONTROL_ID}`);
    control?.removeEventListener('input', this.#onMaskedInput);
    control?.removeEventListener('focus', this.#onControlFocus);
    control?.removeEventListener('blur', this.#onControlBlur);
  }

  #isControlFocused(control: HTMLInputElement): boolean {
    return this.renderRoot instanceof ShadowRoot && this.renderRoot.activeElement === control;
  }

  #stripPlaceholders(text: string): string {
    const index = text.indexOf(DATE_INPUT_PLACEHOLDER_CHAR);
    return index === -1 ? text : text.slice(0, index);
  }

  #syncValueFromControl(control: HTMLInputElement): void {
    if (!this.#mask) {
      return;
    }
    this.#displayValue = control.value;
    const value = this.#stripPlaceholders(control.value);
    if (value !== this.value) {
      this.value = value;
    }
  }

  #setPlaceholdersVisible(visible: boolean): void {
    const control = this.renderRoot.querySelector<HTMLInputElement>(`#${INPUT_CONTROL_ID}`);
    if (!this.#mask || !control) {
      return;
    }
    const pendingValue = this._getControlValue();
    if (control.value !== pendingValue) {
      control.value = pendingValue;
      this.#mask.updateValue();
    }
    const text = this.#stripPlaceholders(control.value);
    this.#mask.updateOptions({ lazy: !visible });
    this.#mask.value = text;
    if (visible) {
      control.setSelectionRange(text.length, text.length);
    }
    this.#syncValueFromControl(control);
  }

  readonly #onControlFocus = (): void => this.#setPlaceholdersVisible(true);

  readonly #onControlBlur = (): void => this.#setPlaceholdersVisible(false);

  readonly #onMaskedInput = (event: Event): void => {
    this.#syncValueFromControl(event.target as HTMLInputElement);
  };

  #resolveFormat(format = this.format): string {
    return format.trim() && isValidDatetimePattern(format) ? format : DATE_INPUT_DEFAULT_FORMAT;
  }

  #format(date: Date): string {
    return formatDate(date, this.#resolveFormat(), FORMAT_OPTIONS);
  }

  #parse(text: string, format = this.#resolveFormat()): Date | null {
    const trimmed = text.trim();
    if (!trimmed) {
      return null;
    }
    const date = parseDate(trimmed, format, { strict: true });
    if (!date) {
      return null;
    }
    return normalizeDateText(formatDate(date, format, FORMAT_OPTIONS)) === normalizeDateText(trimmed) ? date : null;
  }

  #getInvalidDateMessage(): string {
    return this.value.trim() && !this.valueAsDate ? `Enter a date in the format ${this.#resolveFormat()}.` : '';
  }

  #isInteractive(): boolean {
    return !this.disabled && !this.readonly && !this.matches(':disabled');
  }

  #findCalendar(): CalendarComponent | undefined {
    return this._pickerSlot
      ?.assignedElements({ flatten: true })
      .find((element): element is CalendarComponent => element.localName === DATE_INPUT_CALENDAR_TAG_NAME);
  }

  #getCalendar(): CalendarComponent | undefined {
    const calendar = this.#findCalendar();
    return typeof calendar?.goToDate === 'function' ? calendar : undefined;
  }

  #syncCalendar(): void {
    const calendar = this.#getCalendar();
    if (!calendar) {
      return;
    }
    const date = this.valueAsDate;
    const current = calendar.value;
    const unchanged = date ? current instanceof Date && isSameDay(current, date) : !current;
    if (unchanged) {
      return;
    }
    calendar.value = date;
    if (date) {
      calendar.goToDate(date);
    }
  }

  readonly #onButtonClick = (): void => {
    if (this._pickerOpen) {
      this.hidePicker();
      return;
    }
    this.showPicker();
  };

  #focusControl(): void {
    this.renderRoot.querySelector<HTMLElement>(`#${INPUT_CONTROL_ID}`)?.focus();
  }

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this._pickerOpen) {
      this.#focusControl();
      return;
    }
    if (event.key !== 'ArrowDown' || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    const fromControl = (event.composedPath()[0] as Element | undefined)?.id === INPUT_CONTROL_ID;
    if (!fromControl || !this._hasPicker || !this.#isInteractive()) {
      return;
    }
    event.preventDefault();
    this.showPicker();
  };

  readonly #onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    if (this._pickerOpen && next && next !== this && !this.contains(next)) {
      this.hidePicker();
    }
    if (next !== this && !(next && this.contains(next)) && !(this._pickerOpen && !next)) {
      this.#clearIncompleteDate();
    }
  };

  #clearIncompleteDate(): void {
    if (!this.value || this.valueAsDate || !this.#mask || this.#mask.masked.isComplete) {
      return;
    }
    this.value = '';
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  readonly #onPickerSlotChange = (): void => {
    this._hasPicker = !!this.#findCalendar();
    if (!this._hasPicker) {
      this.hidePicker();
    }
    customElements.whenDefined(DATE_INPUT_CALENDAR_TAG_NAME).then(() => this.requestUpdate());
  };

  readonly #onPopoverToggle = (event: CustomEvent<{ newState: 'open' | 'closed' }>): void => {
    event.stopPropagation();
    if (event.detail.newState === 'closed') {
      this._pickerOpen = false;
    }
  };

  readonly #onDateSelect = (event: CustomEvent<ICalendarDateSelectEventData>): void => {
    const { date, type } = event.detail;
    if (type !== 'date' || !date) {
      return;
    }
    event.preventDefault();
    const text = this.#format(date);
    const changed = text !== this.value;
    this.value = text;
    this.hidePicker();
    this.#focusControl();
    if (changed) {
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }
  };
}

tryDefine(DATE_INPUT_TAG_NAME, DateInputComponent);
