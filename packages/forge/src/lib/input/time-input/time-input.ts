import { CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY, CUSTOM_ELEMENT_NAME_PROPERTY, stripDatePart } from '@tylertech/forge-core';
import { tylIconSchedule } from '@tylertech/tyler-icons';
import type { FactoryOpts } from 'imask';
import { provide } from '@lit/context';
import { unsafeCSS, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { IconRegistry } from '../../icon/index.js';
import { IconButtonComponent } from '../../icon-button/index.js';
import { TIME_PICKER_NEO_INPUT_CONFIG, TIME_PICKER_NEO_TAG_NAME, TimePickerNeoInputConfig } from '../../picker/time-picker-neo/time-picker-neo-constants.js';
import type { TimePickerNeoComponent } from '../../picker/time-picker-neo/time-picker-neo.js';
import { parseTime, serializeTime, timeToDate } from '../../picker/time-picker-neo/time-picker-neo-utils.js';
import { PopoverComponent } from '../../popover/popover.js';
import { BaseDatetimeInputComponent } from '../base/base-datetime-input.js';
import { createDatetimeMaskOptions } from '../base/datetime-mask.js';
import { TIME_INPUT_DEFAULT_FORMAT, TIME_INPUT_PICKER_LABEL, TIME_INPUT_TAG_NAME } from './time-input-constants.js';

import styles from './time-input.scss';

declare global {
  interface HTMLElementTagNameMap {
    'forge-time-input': TimeInputComponent;
  }
}

/**
 * @tag forge-time-input
 *
 * @summary An input for typing a time of day in a configurable format, with an optional picker.
 *
 * @description
 * Use a time input to collect a time of day. The user types the time as text, and the `format` property (a CLDR pattern such as
 * `hh:mm a` or `HH:mm`) controls how it is written and read. The `value` is that text, exactly as it appears in the input, and is
 * submitted with the form. Use `valueAsDate` to read or write it as a `Date`. The input is invalid when it contains text that is not
 * a real time in the `format`. An incomplete time is cleared when focus leaves the input. Changing the `format` rewrites the current
 * value in the new format.
 *
 * Text is masked to the `format` as the user types: only the characters that fit the next part of the time are accepted, separators are
 * inserted automatically, hours, minutes, and seconds are limited to their valid range, and the AM/PM part is completed from the
 * first letter typed. A format that contains parts other than hours (`h`, `H`), minutes, seconds, and the AM/PM marker is not masked,
 * and accepts any text.
 *
 * The input has no picker by default. Place an element in the `picker` slot to add one: a button that opens the element in a popover
 * is then shown at the end of the input, and the down arrow key opens it while the input has focus. Focus moves to the slotted
 * element when the popover opens, and returns to the input when it closes with the escape key.
 *
 * A `<forge-time-picker-neo>` in the `picker` slot is kept in sync with the input: it selects the time that is typed, and choosing a
 * time writes it into the input in the `format`, closes the popover, and moves focus back to the input. The picker's own `input` and
 * `change` events are not re-dispatched from the input; the input dispatches its own. The picker is given an `aria-label` when it has
 * no accessible name. The input shares its `min`, `max`, `step`, and `format` with the picker through context, so the list only has the
 * times that the input allows, written in the same format. A `min`, `max`, `step`, or `format` that is set on the picker itself takes
 * precedence. The picker's other settings (`disabledTimes`, and so on) only affect the list and do not constrain what can be typed, and it
 * should not be `multiple` or `modal`.
 *
 * @dependency forge-icon-button
 * @dependency forge-popover
 *
 * @csspart picker-button - The button that opens the picker.
 * @csspart popover - The popover that contains the picker.
 *
 * @slot picker - An element, typically a `<forge-time-picker-neo>`, that is shown in a popover to pick a time.
 */
@customElement(TIME_INPUT_TAG_NAME)
export class TimeInputComponent extends BaseDatetimeInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = TIME_INPUT_TAG_NAME;

  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY] = [IconButtonComponent, PopoverComponent];

  public static override styles = [super.styles, unsafeCSS(styles)];

  static {
    IconRegistry.define([tylIconSchedule]);
  }

  /**
   * The CLDR pattern that the time is written and read in, for example `HH:mm`. An invalid pattern falls back to the default.
   * @default 'hh:mm a'
   * @attribute
   */
  @property()
  public override format = TIME_INPUT_DEFAULT_FORMAT;

  @provide({ context: TIME_PICKER_NEO_INPUT_CONFIG })
  @state()
  private _pickerConfig: TimePickerNeoInputConfig = { min: null, max: null, step: null, format: TIME_INPUT_DEFAULT_FORMAT };

  protected readonly _defaultFormat = TIME_INPUT_DEFAULT_FORMAT;
  protected readonly _valueLabel = 'time';
  protected readonly _pickerLabel = TIME_INPUT_PICKER_LABEL;
  protected readonly _constraintType = 'time';
  protected readonly _stepUnit = 'second';
  protected readonly _pickerIcon = 'schedule';

  constructor() {
    super();
    this.addEventListener('input', this.#onPickerEvent);
    this.addEventListener('change', this.#onPickerEvent);
  }

  public override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);
    if (changedProperties.has('min') || changedProperties.has('max') || changedProperties.has('step') || changedProperties.has('format')) {
      this._pickerConfig = { min: this.min, max: this.max, step: this.step, format: this._resolveFormat() };
    }
  }

  public override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    this.#syncPicker();
  }

  protected override _createMaskOptions(format: string): FactoryOpts | null {
    return createDatetimeMaskOptions(stripDatePart(format));
  }

  protected override _isPickerReady(picker: HTMLElement): boolean {
    return picker.localName !== TIME_PICKER_NEO_TAG_NAME || 'values' in picker;
  }

  protected override _focusPicker(picker: HTMLElement): void {
    const timePicker = this.#getTimePicker();
    if (timePicker) {
      timePicker.focusSelected();
      return;
    }
    super._focusPicker(picker);
  }

  protected override _onPickerSlotChange(): void {
    customElements.whenDefined(TIME_PICKER_NEO_TAG_NAME).then(() => this.requestUpdate());
  }

  #getTimePicker(): TimePickerNeoComponent | undefined {
    const picker = this._findPicker();
    return picker && picker.localName === TIME_PICKER_NEO_TAG_NAME && 'values' in picker ? (picker as TimePickerNeoComponent) : undefined;
  }

  #syncPicker(): void {
    const picker = this.#getTimePicker();
    if (!picker) {
      return;
    }
    const date = this.valueAsDate;
    const time = date ? parseTime(date) : null;
    if (time !== parseTime(picker.value)) {
      picker.value = time === null ? '' : serializeTime(time);
    }
    if (!picker.hasAttribute('aria-label') && !picker.hasAttribute('aria-labelledby')) {
      picker.setAttribute('aria-label', this._pickerLabel);
    }
  }

  readonly #onPickerEvent = (event: Event): void => {
    const picker = this.#getTimePicker();
    if (!picker || !event.composedPath().includes(picker)) {
      return;
    }
    event.stopImmediatePropagation();
    const time = parseTime(picker.value);
    if (event.type !== 'change' || event.defaultPrevented || time === null) {
      return;
    }
    const text = this._format(timeToDate(time));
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
