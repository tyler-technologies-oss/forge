import { CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY, CUSTOM_ELEMENT_NAME_PROPERTY, stripTimePart } from '@tylertech/forge-core';
import { tylIconCalendarToday } from '@tylertech/tyler-icons';
import type { FactoryOpts } from 'imask';
import { PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { CalendarComponent } from '../../calendar/calendar.js';
import type { ICalendarDateSelectEventData } from '../../calendar/calendar-constants.js';
import { IconRegistry } from '../../icon/index.js';
import { IconButtonComponent } from '../../icon-button/index.js';
import { PopoverComponent } from '../../popover/popover.js';
import { BaseDatetimeInputComponent } from '../base/base-datetime-input.js';
import { createDatetimeMaskOptions } from '../base/datetime-mask.js';
import { DATE_INPUT_CALENDAR_TAG_NAME, DATE_INPUT_DEFAULT_FORMAT, DATE_INPUT_PICKER_LABEL, DATE_INPUT_TAG_NAME } from './date-input-constants.js';

declare global {
  interface HTMLElementTagNameMap {
    'forge-date-input': DateInputComponent;
  }
}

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
@customElement(DATE_INPUT_TAG_NAME)
export class DateInputComponent extends BaseDatetimeInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = DATE_INPUT_TAG_NAME;

  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY] = [IconButtonComponent, PopoverComponent];

  static {
    IconRegistry.define([tylIconCalendarToday]);
  }

  /**
   * The CLDR pattern that the date is written and read in, for example `yyyy-MM-dd`. An invalid pattern falls back to the default.
   * @default 'MM/dd/yyyy'
   * @attribute
   */
  @property()
  public override format = DATE_INPUT_DEFAULT_FORMAT;

  protected readonly _defaultFormat = DATE_INPUT_DEFAULT_FORMAT;
  protected readonly _valueLabel = 'date';
  protected readonly _pickerLabel = DATE_INPUT_PICKER_LABEL;
  protected readonly _constraintType = 'date';
  protected readonly _stepUnit = 'day';
  protected readonly _pickerIcon = 'calendar_today';
  protected override readonly _parseOptions = { strict: true };

  constructor() {
    super();
    this.addEventListener('forge-calendar-date-select', this.#onDateSelect as EventListener);
  }

  public override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    this.#syncCalendar();
  }

  protected override _createMaskOptions(format: string): FactoryOpts | null {
    return createDatetimeMaskOptions(stripTimePart(format));
  }

  protected override _findPicker(): CalendarComponent | undefined {
    return this._pickerSlot
      ?.assignedElements({ flatten: true })
      .find((element): element is CalendarComponent => element.localName === DATE_INPUT_CALENDAR_TAG_NAME);
  }

  protected override _isPickerReady(picker: HTMLElement): boolean {
    return typeof (picker as CalendarComponent).goToDate === 'function';
  }

  protected override _focusPicker(picker: HTMLElement): void {
    (picker as CalendarComponent).goToDate(this.valueAsDate ?? getToday(), true);
  }

  protected override _onPickerSlotChange(): void {
    customElements.whenDefined(DATE_INPUT_CALENDAR_TAG_NAME).then(() => this.requestUpdate());
  }

  #getCalendar(): CalendarComponent | undefined {
    const calendar = this._findPicker();
    return calendar && this._isPickerReady(calendar) ? calendar : undefined;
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

  readonly #onDateSelect = (event: CustomEvent<ICalendarDateSelectEventData>): void => {
    const { date, type } = event.detail;
    if (type !== 'date' || !date) {
      return;
    }
    event.preventDefault();
    const text = this._format(date);
    const changed = text !== this.value;
    this.value = text;
    this.hidePicker();
    this._focusControl();
    if (changed) {
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }
  };
}
